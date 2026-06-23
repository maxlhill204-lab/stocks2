"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clientBundle, clientQuotes, clientSearch, type MarketBundle } from "@/lib/market-data";
import type { Quote, SearchResult } from "@/lib/types";

const MARKET_REFRESH_MS = 30_000;

export function useQuotes(symbols: string[]) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const uniqueSymbols = useMemo(() => [...new Set(symbols.filter(Boolean))], [symbols]);
  const symbolKey = uniqueSymbols.join(",");

  useEffect(() => {
    const requestSymbols = symbolKey ? symbolKey.split(",") : [];
    if (!requestSymbols.length) {
      queueMicrotask(() => setQuotes({}));
      return;
    }
    let active = true;
    const refresh = (showLoading: boolean) => {
      if (showLoading) {
        queueMicrotask(() => {
          if (active) {
            setLoading(true);
            setError(null);
          }
        });
      }
      clientQuotes(requestSymbols)
        .then((data) => {
          if (active) {
            setQuotes(data.quotes);
            setQuoteErrors(data.errors);
            setError(null);
          }
        })
        .catch((err: Error) => active && setError(err.message))
        .finally(() => showLoading && active && setLoading(false));
    };

    refresh(true);
    const interval = window.setInterval(() => refresh(false), MARKET_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [symbolKey]);

  return { quotes, quoteErrors, loading, error };
}

export function useStockBundle(symbol: string, range: string) {
  const [bundle, setBundle] = useState<MarketBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    let active = true;
    const currentRequest = requestId.current + 1;
    requestId.current = currentRequest;
    const refresh = (showLoading: boolean) => {
      if (showLoading) {
        queueMicrotask(() => {
          if (active && requestId.current === currentRequest) {
            setLoading(true);
            setError(null);
            setBundle(null);
          }
        });
      }
      clientBundle(symbol, range)
        .then((data) => {
          if (active && requestId.current === currentRequest) {
            setBundle(data);
            setError(null);
          }
        })
        .catch((err: Error) => active && requestId.current === currentRequest && setError(err.message))
        .finally(() => showLoading && active && requestId.current === currentRequest && setLoading(false));
    };

    refresh(true);
    const interval = window.setInterval(() => refresh(false), MARKET_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [symbol, range]);

  return { bundle, loading, error };
}

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 1) {
      queueMicrotask(() => setResults([]));
      return;
    }
    const handle = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      clientSearch(query)
        .then(setResults)
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false));
    }, 250);
    return () => window.clearTimeout(handle);
  }, [query]);

  return { results, loading, error };
}
