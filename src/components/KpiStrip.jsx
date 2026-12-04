import React from 'react';
import { ArrowRightLeft, PiggyBank, AlertTriangle, Database } from 'lucide-react';

export default function KpiStrip({ settlementStats, discrepancyCount, totalEntries }) {
  const cards = [
    {
      label: 'GROSS INTER-BRANCH VOLUME',
      value: `$${settlementStats.grossVolumeUsd.toLocaleString()}`,
      sub: `${totalEntries} immutable hash-chained entries`,
      icon: Database,
      accent: 'text-cyan-400',
    },
    {
      label: 'WIRE TRANSFER REDUCTION',
      value: `${settlementStats.rawTransferCount} → ${settlementStats.optimizedTransferCount} Wires`,
      sub: `${settlementStats.transfersSaved} redundant wires eliminated`,
      icon: ArrowRightLeft,
      accent: 'text-emerald-400',
    },
    {
      label: 'NETTING LIQUIDITY & FEE SAVED',
      value: `$${settlementStats.estimatedSavingsUsd.toLocaleString()}`,
      sub: `$${settlementStats.volumeEliminatedUsd.toLocaleString()} circular debt netted`,
      icon: PiggyBank,
      accent: 'text-teal-400',
    },
    {
      label: 'RECONCILIATION FLAGS',
      value: `${discrepancyCount} Active`,
      sub: discrepancyCount === 0 ? 'All entries reconciled' : 'Requires treasury review',
      icon: AlertTriangle,
      accent: discrepancyCount > 0 ? 'text-amber-400' : 'text-emerald-400',
    },
  ];

  return (
    <section aria-label="Treasury Key Metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-sm transition hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold tracking-wider text-slate-400">
                {card.label}
              </span>
              <Icon className={`h-4 w-4 ${card.accent}`} />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-white">{card.value}</div>
            <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
          </div>
        );
      })}
    </section>
  );
}