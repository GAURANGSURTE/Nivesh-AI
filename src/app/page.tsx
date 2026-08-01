import Link from "next/link";
import StockCard from "@/components/StockCard";
import WatchlistSection from "@/components/WatchlistSection";
import { NIFTY50 } from "@/lib/stocks";
import { fetchManyQuotes } from "@/lib/yahoo";

export const revalidate = 60;

export default async function Home() {
  const sampleSymbols = NIFTY50.slice(0, 20).map((s) => s.symbol);
  let quotes: Awaited<ReturnType<typeof fetchManyQuotes>> = [];
  let fetchFailed = false;
  try {
    quotes = await fetchManyQuotes(sampleSymbols);
  } catch {
    fetchFailed = true;
  }

  const withMeta = quotes.map((q) => ({
    ...q,
    name: NIFTY50.find((s) => s.symbol === q.symbol)?.name || q.symbol,
  }));

  const gainers = [...withMeta].sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
  const losers = [...withMeta].sort((a, b) => a.changePercent - b.changePercent).slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-10">
      <section className="rounded-2xl border border-border bg-ink-2 p-6 sm:p-10">
        <p className="mb-2 font-display text-xs uppercase tracking-[0.2em] text-marigold">
          NIFTY 50 · rule-based AI signals
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight max-w-2xl">
          Read the market with transparent, explainable technical signals.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-muted">
          NiveshAI blends moving averages, RSI and MACD into a single Buy / Hold / Sell
          call for every NIFTY 50 stock — with the reasoning shown, not hidden behind
          a black box. Search a stock or scan today&apos;s movers below.
        </p>
      </section>

      {fetchFailed && (
        <p className="rounded-lg border border-loss/40 bg-loss/10 px-4 py-3 text-sm text-loss">
          Live prices are temporarily unavailable from the data provider. Try again shortly.
        </p>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Your watchlist</h2>
        </div>
        <WatchlistSection />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold text-gain">
            Top gainers
          </h2>
          <div className="space-y-2">
            {gainers.map((s) => (
              <StockCard
                key={s.symbol}
                symbol={s.symbol}
                name={s.name}
                price={s.price}
                changePercent={s.changePercent}
              />
            ))}
            {gainers.length === 0 && !fetchFailed && (
              <p className="text-sm text-muted">No data yet.</p>
            )}
          </div>
        </section>
        <section>
          <h2 className="mb-3 font-display text-lg font-semibold text-loss">
            Top losers
          </h2>
          <div className="space-y-2">
            {losers.map((s) => (
              <StockCard
                key={s.symbol}
                symbol={s.symbol}
                name={s.name}
                price={s.price}
                changePercent={s.changePercent}
              />
            ))}
            {losers.length === 0 && !fetchFailed && (
              <p className="text-sm text-muted">No data yet.</p>
            )}
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold">Browse NIFTY 50</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {NIFTY50.map((s) => (
            <Link
              key={s.symbol}
              href={`/stock/${s.symbol}`}
              className="rounded-lg border border-border bg-ink-2 px-3 py-2 text-sm transition hover:border-marigold/50"
            >
              <span className="font-medium">{s.symbol}</span>
              <span className="ml-2 text-muted">{s.sector}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
