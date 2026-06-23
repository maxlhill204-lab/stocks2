"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { Card, PageHeader, Pill } from "@/components/ui";
import { useSimulator } from "@/hooks/use-simulator";
import { money } from "@/lib/format";

export default function SettingsPage() {
  const simulator = useSimulator();
  const [balance, setBalance] = useState(String(simulator.state.settings.startingBalance));

  useEffect(() => {
    queueMicrotask(() => setBalance(String(simulator.state.settings.startingBalance)));
  }, [simulator.state.settings.startingBalance]);

  function resetWithBalance() {
    const parsed = Number(balance);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    if (window.confirm(`Reset account to ${money(parsed)} virtual starting cash? This clears holdings and trades.`)) {
      simulator.resetAccount(parsed);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Settings" eyebrow="Paper account controls" />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-lg font-semibold text-white">Starting balance</h2>
          <p className="mt-2 text-sm text-slate-400">Changing this requires an account reset so portfolio math stays realistic.</p>
          <div className="mt-4 flex gap-3">
            <input type="number" min="1" value={balance} onChange={(event) => setBalance(event.target.value)} className="min-w-0 flex-1 rounded border border-white/10 bg-[#0b1017] px-3 py-3 text-white outline-none focus:border-emerald-300" />
            <button type="button" onClick={resetWithBalance} className="rounded bg-emerald-400 px-4 py-3 font-semibold text-[#07100c] hover:bg-emerald-300">Reset</button>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-white">Execution realism</h2>
          <div className="mt-5 space-y-5">
            <label className="flex items-center justify-between gap-4">
              <span><span className="block font-medium text-slate-200">Transaction fee</span><span className="text-sm text-slate-500">Default is $0.</span></span>
              <input type="checkbox" checked={simulator.state.settings.transactionFeeEnabled} onChange={(event) => simulator.updateSettings({ transactionFeeEnabled: event.target.checked })} className="size-5 accent-emerald-400" />
            </label>
            <input type="number" min="0" step="0.01" value={simulator.state.settings.transactionFee} onChange={(event) => simulator.updateSettings({ transactionFee: Number(event.target.value) })} className="w-full rounded border border-white/10 bg-[#0b1017] px-3 py-3 text-white outline-none focus:border-emerald-300" />
            <label className="flex items-center justify-between gap-4">
              <span><span className="block font-medium text-slate-200">Slippage</span><span className="text-sm text-slate-500">Applies a small buy/sell spread.</span></span>
              <input type="checkbox" checked={simulator.state.settings.slippageEnabled} onChange={(event) => simulator.updateSettings({ slippageEnabled: event.target.checked })} className="size-5 accent-emerald-400" />
            </label>
            <input type="number" min="0" step="0.01" value={simulator.state.settings.slippagePercent} onChange={(event) => simulator.updateSettings({ slippagePercent: Number(event.target.value) })} className="w-full rounded border border-white/10 bg-[#0b1017] px-3 py-3 text-white outline-none focus:border-emerald-300" />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-white">Market data</h2>
          <p className="mt-2 text-sm text-slate-400">Quotes are requested through the server-side API route and served from a short cache to reduce Finnhub rate-limit pressure. The API key is never sent to the browser.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill tone="neutral">Finnhub quote endpoint</Pill>
            <Pill>45 second quote cache</Pill>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-white">Clear data</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => window.confirm("Clear watchlist?") && simulator.clearWatchlist()} className="rounded border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-amber-300">Clear watchlist</button>
            <button type="button" onClick={() => window.confirm("Clear trade history? Holdings remain unchanged.") && simulator.clearHistory()} className="rounded border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-amber-300">Clear history</button>
            <button type="button" onClick={() => window.confirm("Reset the entire paper account?") && simulator.resetAccount()} className="rounded border border-rose-300/30 px-4 py-2 text-sm font-semibold text-rose-200 hover:bg-rose-400/10">Reset account</button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
