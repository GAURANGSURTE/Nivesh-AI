import Link from "next/link";

export default function StockCard({
  symbol,
  name,
  price,
  changePercent,
}: {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
}) {
  const up = changePercent >= 0;
  return (
    <Link
      href={`/stock/${symbol}`}
      className="flex items-center justify-between rounded-lg border border-border bg-ink-2 px-4 py-3 transition hover:border-marigold/50"
    >
      <div className="min-w-0">
        <div className="font-medium">{symbol}</div>
        <div className="truncate text-xs text-muted">{name}</div>
      </div>
      <div className="text-right">
        <div className="font-display tabular">
          ₹{price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
        </div>
        <div className={`text-xs tabular ${up ? "text-gain" : "text-loss"}`}>
          {up ? "▲" : "▼"} {Math.abs(changePercent).toFixed(2)}%
        </div>
      </div>
    </Link>
  );
}
