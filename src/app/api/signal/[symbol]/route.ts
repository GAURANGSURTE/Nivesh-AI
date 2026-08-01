import { NextResponse } from "next/server";
import { fetchQuote } from "@/lib/yahoo";
import { computeSignal } from "@/lib/indicators";
import { findStock } from "@/lib/stocks";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  const meta = findStock(symbol);
  if (!meta) {
    return NextResponse.json({ error: "Unknown symbol" }, { status: 404 });
  }

  try {
    const quote = await fetchQuote(meta.symbol, "6mo");
    if (quote.candles.length < 20) {
      return NextResponse.json(
        { error: "Not enough history to compute a signal" },
        { status: 422 }
      );
    }
    const signal = computeSignal(quote.candles);
    return NextResponse.json({ meta, signal });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to compute signal" },
      { status: 502 }
    );
  }
}
