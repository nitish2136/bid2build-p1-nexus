import React from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function ReconciliationPanel({ discrepancies, onResolveDiscrepancy }) {
  const unresolvedCount = discrepancies.filter((d) => !d.resolved).length;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-md">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="font-mono text-sm font-bold text-white">
            AUTOMATED RECONCILIATION &amp; DISCREPANCY MONITOR
          </h3>
          <p className="text-xs text-slate-400">
            Continuously audits block hashes, bank statement clearing amounts, counterparty sign-offs, and historical FX deviations.
          </p>
        </div>
        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-amber-300">
          {unresolvedCount} Open Exceptions
        </span>
      </div>

      {discrepancies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
          <p className="mt-2 font-mono text-sm font-bold text-emerald-300">
            ZERO RECONCILIATION DISCREPANCIES
          </p>
          <p className="mt-1 text-xs text-slate-300">
            All ledger entries match bank statements, FX tolerances, and cryptographic chain hashes.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {discrepancies.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4 ${
                item.resolved
                  ? 'border-slate-800 bg-slate-950/40 opacity-65'
                  : item.severity === 'CRITICAL'
                  ? 'border-rose-500/50 bg-rose-950/25'
                  : 'border-amber-500/35 bg-slate-950/80'
              }`}
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  {item.severity === 'CRITICAL' ? (
                    <ShieldAlert className="h-4 w-4 text-rose-400" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                  )}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      item.severity === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.severity}
                  </span>
                  <span className="font-bold text-white">{item.category}</span>
                  <span className="text-slate-400">· {item.txId}</span>
                  <span className="text-cyan-400">({item.branches})</span>
                </div>
                <p className="text-xs text-slate-300">{item.detail}</p>
              </div>

              <div>
                {item.resolved ? (
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Acknowledged</span>
                  </span>
                ) : item.severity === 'CRITICAL' ? (
                  <span className="font-mono text-[11px] text-rose-300">
                    Immutable Tamper — Click Reset in Top Bar to Restore Valid Chain
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onResolveDiscrepancy(item)}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
                  >
                    Resolve &amp; Sign Off
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}