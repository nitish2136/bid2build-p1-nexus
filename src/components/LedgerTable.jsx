import React, { useState, useMemo } from 'react';
import { Search, ShieldCheck, ShieldX, Bug, CheckCircle2 } from 'lucide-react';
import { BRANCHES, CURRENCIES } from '../data/seedData';

export default function LedgerTable({ entries, onSimulateTamper, onConfirmReceipt }) {
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [currencyFilter, setCurrencyFilter] = useState('ALL');

  const filteredEntries = useMemo(() => {
    return entries.filter((tx) => {
      const matchesBranch =
        branchFilter === 'ALL' || tx.fromBranch === branchFilter || tx.toBranch === branchFilter;
      const matchesCurrency = currencyFilter === 'ALL' || tx.currency === currencyFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        tx.id.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.hash.toLowerCase().includes(q) ||
        tx.fromBranch.toLowerCase().includes(q) ||
        tx.toBranch.toLowerCase().includes(q);
      return matchesBranch && matchesCurrency && matchesQuery;
    });
  }, [entries, search, branchFilter, currencyFilter]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 shadow-md">
      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">
        <div>
          <h3 className="font-mono text-sm font-bold text-white">
            IMMUTABLE HASH-CHAINED TRANSACTION LEDGER
          </h3>
          <p className="text-xs text-slate-400">
            Past entries cannot be edited or deleted. Test tamper-resistance using &ldquo;Simulate Tamper&rdquo;.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, hash, memo..."
              className="rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="ALL">All Branches</option>
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id}
              </option>
            ))}
          </select>

          <select
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
          >
            <option value="ALL">All FX</option>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/60 font-mono text-[11px] text-slate-400">
              <th className="px-4 py-3">BLK / TX ID</th>
              <th className="px-4 py-3">FLOW</th>
              <th className="px-4 py-3">NATIVE AMOUNT</th>
              <th className="px-4 py-3">LOCKED FX → USD</th>
              <th className="px-4 py-3">REFERENCE</th>
              <th className="px-4 py-3">BLOCK HASH &amp; INTEGRITY</th>
              <th className="px-4 py-3 text-right">AUDIT ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                  No ledger entries match the current filter criteria.
                </td>
              </tr>
            ) : (
              filteredEntries.map((tx) => (
                <tr
                  key={tx.id}
                  className={`transition ${
                    tx.isBlockValid
                      ? 'hover:bg-slate-800/40'
                      : 'bg-rose-950/30 hover:bg-rose-950/45'
                  }`}
                >
                  <td className="px-4 py-3 font-mono">
                    <div className="font-bold text-cyan-300">
                      #{tx.blockIndex} · {tx.id}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(tx.timestamp).toLocaleString()}
                    </div>
                  </td>

                  <td className="px-4 py-3 font-mono">
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-200">
                      {tx.fromBranch}
                    </span>
                    <span className="mx-1.5 text-cyan-400">→</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-slate-200">
                      {tx.toBranch}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-mono font-semibold text-white">
                    {Number(tx.amount).toLocaleString()} {tx.currency}
                  </td>

                  <td className="px-4 py-3 font-mono">
                    <div className="font-semibold text-emerald-300">
                      ${tx.usdEquivalent.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-slate-400">@ {tx.lockedFxToUsd}</div>
                  </td>

                  <td className="max-w-xs px-4 py-3 text-slate-300">
                    <div className="truncate" title={tx.reference}>
                      {tx.reference}
                    </div>
                    {!tx.counterpartyConfirmed && (
                      <span className="mt-1 inline-block rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                        PENDING RECEIPT SIGN-OFF
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3 font-mono">
                    <div className="flex items-center gap-1.5">
                      {tx.isBlockValid ? (
                        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                      ) : (
                        <ShieldX className="h-4 w-4 shrink-0 text-rose-400" />
                      )}
                      <span
                        className={`text-[11px] ${
                          tx.isBlockValid ? 'text-slate-300' : 'font-bold text-rose-300'
                        }`}
                        title={`Block Hash: ${tx.hash}\nPrev Hash: ${tx.prevHash}`}
                      >
                        {tx.hash.slice(0, 16)}…
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      prev: {tx.prevHash.slice(0, 12)}…
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {!tx.counterpartyConfirmed && (
                        <button
                          type="button"
                          onClick={() => onConfirmReceipt(tx.id)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 font-mono text-[11px] text-emerald-300 transition hover:bg-emerald-500/20"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Confirm</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onSimulateTamper(tx.id)}
                        title="Demonstrate immutability by silently mutating this entry's stored amount without rehashing"
                        className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-1 font-mono text-[11px] text-rose-300 transition hover:bg-rose-500/20"
                      >
                        <Bug className="h-3 w-3" />
                        <span>Simulate Tamper</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}