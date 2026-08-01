"use client";

import { useWatchlist } from "@/lib/useWatchlist";

export default function WatchButton({ symbol }: { symbol: string }) {
  const { loaded, isWatching, toggle } = useWatchlist();
  const watching = loaded && isWatching(symbol);

  return (
    <button
      onClick={() => toggle(symbol)}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm transition ${
        watching
          ? "border-marigold bg-marigold/15 text-marigold"
          : "border-border bg-ink-2 text-muted hover:text-text"
      }`}
    >
      <span>{watching ? "★" : "☆"}</span>
      {watching ? "In watchlist" : "Add to watchlist"}
    </button>
  );
}
