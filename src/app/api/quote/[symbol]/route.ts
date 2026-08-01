import { NextRequest, NextResponse } from "next/server";
import { fetchQuote, Range } from "@/lib/yahoo";
import { findStock } from "@/lib/stocks";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ symbol: string }> }
) {
  const { symbol } = await params;
  const meta = findStock(symbol);
  if (!meta) {
    return NextResponse.json({ error: "Unknown symbol" }, { status: 404 });
  }

  const range = (req.nextUrl.searchParams.get("range") as Range) || "6mo";

  try {
    const quote = await fetchQuote(meta.symbol, range);
    return NextResponse.json({ meta, quote });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch quote" },
      { status: 502 }
    );
  }
}
