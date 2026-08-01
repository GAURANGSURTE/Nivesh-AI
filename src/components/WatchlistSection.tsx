"use client";

import { useEffect, useState } from "react";
import { useWatchlist } from "@/lib/useWatchlist";
import StockCard from "@/components/StockCard";

type Row = { symbol: string; name: string; price: number; changePercent: number };

export default function WatchlistSection() {
  const { symbols, loaded } = useWatchlist();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loaded || symbols.length === 0) {
      setRows([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all(
      symbols.map(async (symbol) => {
        const res = await fetch(`/api/quote/${symbol}`);
        if (!res.ok) return null;
        const json = await res.json();
        return {
          symbol,
          name: json.meta.name,
          price: json.quote.price,
          changePercent: json.quote.changePercent,
        } as Row;
      })
    ).then((results) => {
      if (!cancelled) {
        setRows(results.filter((r): r is Row => r !== null));
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [symbols, loaded]);

  if (loaded && symbols.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
        Your watchlist is empty. Star a stock from its page to track it here.
      </p>
    );
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {loading && rows.length === 0 && (
        <p className="text-sm text-muted">Loading your watchlist…</p>
      )}
      {rows.map((r) => (
        <StockCard key={r.symbol} {...r} />
      ))}
    </div>
  );
}
