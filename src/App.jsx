import React, { useState, useEffect, useMemo } from 'react';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import KpiStrip from './components/KpiStrip';
import TransactionForm from './components/TransactionForm';
import LedgerTable from './components/LedgerTable';
import NettingPanel from './components/NettingPanel';
import ReconciliationPanel from './components/ReconciliationPanel';
import { RAW_INITIAL_TRANSACTIONS } from './data/seedData';
import {
  computeBlockHash,
  verifyLedgerChain,
  runReconciliationAudit,
  computeOptimalSettlements,
} from './utils/ledgerEngine';

const STORAGE_KEY = 'nexus_corporate_ledger_v1';

function buildSeedChain() {
  let prevHash = '0x0000000000000000GENESIS';
  return RAW_INITIAL_TRANSACTIONS.map((tx) => {
    const hash = computeBlockHash(tx, prevHash);
    prevHash = hash;
    return { ...tx, hash };
  });
}

export default function App() {
  const [rawTransactions, setRawTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to clean seed chain
    }
    return buildSeedChain();
  });

  const [activeTab, setActiveTab] = useState('ledger');
  const [auditToast, setAuditToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawTransactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [rawTransactions]);

  const notify = (msg) => {
    setAuditToast(msg);
    setTimeout(() => setAuditToast(''), 4000);
  };

  // Run cryptographic verification, reconciliation audit, and multilateral netting engine
  const { entries: verifiedEntries, isChainValid } = useMemo(
    () => verifyLedgerChain(rawTransactions),
    [rawTransactions]
  );

  const discrepancies = useMemo(
    () => runReconciliationAudit(verifiedEntries),
    [verifiedEntries]
  );

  const settlementStats = useMemo(
    () => computeOptimalSettlements(verifiedEntries),
    [verifiedEntries]
  );

  const handleAppendEntry = (newEntryInput) => {
    const nextNum = String(rawTransactions.length + 1).padStart(3, '0');
    const prevHash =
      rawTransactions.length > 0
        ? rawTransactions[rawTransactions.length - 1].hash
        : '0x0000000000000000GENESIS';

    const baseRecord = {
      id: `TXN-2026-${nextNum}`,
      timestamp: new Date().toISOString(),
      ...newEntryInput,
      bankStatementUsd: Number((newEntryInput.amount * newEntryInput.lockedFxToUsd).toFixed(2)),
    };

    const hash = computeBlockHash(baseRecord, prevHash);
    setRawTransactions((prev) => [...prev, { ...baseRecord, hash }]);
    notify(`Sealed block ${baseRecord.id} with hash ${hash.slice(0, 14)}…`);
  };

  // Simulates an unauthorized silent mutation to prove historical tamper detection
  const handleSimulateTamper = (txId) => {
    setRawTransactions((prev) =>
      prev.map((tx) =>
        tx.id === txId
          ? {
              ...tx,
              amount: Number((tx.amount + 2500).toFixed(2)),
            }
          : tx
      )
    );
    notify(`Tamper test triggered on ${txId}: stored amount altered without re-hashing.`);
  };

  const handleConfirmReceipt = (txId) => {
    setRawTransactions((prev) =>
      prev.map((tx) => (tx.id === txId ? { ...tx, counterpartyConfirmed: true } : tx))
    );
    notify(`Counterparty receipt confirmed for ${txId}.`);
  };

  const handleResolveDiscrepancy = (item) => {
    setRawTransactions((prev) =>
      prev.map((tx) => {
        if (tx.id !== item.txId) return tx;
        if (item.category === 'Unconfirmed Receipt') {
          return { ...tx, counterpartyConfirmed: true };
        }
        if (item.category === 'Bank Clearing Variance') {
          return { ...tx, varianceAcknowledged: true };
        }
        if (item.category === 'FX Rate Outlier') {
          return { ...tx, fxOverrideApproved: true };
        }
        return tx;
      })
    );
    notify(`Discrepancy ${item.id} reconciled and signed off.`);
  };

  // Books an optimized netting settlement entry onto the immutable ledger
  const handleExecuteSettlement = (transfer) => {
    handleAppendEntry({
      fromBranch: transfer.fromBranch,
      toBranch: transfer.toBranch,
      currency: 'USD',
      amount: transfer.amountUsd,
      lockedFxToUsd: 1.0,
      reference: `NET-SETTLEMENT // ${transfer.id} (${transfer.fromBranch} → ${transfer.toBranch})`,
      counterpartyConfirmed: true,
    });
  };

  const handleResetDemo = () => {
    const fresh = buildSeedChain();
    setRawTransactions(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('Ledger restored to verified genesis seed state.');
  };

  const handleExportCsv = () => {
    const headers = [
      'BlockIndex',
      'TransactionID',
      'Timestamp',
      'FromBranch',
      'ToBranch',
      'Currency',
      'Amount',
      'LockedFxToUsd',
      'UsdEquivalent',
      'BlockHash',
      'ChainValid',
      'Reference',
    ];
    const rows = verifiedEntries.map((e) => [
      e.blockIndex,
      e.id,
      e.timestamp,
      e.fromBranch,
      e.toBranch,
      e.currency,
      e.amount,
      e.lockedFxToUsd,
      e.usdEquivalent,
      e.hash,
      e.isBlockValid,
      `"${e.reference.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nexus-immutable-ledger.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported verified ledger CSV.');
  };

  const openDiscrepancyCount = discrepancies.filter((d) => !d.resolved).length;

  return (
    <div className="min-h-screen text-slate-100">
      <CustomCursor />

      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isChainValid={isChainValid}
        discrepancyCount={openDiscrepancyCount}
        onResetDemo={handleResetDemo}
        onExportCsv={handleExportCsv}
      />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {auditToast && (
          <div
            role="status"
            className="rounded-lg border border-cyan-500/40 bg-cyan-950/70 px-4 py-2.5 font-mono text-xs text-cyan-200 shadow-lg"
          >
            &gt; {auditToast}
          </div>
        )}

        <KpiStrip
          settlementStats={settlementStats}
          discrepancyCount={openDiscrepancyCount}
          totalEntries={verifiedEntries.length}
        />

        {activeTab === 'ledger' && (
          <div className="space-y-6">
            <TransactionForm onAppendEntry={handleAppendEntry} />
            <LedgerTable
              entries={verifiedEntries}
              onSimulateTamper={handleSimulateTamper}
              onConfirmReceipt={handleConfirmReceipt}
            />
          </div>
        )}

        {activeTab === 'netting' && (
          <NettingPanel
            settlementStats={settlementStats}
            onExecuteSettlement={handleExecuteSettlement}
          />
        )}

        {activeTab === 'reconciliation' && (
          <ReconciliationPanel
            discrepancies={discrepancies}
            onResolveDiscrepancy={handleResolveDiscrepancy}
          />
        )}
      </main>
    </div>
  );
}