import { notFound } from "next/navigation";
import Link from "next/link";
import PriceChart from "@/components/PriceChart";
import SignalBadge from "@/components/SignalBadge";
import WatchButton from "@/components/WatchButton";
import { findStock } from "@/lib/stocks";
import { fetchQuote } from "@/lib/yahoo";
import { computeSignal } from "@/lib/indicators";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const meta = findStock(symbol);
  return { title: meta ? `${meta.symbol} · NiveshAI` : "NiveshAI" };
}

export default async function StockPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  const meta = findStock(symbol);
  if (!meta) notFound();

  let quote;
  let error: string | null = null;
  try {
    quote = await fetchQuote(meta.symbol, "6mo");
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to load data";
  }

  const signal = quote && quote.candles.length >= 20 ? computeSignal(quote.candles) : null;
  const up = quote ? quote.change >= 0 : true;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8">
      <Link href="/" className="text-xs text-muted hover:text-marigold">
        ← Back to dashboard
      </Link>

      {error && (
        <p className="rounded-lg border border-loss/40 bg-loss/10 px-4 py-3 text-sm text-loss">
          {error}
        </p>
      )}

      {quote && (
        <>
          <section className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted">
                {meta.sector} · NSE
              </p>
              <h1 className="font-display text-2xl font-semibold">
                {meta.name} <span className="text-muted font-normal">({meta.symbol})</span>
              </h1>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="font-display text-3xl tabular">
                  ₹{quote.price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </span>
                <span className={`tabular text-sm ${up ? "text-gain" : "text-loss"}`}>
                  {up ? "▲" : "▼"} {Math.abs(quote.change).toFixed(2)} (
                  {Math.abs(quote.changePercent).toFixed(2)}%)
                </span>
              </div>
            </div>
            <WatchButton symbol={meta.symbol} />
          </section>

          <section className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-ink-2 p-4 sm:p-6">
              <PriceChart candles={quote.candles} />
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
                <Stat label="Day high" value={quote.dayHigh ? `₹${quote.dayHigh.toFixed(2)}` : "—"} />
                <Stat label="Day low" value={quote.dayLow ? `₹${quote.dayLow.toFixed(2)}` : "—"} />
                <Stat label="Prev. close" value={`₹${quote.previousClose.toFixed(2)}`} />
                <Stat
                  label="Volume"
                  value={quote.volume ? quote.volume.toLocaleString("en-IN") : "—"}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-ink-2 p-4 sm:p-6">
              <p className="mb-3 font-display text-xs uppercase tracking-[0.2em] text-marigold">
                AI signal
              </p>
              {signal ? (
                <>
                  <div className="flex items-center gap-3">
                    <SignalBadge verdict={signal.verdict} size="lg" />
                    <span className="text-sm text-muted">{signal.confidence}% confidence</span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm text-muted">
                    {signal.reasons.map((r, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-marigold">•</span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 space-y-1.5 border-t border-border pt-4 text-xs text-muted">
                    <IndicatorRow label="SMA 20" value={signal.indicators.sma20} prefix="₹" />
                    <IndicatorRow label="SMA 50" value={signal.indicators.sma50} prefix="₹" />
                    <IndicatorRow label="RSI (14)" value={signal.indicators.rsi14} />
                    <IndicatorRow
                      label="10-day momentum"
                      value={signal.indicators.momentum10d}
                      suffix="%"
                    />
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted">Not enough history to compute a signal yet.</p>
              )}
              <p className="mt-5 text-[11px] leading-relaxed text-muted">
                Generated from public price data using technical-analysis rules (moving
                averages, RSI, MACD). This is not investment advice.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-muted text-xs">{label}</p>
      <p className="tabular font-medium">{value}</p>
    </div>
  );
}

function IndicatorRow({
  label,
  value,
  prefix = "",
  suffix = "",
}: {
  label: string;
  value: number | null;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="tabular text-text">
        {value === null ? "—" : `${prefix}${value.toFixed(2)}${suffix}`}
      </span>
    </div>
  );
}
