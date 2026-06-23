"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, EmptyState, PageHeader, Pill } from "@/components/ui";
import { QuoteTable } from "@/components/quote-table";
import { useQuotes, useSearch } from "@/hooks/use-market";
import { useSimulator } from "@/hooks/use-simulator";

const marketLists = [
  { name: "Mega Cap", symbols: ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META"] },
  { name: "AI & Chips", symbols: ["NVDA", "AMD", "AVGO", "TSM", "MU", "QCOM"] },
  { name: "EV & Autos", symbols: ["TSLA", "F", "GM", "RIVN", "LCID", "TM"] },
  { name: "Finance", symbols: ["JPM", "BAC", "GS", "MS", "V", "MA"] },
  { name: "Healthcare", symbols: ["LLY", "UNH", "JNJ", "PFE", "MRK", "ABBV"] },
  { name: "Energy", symbols: ["XOM", "CVX", "COP", "SLB", "OXY", "EOG"] },
  { name: "ETFs", symbols: ["SPY", "QQQ", "DIA", "IWM", "VOO", "VTI"] },
];

export default function MarketsPage() {
  const [query, setQuery] = useState("");
  const [selectedList, setSelectedList] = useState(marketLists[0].name);
  const { results, loading, error } = useSearch(query);
  const activeList = marketLists.find((list) => list.name === selectedList) ?? marketLists[0];
  const symbols = useMemo(() => (results.length ? results.map((item) => item.symbol) : activeList.symbols), [activeList.symbols, results]);
  const { quotes, quoteErrors, error: quoteError } = useQuotes(symbols);
  const simulator = useSimulator();

  return (
    <AppShell>
      <PageHeader title="Markets" eyebrow="Browse and search" />
      <Card className="mb-5">
        <label className="flex items-center gap-3 rounded border border-white/10 bg-black/20 px-4 py-3">
          <Search size={20} className="text-slate-500" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ticker or company name" className="w-full bg-transparent text-white outline-none placeholder:text-slate-600" />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <Pill tone="neutral">Quotes served through secure backend API</Pill>
          {loading ? <Pill>Searching...</Pill> : null}
          {error ? <Pill tone="loss">{error}</Pill> : null}
          {quoteError ? <Pill tone="loss">{quoteError}</Pill> : null}
        </div>
      </Card>
      {!query.trim() ? (
        <div className="mb-5 overflow-x-auto pb-1">
          <div className="flex min-w-max gap-2">
            {marketLists.map((list) => (
              <button
                key={list.name}
                type="button"
                onClick={() => setSelectedList(list.name)}
                className={`rounded border px-4 py-2 text-sm font-semibold transition ${selectedList === list.name ? "border-emerald-300 bg-emerald-400 text-[#07100c]" : "border-white/10 text-slate-300 hover:border-emerald-300"}`}
              >
                {list.name}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <Card>
        {symbols.length ? (
          <>
            <QuoteTable symbols={symbols} quotes={quotes} quoteErrors={quoteErrors} onAdd={simulator.addToWatchlist} />
            {results.length ? (
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                {results.slice(0, 8).map((item) => (
                  <Link key={`${item.symbol}-${item.description}`} href={`/stock/${item.symbol}`} className="rounded border border-white/8 bg-black/15 p-3 hover:border-emerald-300/40">
                    <p className="font-semibold text-white">{item.displaySymbol}</p>
                    <p className="text-sm text-slate-400">{item.description}</p>
                  </Link>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState title="No results" body="Try a different ticker or company name." />
        )}
      </Card>
    </AppShell>
  );
}
