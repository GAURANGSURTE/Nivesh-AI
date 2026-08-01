import { NextResponse } from "next/server";
import { fetchManyQuotes } from "@/lib/yahoo";
import { NIFTY50 } from "@/lib/stocks";

export async function GET() {
  try {
    // Sampling a subset keeps this fast/cheap; full board still visible via search.
    const symbols = NIFTY50.slice(0, 20).map((s) => s.symbol);
    const quotes = await fetchManyQuotes(symbols);

    const withMeta = quotes.map((q) => ({
      ...q,
      name: NIFTY50.find((s) => s.symbol === q.symbol)?.name || q.symbol,
    }));

    const gainers = [...withMeta]
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 5);
    const losers = [...withMeta]
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 5);

    return NextResponse.json({ gainers, losers, all: withMeta });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch movers" },
      { status: 502 }
    );
  }
}
