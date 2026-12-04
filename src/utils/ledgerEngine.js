import { BRANCHES, SPOT_FX_TO_USD } from '../data/seedData';

const WIRE_FEE_USD = 45; // Average international SWIFT wire fee per transfer
const FX_SPREAD_LOSS_PCT = 0.014; // 1.4% conversion spread loss avoided on netted volume

/**
 * Deterministic cryptographic-style FNV-1a + polynomial 64-bit hex digest
 * chaining every ledger block to its predecessor so tampering is immediately detectable.
 */
export function computeBlockHash(tx, prevHash) {
  const canonicalPayload = [
    prevHash,
    tx.id,
    tx.timestamp,
    tx.fromBranch,
    tx.toBranch,
    tx.currency,
    Number(tx.amount).toFixed(4),
    Number(tx.lockedFxToUsd).toFixed(6),
    tx.reference.trim(),
  ].join('|');

  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < canonicalPayload.length; i++) {
    const ch = canonicalPayload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const partA = (h1 >>> 0).toString(16).padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).padStart(8, '0');
  const partC = ((h1 ^ h2) >>> 0).toString(16).padStart(8, '0');
  return `0x${partA}${partB}${partC}`.toUpperCase();
}

/**
 * Rebuilds and validates the entire hash-chained ledger from genesis.
 * Any silent alteration to a historical entry breaks its hash AND all downstream blocks.
 */
export function verifyLedgerChain(rawTransactions) {
  let prevHash = '0x0000000000000000GENESIS';
  let chainIntact = true;

  const verified = rawTransactions.map((tx, index) => {
    const expectedHash = computeBlockHash(tx, prevHash);
    const storedHash = tx.hash || expectedHash;
    const isBlockValid = storedHash === expectedHash && chainIntact;
    if (!isBlockValid) {
      chainIntact = false;
    }

    const usdEquivalent = Number((tx.amount * tx.lockedFxToUsd).toFixed(2));
    const currentSpotUsd = Number((tx.amount * (SPOT_FX_TO_USD[tx.currency] || tx.lockedFxToUsd)).toFixed(2));
    const fxDriftUsd = Number((currentSpotUsd - usdEquivalent).toFixed(2));

    const enriched = {
      ...tx,
      blockIndex: index + 1,
      prevHash,
      hash: storedHash,
      expectedHash,
      isBlockValid,
      usdEquivalent,
      fxDriftUsd,
    };

    prevHash = storedHash;
    return enriched;
  });

  return {
    entries: verified,
    isChainValid: chainIntact,
    tamperedCount: verified.filter((e) => !e.isBlockValid).length,
  };
}

/**
 * Automated Reconciliation Engine:
 * Flags (1) Hash/Immutability Tampering, (2) Bank Statement vs Ledger USD Variance,
 * (3) Unconfirmed Counterparty Receipts, and (4) Historical FX Rate Deviation (>3%).
 */
export function runReconciliationAudit(verifiedEntries) {
  const discrepancies = [];

  verifiedEntries.forEach((entry) => {
    // 1. Cryptographic Tamper Check
    if (!entry.isBlockValid) {
      discrepancies.push({
        id: `DISC-HASH-${entry.id}`,
        txId: entry.id,
        severity: 'CRITICAL',
        category: 'Ledger Tamper Detected',
        branches: `${entry.fromBranch} → ${entry.toBranch}`,
        varianceUsd: 0,
        detail: `Block #${entry.blockIndex} hash mismatch. Expected ${entry.expectedHash.slice(0, 14)}…, found ${entry.hash.slice(0, 14)}….`,
        resolved: false,
      });
    }

    // 2. Bank Settlement Mismatch (> $5 tolerance)
    const bankVariance = Number((entry.usdEquivalent - Number(entry.bankStatementUsd)).toFixed(2));
    if (Math.abs(bankVariance) > 5) {
      discrepancies.push({
        id: `DISC-BANK-${entry.id}`,
        txId: entry.id,
        severity: Math.abs(bankVariance) > 500 ? 'HIGH' : 'MEDIUM',
        category: 'Bank Clearing Variance',
        branches: `${entry.fromBranch} → ${entry.toBranch}`,
        varianceUsd: bankVariance,
        detail: `Ledger booked $${entry.usdEquivalent.toLocaleString()} USD vs Bank Statement $${Number(entry.bankStatementUsd).toLocaleString()} USD.`,
        resolved: Boolean(entry.varianceAcknowledged),
      });
    }

    // 3. Counterparty Receipt Confirmation Check
    if (!entry.counterpartyConfirmed) {
      discrepancies.push({
        id: `DISC-CONF-${entry.id}`,
        txId: entry.id,
        severity: 'MEDIUM',
        category: 'Unconfirmed Receipt',
        branches: `${entry.fromBranch} → ${entry.toBranch}`,
        varianceUsd: entry.usdEquivalent,
        detail: `Receiving entity (${entry.toBranch}) has not countersigned receipt of ${entry.amount.toLocaleString()} ${entry.currency}.`,
        resolved: false,
      });
    }

    // 4. Historical FX Rate Outlier Check (> 3.5% off spot)
    const spotRate = SPOT_FX_TO_USD[entry.currency] || entry.lockedFxToUsd;
    const rateDeviationPct = Math.abs((entry.lockedFxToUsd - spotRate) / spotRate) * 100;
    if (rateDeviationPct > 3.5) {
      discrepancies.push({
        id: `DISC-FX-${entry.id}`,
        txId: entry.id,
        severity: 'LOW',
        category: 'FX Rate Outlier',
        branches: `${entry.fromBranch} → ${entry.toBranch}`,
        varianceUsd: entry.fxDriftUsd,
        detail: `Locked rate (${entry.lockedFxToUsd}) deviates ${rateDeviationPct.toFixed(1)}% from current spot (${spotRate}).`,
        resolved: Boolean(entry.fxOverrideApproved),
      });
    }
  });

  return discrepancies;
}

/**
 * Multi-Branch Debt Netting & Minimum-Transfer Settlement Algorithm:
 * 1. Aggregates gross bilateral obligations (eliminating same-pair back-and-forth wires).
 * 2. Computes each branch's Net Position (Total Receivables - Total Payables in USD).
 * 3. Uses a greedy Max-Debtor / Max-Creditor matching engine to eliminate circular debts
 *    (e.g., A -> B -> C -> A) and produce the minimal set of cross-border settlements.
 */
export function computeOptimalSettlements(verifiedEntries) {
  const branchMap = Object.fromEntries(BRANCHES.map((b) => [b.id, b]));
  const netPosition = {};
  BRANCHES.forEach((b) => {
    netPosition[b.id] = 0;
  });

  // Track raw bilateral pairs to count un-netted transfers
  const rawTransferCount = verifiedEntries.length;
  let grossVolumeUsd = 0;

  verifiedEntries.forEach((tx) => {
    const val = tx.usdEquivalent;
    grossVolumeUsd += val;
    // fromBranch owes toBranch => fromBranch is a debtor (-), toBranch is a creditor (+)
    netPosition[tx.fromBranch] = Number(((netPosition[tx.fromBranch] || 0) - val).toFixed(2));
    netPosition[tx.toBranch] = Number(((netPosition[tx.toBranch] || 0) + val).toFixed(2));
  });

  const branchPositions = BRANCHES.map((b) => ({
    ...b,
    netUsd: Number((netPosition[b.id] || 0).toFixed(2)),
  }));

  const debtors = branchPositions
    .filter((b) => b.netUsd < -0.01)
    .map((b) => ({ id: b.id, name: b.name, baseCurrency: b.baseCurrency, amount: Math.abs(b.netUsd) }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = branchPositions
    .filter((b) => b.netUsd > 0.01)
    .map((b) => ({ id: b.id, name: b.name, baseCurrency: b.baseCurrency, amount: b.netUsd }))
    .sort((a, b) => b.amount - a.amount);

  const optimizedTransfers = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const settleUsd = Number(Math.min(debtor.amount, creditor.amount).toFixed(2));

    if (settleUsd > 0.01) {
      const targetSpot = SPOT_FX_TO_USD[creditor.baseCurrency] || 1;
      const localReceivableAmount = Number((settleUsd / targetSpot).toFixed(2));

      optimizedTransfers.push({
        id: `STL-${String(optimizedTransfers.length + 1).padStart(2, '0')}`,
        fromBranch: debtor.id,
        fromName: debtor.name,
        toBranch: creditor.id,
        toName: creditor.name,
        amountUsd: settleUsd,
        targetCurrency: creditor.baseCurrency,
        localReceivableAmount,
      });
    }

    debtor.amount = Number((debtor.amount - settleUsd).toFixed(2));
    creditor.amount = Number((creditor.amount - settleUsd).toFixed(2));

    if (debtor.amount <= 0.01) i++;
    if (creditor.amount <= 0.01) j++;
  }

  const nettedVolumeUsd = optimizedTransfers.reduce((acc, t) => acc + t.amountUsd, 0);
  const volumeEliminatedUsd = Math.max(0, Number((grossVolumeUsd - nettedVolumeUsd).toFixed(2)));
  const transfersSaved = Math.max(0, rawTransferCount - optimizedTransfers.length);
  const estimatedSavingsUsd = Number(
    (transfersSaved * WIRE_FEE_USD + volumeEliminatedUsd * FX_SPREAD_LOSS_PCT).toFixed(2)
  );

  return {
    branchPositions,
    optimizedTransfers,
    rawTransferCount,
    optimizedTransferCount: optimizedTransfers.length,
    transfersSaved,
    grossVolumeUsd: Number(grossVolumeUsd.toFixed(2)),
    nettedVolumeUsd: Number(nettedVolumeUsd.toFixed(2)),
    volumeEliminatedUsd,
    estimatedSavingsUsd,
  };
}