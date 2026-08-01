import type { Candle } from "./indicators";

const BASE = "https://query1.finance.yahoo.com/v8/finance/chart/";

export type QuoteResult = {
  symbol: string;
  currency: string;
  price: number;
  previousClose: number;
  change: number;
  changePercent: number;
  dayHigh: number | null;
  dayLow: number | null;
  volume: number | null;
  marketState: string | null;
  candles: Candle[];
};

// range/interval combos supported by chart endpoint
export type Range = "1mo" | "3mo" | "6mo" | "1y" | "5y";

const INTERVAL_FOR_RANGE: Record<Range, string> = {
  "1mo": "1d",
  "3mo": "1d",
  "6mo": "1d",
  "1y": "1d",
  "5y": "1wk",
};

export async function fetchQuote(
  nseSymbol: string,
  range: Range = "6mo"
): Promise<QuoteResult> {
  const yahooSymbol = `${nseSymbol}.NS`;
  const interval = INTERVAL_FOR_RANGE[range];
  const url = `${BASE}${encodeURIComponent(
    yahooSymbol
  )}?range=${range}&interval=${interval}&includePrePost=false`;

  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "application/json",
    },
    // revalidate frequently so the dashboard stays fresh without hammering Yahoo
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(`Upstream data provider error (${res.status})`);
  }

  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) {
    const err = json?.chart?.error?.description || "No data returned";
    throw new Error(err);
  }

  const meta = result.meta;
  const timestamps: number[] = result.timestamps || result.timestamp || [];
  const quote = result.indicators?.quote?.[0] || {};

  const candles: Candle[] = timestamps
    .map((t: number, i: number) => ({
      time: t,
      open: quote.open?.[i],
      high: quote.high?.[i],
      low: quote.low?.[i],
      close: quote.close?.[i],
      volume: quote.volume?.[i],
    }))
    .filter((c: Candle) => typeof c.close === "number" && c.close !== null);

  const price = meta.regularMarketPrice ?? candles.at(-1)?.close ?? 0;
  const previousClose = meta.chartPreviousClose ?? meta.previousClose ?? price;
  const change = price - previousClose;
  const changePercent = previousClose ? (change / previousClose) * 100 : 0;

  return {
    symbol: nseSymbol,
    currency: meta.currency || "INR",
    price,
    previousClose,
    change,
    changePercent,
    dayHigh: meta.regularMarketDayHigh ?? null,
    dayLow: meta.regularMarketDayLow ?? null,
    volume: meta.regularMarketVolume ?? null,
    marketState: meta.marketState ?? null,
    candles,
  };
}

export async function fetchManyQuotes(symbols: string[]): Promise<QuoteResult[]> {
  const settled = await Promise.allSettled(
    symbols.map((s) => fetchQuote(s, "1mo"))
  );
  return settled
    .filter((r): r is PromiseFulfilledResult<QuoteResult> => r.status === "fulfilled")
    .map((r) => r.value);
}
