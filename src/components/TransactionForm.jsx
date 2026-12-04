import React, { useState } from 'react';
import { PlusCircle, Lock } from 'lucide-react';
import { BRANCHES, CURRENCIES, SPOT_FX_TO_USD } from '../data/seedData';

export default function TransactionForm({ onAppendEntry }) {
  const [fromBranch, setFromBranch] = useState('HQ-US');
  const [toBranch, setToBranch] = useState('AP-IN');
  const [currency, setCurrency] = useState('EUR');
  const [amount, setAmount] = useState('15000');
  const [lockedFxToUsd, setLockedFxToUsd] = useState(String(SPOT_FX_TO_USD.EUR));
  const [reference, setReference] = useState('');
  const [counterpartyConfirmed, setCounterpartyConfirmed] = useState(true);
  const [error, setError] = useState('');

  const handleCurrencyChange = (nextCurrency) => {
    setCurrency(nextCurrency);
    setLockedFxToUsd(String(SPOT_FX_TO_USD[nextCurrency] || 1));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const numAmount = Number(amount);
    const numRate = Number(lockedFxToUsd);

    if (fromBranch === toBranch) {
      setError('Originating and receiving branches must be distinct entities.');
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Transaction amount must be a positive number.');
      return;
    }
    if (!Number.isFinite(numRate) || numRate <= 0) {
      setError('Historical FX rate must be greater than zero.');
      return;
    }
    if (!reference.trim()) {
      setError('Audit reference / invoice ID is required for immutable append.');
      return;
    }

    onAppendEntry({
      fromBranch,
      toBranch,
      currency,
      amount: numAmount,
      lockedFxToUsd: numRate,
      reference: reference.trim(),
      counterpartyConfirmed,
    });

    setReference('');
  };

  const previewUsd = (Number(amount || 0) * Number(lockedFxToUsd || 0)).toFixed(2);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 shadow-md"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="font-mono text-sm font-bold text-white">
            APPEND IMMUTABLE LEDGER ENTRY
          </h2>
          <p className="text-xs text-slate-400">
            Locks historical FX rate at exact execution timestamp and seals block with SHA-style chain hash.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded bg-cyan-500/10 px-2.5 py-1 font-mono text-xs text-cyan-300 ring-1 ring-cyan-500/30">
          <Lock className="h-3.5 w-3.5" />
          <span>USD Equivalent: ${Number(previewUsd).toLocaleString()}</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">DEBTOR (FROM)</label>
          <select
            value={fromBranch}
            onChange={(e) => setFromBranch(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id} — {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">CREDITOR (TO)</label>
          <select
            value={toBranch}
            onChange={(e) => setToBranch(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
          >
            {BRANCHES.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id} — {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">CURRENCY</label>
          <select
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">AMOUNT ({currency})</label>
          <input
            type="number"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">
            LOCKED FX → USD
          </label>
          <input
            type="number"
            step="any"
            value={lockedFxToUsd}
            onChange={(e) => setLockedFxToUsd(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block font-mono text-[11px] text-slate-400">INVOICE / MEMO</label>
          <input
            type="text"
            placeholder="e.g. INV-9042 // SaaS Ops"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={counterpartyConfirmed}
            onChange={(e) => setCounterpartyConfirmed(e.target.checked)}
            className="h-4 w-4 rounded border-slate-700 bg-slate-950 text-cyan-500 focus:ring-cyan-500"
          />
          <span>Counterparty branch receipt countersigned at booking</span>
        </label>

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 font-mono text-xs font-bold text-slate-950 transition hover:bg-cyan-400"
        >
          <PlusCircle className="h-4 w-4" />
          <span>SEAL &amp; APPEND ENTRY</span>
        </button>
      </div>
    </form>
  );
}