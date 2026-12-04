import React from 'react';
import { ShieldCheck, ShieldAlert, RotateCcw, Download, Layers } from 'lucide-react';

export default function Navbar({
  activeTab,
  setActiveTab,
  isChainValid,
  discrepancyCount,
  onResetDemo,
  onExportCsv,
}) {
  const tabs = [
    { id: 'ledger', label: '01 // Immutable Ledger' },
    { id: 'netting', label: '02 // Settlement Netting' },
    { id: 'reconciliation', label: '03 // Audit & Flags', badge: discrepancyCount },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-cyan-400">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold tracking-wider text-white">
                NEXUS<span className="text-cyan-400">.TREASURY</span>
              </span>
              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                TEAM DRAGONS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Multi-Currency Hash-Chained Ledger &amp; Inter-Branch Netting
            </p>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <nav aria-label="Primary Workspace" className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/90 p-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-md px-3 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 shadow-inner ring-1 ring-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="rounded-full bg-amber-500/20 px-1.5 py-0.2 font-mono text-[10px] font-bold text-amber-300 ring-1 ring-amber-500/40">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Chain Integrity Status & Utility Controls */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-xs font-semibold ${
              isChainValid
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-rose-500/40 bg-rose-500/15 text-rose-300 animate-pulse'
            }`}
          >
            {isChainValid ? (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <span>HASH CHAIN VERIFIED</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                <span>TAMPER ALERT</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            title="Export Verified Ledger to CSV"
            className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            title="Restore Clean Initial Seed Ledger"
            className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}