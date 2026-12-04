import React from 'react';
import { ArrowRight, CheckCircle, Sparkles } from 'lucide-react';

export default function NettingPanel({ settlementStats, onExecuteSettlement }) {
  const {
    branchPositions,
    optimizedTransfers,
    rawTransferCount,
    optimizedTransferCount,
    transfersSaved,
    grossVolumeUsd,
    nettedVolumeUsd,
    volumeEliminatedUsd,
    estimatedSavingsUsd,
  } = settlementStats;

  return (
    <div className="space-y-6">
      {/* Algorithm Explanation & Savings Banner */}
      <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/30 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-400">
              <Sparkles className="h-4 w-4" />
              <span>MULTILATERAL CIRCULAR-DEBT NETTING ENGINE</span>
            </div>
            <h2 className="mt-1 text-lg font-bold text-white">
              Collapses {rawTransferCount} Gross Inter-Branch Obligations into{' '}
              {optimizedTransferCount} Optimal Wire Transfers
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Eliminates circular debt loops (e.g., HQ-US → EU-DE → AP-IN → HQ-US) by computing each
              subsidiary&apos;s net global liquidity position in USD and matching maximum net debtors
              directly to maximum net creditors.
            </p>
          </div>

          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-right font-mono">
            <div className="text-[11px] text-emerald-300">ESTIMATED TREASURY SAVINGS</div>
            <div className="text-2xl font-bold text-white">
              ${estimatedSavingsUsd.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-300">
              {transfersSaved} wires + ${volumeEliminatedUsd.toLocaleString()} FX spread avoided
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Breakdown: Branch Net Positions vs Optimal Settlement Plan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Subsidiary Net Positions */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <h3 className="font-mono text-sm font-bold text-white">
            SUBSIDIARY NET LIQUIDITY POSITIONS (USD)
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Positive = Net Creditor (to receive) · Negative = Net Debtor (to pay)
          </p>

          <div className="space-y-3">
            {branchPositions.map((b) => {
              const isCreditor = b.netUsd > 0.01;
              const isDebtor = b.netUsd < -0.01;
              return (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3.5 py-2.5"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-white">
                      {b.id} · {b.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {b.region} · Settlement Currency: {b.baseCurrency}
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div
                      className={`text-sm font-bold ${
                        isCreditor
                          ? 'text-emerald-400'
                          : isDebtor
                          ? 'text-rose-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {b.netUsd > 0 ? '+' : ''}${b.netUsd.toLocaleString()}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {isCreditor ? 'NET RECEIVABLE' : isDebtor ? 'NET PAYABLE' : 'BALANCED'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Minimal Wire Settlement Instructions */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-mono text-sm font-bold text-white">
                OPTIMIZED SETTLEMENT INSTRUCTIONS ({optimizedTransfers.length})
              </h3>
              <p className="text-xs text-slate-400">
                Gross Volume ${grossVolumeUsd.toLocaleString()} → Netted Wire Volume $
                {nettedVolumeUsd.toLocaleString()}
              </p>
            </div>
          </div>

          {optimizedTransfers.length === 0 ? (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-6 text-center text-xs text-emerald-300">
              All inter-branch balances are completely settled ($0.00 net obligation).
            </div>
          ) : (
            <div className="space-y-3">
              {optimizedTransfers.map((tr) => (
                <div
                  key={tr.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/80 p-3.5"
                >
                  <div className="flex items-center gap-2.5 font-mono text-xs">
                    <span className="rounded bg-rose-500/15 px-2 py-1 font-bold text-rose-300">
                      {tr.fromBranch}
                    </span>
                    <ArrowRight className="h-4 w-4 text-cyan-400" />
                    <span className="rounded bg-emerald-500/15 px-2 py-1 font-bold text-emerald-300">
                      {tr.toBranch}
                    </span>
                    <div>
                      <div className="font-bold text-white">
                        ${tr.amountUsd.toLocaleString()} USD
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Delivers {tr.localReceivableAmount.toLocaleString()} {tr.targetCurrency}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onExecuteSettlement(tr)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/25"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    <span>Book Settlement</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}