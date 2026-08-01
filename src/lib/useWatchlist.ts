"use client";

import { useCallback, useEffect, useState } from "react";

const KEY = "nivesh-ai:watchlist";

export function useWatchlist() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setSymbols(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    }
    setLoaded(true);
  }, []);

  const persist = useCallback((next: string[]) => {
    setSymbols(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // storage unavailable — ignore
    }
  }, []);

  const toggle = useCallback(
    (symbol: string) => {
      persist(
        symbols.includes(symbol)
          ? symbols.filter((s) => s !== symbol)
          : [...symbols, symbol]
      );
    },
    [symbols, persist]
  );

  return { symbols, loaded, toggle, isWatching: (s: string) => symbols.includes(s) };
}
