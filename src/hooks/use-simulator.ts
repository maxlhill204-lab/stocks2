"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { applyTrade, defaultState } from "@/lib/portfolio";
import type { SimulatorSettings, SimulatorState, TradeSide } from "@/lib/types";

const STORAGE_KEY = "paper-trail-simulator-v1";

function readState(): SimulatorState {
  if (typeof window === "undefined") return defaultState;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultState;
    const parsed = JSON.parse(stored) as Partial<SimulatorState>;
    return {
      ...defaultState,
      ...parsed,
      settings: { ...defaultState.settings, ...parsed.settings },
      holdings: parsed.holdings ?? [],
      trades: parsed.trades ?? [],
      watchlist: parsed.watchlist ?? defaultState.watchlist,
      realizedProfitLoss: parsed.realizedProfitLoss ?? 0,
    };
  } catch {
    return defaultState;
  }
}

export function useSimulator() {
  const [state, setState] = useState<SimulatorState>(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setState(readState());
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const buySell = useCallback(
    (input: { symbol: string; companyName: string; side: TradeSide; quantity: number; marketPrice: number }) => {
      setState((current) => applyTrade(current, input));
    },
    [],
  );

  const addToWatchlist = useCallback((symbol: string) => {
    setState((current) => {
      const normalized = symbol.toUpperCase();
      if (current.watchlist.includes(normalized)) return current;
      return { ...current, watchlist: [...current.watchlist, normalized].sort() };
    });
  }, []);

  const removeFromWatchlist = useCallback((symbol: string) => {
    setState((current) => ({
      ...current,
      watchlist: current.watchlist.filter((item) => item !== symbol.toUpperCase()),
    }));
  }, []);

  const updateSettings = useCallback((settings: Partial<SimulatorSettings>) => {
    setState((current) => ({ ...current, settings: { ...current.settings, ...settings } }));
  }, []);

  const resetAccount = useCallback((startingBalance?: number) => {
    setState((current) => {
      const balance = startingBalance ?? current.settings.startingBalance;
      return {
        ...defaultState,
        cash: balance,
        settings: { ...current.settings, startingBalance: balance },
        watchlist: current.watchlist,
      };
    });
  }, []);

  const clearWatchlist = useCallback(() => {
    setState((current) => ({ ...current, watchlist: [] }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((current) => ({ ...current, trades: [] }));
  }, []);

  const ownedSymbols = useMemo(() => state.holdings.map((holding) => holding.symbol), [state.holdings]);

  return {
    state,
    ready,
    ownedSymbols,
    buySell,
    addToWatchlist,
    removeFromWatchlist,
    updateSettings,
    resetAccount,
    clearWatchlist,
    clearHistory,
  };
}
