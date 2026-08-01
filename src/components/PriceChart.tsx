"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
  ComposedChart,
} from "recharts";
import type { Candle } from "@/lib/indicators";
import { sma } from "@/lib/indicators";

export default function PriceChart({ candles }: { candles: Candle[] }) {
  const closes = candles.map((c) => c.close);
  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);

  const data = candles.map((c, i) => ({
    date: new Date(c.time * 1000).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    }),
    close: Number(c.close.toFixed(2)),
    sma20: sma20[i] !== null ? Number((sma20[i] as number).toFixed(2)) : null,
    sma50: sma50[i] !== null ? Number((sma50[i] as number).toFixed(2)) : null,
  }));

  const isUp = data.length > 1 && data[data.length - 1].close >= data[0].close;
  const lineColor = isUp ? "#35c98e" : "#f2545b";

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity={0.35} />
              <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#232c46" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#8d96af", fontSize: 11 }}
            axisLine={{ stroke: "#232c46" }}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            domain={["auto", "auto"]}
            tick={{ fill: "#8d96af", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={56}
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip
            contentStyle={{
              background: "#121a2e",
              border: "1px solid #232c46",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "#8d96af" }}
            formatter={(value, name) => {
              const num = typeof value === "number" ? value : Number(value);
              const label = name === "close" ? "Price" : String(name).toUpperCase();
              return [`₹${Number.isFinite(num) ? num.toFixed(2) : value}`, label];
            }}
          />
          <Area
            type="monotone"
            dataKey="close"
            stroke={lineColor}
            strokeWidth={2}
            fill="url(#priceFill)"
          />
          <Line
            type="monotone"
            dataKey="sma20"
            stroke="#e8a33d"
            strokeWidth={1.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="sma50"
            stroke="#8d96af"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            dot={false}
            connectNulls
          />
        </ComposedChart>
      </ResponsiveContainer>
      <div className="mt-2 flex gap-4 text-[11px] text-muted">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full" style={{ background: lineColor }} />
          Price
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-marigold" /> SMA 20
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-muted" /> SMA 50
        </span>
      </div>
    </div>
  );
}
