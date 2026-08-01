"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { searchStocks } from "@/lib/stocks";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchStocks(query), [query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function go(symbol: string) {
    setOpen(false);
    setQuery("");
    router.push(`/stock/${symbol}`);
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!open || results.length === 0) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => (i + 1) % results.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => (i - 1 + results.length) % results.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(results[activeIndex].symbol);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        placeholder="Search NIFTY 50 — e.g. TCS, HDFC Bank"
        className="w-full rounded-lg border border-border bg-ink-2 px-3 py-2 text-sm text-text placeholder:text-muted focus:border-marigold outline-none"
        aria-label="Search stocks"
      />
      {open && results.length > 0 && (
        <ul className="absolute mt-1 w-full overflow-hidden rounded-lg border border-border bg-ink-2 shadow-xl">
          {results.map((s, i) => (
            <li key={s.symbol}>
              <button
                onClick={() => go(s.symbol)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm ${
                  i === activeIndex ? "bg-ink-3" : ""
                }`}
              >
                <span>
                  <span className="font-medium">{s.symbol}</span>
                  <span className="ml-2 text-muted">{s.name}</span>
                </span>
                <span className="text-xs text-muted">{s.sector}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
