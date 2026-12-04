# NEXUS.TREASURY — Multi-Currency Corporate Ledger & Inter-Branch Settlement Platform

**Event:** MITE Bid2Build Hackathon (December 4, 2026)  
**Problem Statement 02:** Multi-Currency Corporate Ledger & Inter-Branch Settlement Platform  
**Team Name:** DRAGONS  
**Repository:** [https://github.com/nitish2136/bid2build-p1-nexus](https://github.com/nitish2136/bid2build-p1-nexus)

---

## Team DRAGONS Roster
* **Nitish (`4MT25AI068`)** — Team Captain & Systems Architecture
* **Sanchay (`4MT25CS166`)** — Ledger & Reconciliation Logic
* **Raghavendra S (`4MT25CS142`)** — Settlement Netting Engine
* **Nishith (`4MT25CS121`)** — Frontend Engineering & Verification

---

## Problem Alignment & Core Capabilities

Global enterprises operating across multiple subsidiaries face three critical treasury challenges: silent alteration of historical accounting records, exchange-rate drift between transaction execution and month-end reconciliation, and redundant cross-border wire transfers caused by un-netted circular debts ($A \rightarrow B \rightarrow C \rightarrow A$).

**NEXUS.TREASURY** solves all three in a unified, real-time web platform:

1. **Cryptographic Hash-Chained Immutable Ledger (`src/utils/ledgerEngine.js`)**
   * Every inter-branch transaction locks the exact historical FX-to-USD rate at execution time and generates a deterministic block digest chained to the preceding block's hash.
   * Past entries cannot be silently edited or deleted. Includes a live **Simulate Tamper** audit action that proves immediate chain-break detection across downstream blocks.
2. **Multilateral Circular-Debt Netting Engine (`computeOptimalSettlements`)**
   * Aggregates gross multi-currency receivables and payables across 6 global entities (`HQ-US`, `EU-DE`, `UK-LN`, `AP-IN`, `AP-JP`, `ME-AE`).
   * Collapses circular debts into the minimum possible cross-border wire transfers using a net-debtor / net-creditor matching engine, quantifying wire fees and FX spread saved.
3. **Automated Reconciliation & Discrepancy Monitor (`runReconciliationAudit`)**
   * Continuously scans every block for cryptographic hash mismatches, bank statement clearing variances, unconfirmed counterparty receipts, and historical FX outliers.
4. **Full Persistence & Audit Export**
   * Persists ledger state in `localStorage`, supports one-click **CSV Audit Export**, and includes a **Reset** control to restore the verified genesis seed chain.

---

## Tech Stack & Project Architecture

* **Framework:** React 18 + Vite 6
* **Styling:** Tailwind CSS + Lucide Icons
* **Modular Structure:**
  * `src/utils/ledgerEngine.js` — Hash-chaining verification, discrepancy audit engine, and multilateral debt-netting algorithm.
  * `src/data/seedData.js` — Multi-branch entity registry, spot FX rates, and seeded circular-debt transactions.
  * `src/components/` — Modular UI views (`Navbar`, `KpiStrip`, `TransactionForm`, `LedgerTable`, `NettingPanel`, `ReconciliationPanel`, `CustomCursor`).

---

## Local Setup & Running Instructions

```bash
git clone [https://github.com/nitish2136/bid2build-p1-nexus.git](https://github.com/nitish2136/bid2build-p1-nexus.git)
cd bid2build-p1-nexus
npm install
npm run dev