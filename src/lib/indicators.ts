export type Candle = {
  time: number; // unix seconds
  close: number;
  high: number;
  low: number;
  open: number;
  volume: number;
};

export function sma(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out.push(i >= period - 1 ? sum / period : null);
  }
  return out;
}

export function ema(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [];
  const k = 2 / (period + 1);
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      out.push(null);
      continue;
    }
    if (prev === null) {
      const seed =
        values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) /
        period;
      prev = seed;
    } else {
      prev = values[i] * k + prev * (1 - k);
    }
    out.push(prev);
  }
  return out;
}

export function rsi(values: number[], period = 14): (number | null)[] {
  const out: (number | null)[] = new Array(values.length).fill(null);
  if (values.length < period + 1) return out;
  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gainSum += diff;
    else lossSum -= diff;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

export function macd(
  values: number[],
  fast = 12,
  slow = 26,
  signalPeriod = 9
) {
  const emaFast = ema(values, fast);
  const emaSlow = ema(values, slow);
  const macdLine: (number | null)[] = values.map((_, i) =>
    emaFast[i] !== null && emaSlow[i] !== null
      ? (emaFast[i] as number) - (emaSlow[i] as number)
      : null
  );
  const macdValuesOnly = macdLine.map((v) => v ?? 0);
  const signalLineRaw = ema(macdValuesOnly, signalPeriod);
  const signalLine = macdLine.map((v, i) => (v === null ? null : signalLineRaw[i]));
  const histogram = macdLine.map((v, i) =>
    v !== null && signalLine[i] !== null ? v - (signalLine[i] as number) : null
  );
  return { macdLine, signalLine, histogram };
}

export type SignalVerdict = "BUY" | "HOLD" | "SELL";

export type AISignal = {
  verdict: SignalVerdict;
  confidence: number; // 0-100
  score: number; // -100..100 raw
  reasons: string[];
  indicators: {
    sma20: number | null;
    sma50: number | null;
    rsi14: number | null;
    macdHist: number | null;
    momentum10d: number | null;
  };
};

// Rule-based technical-analysis engine. Transparent and deterministic —
// combines trend, momentum and mean-reversion signals into a single score.
export function computeSignal(candles: Candle[]): AISignal {
  const closes = candles.map((c) => c.close);
  const sma20 = sma(closes, 20);
  const sma50 = sma(closes, 50);
  const rsi14 = rsi(closes, 14);
  const { histogram } = macd(closes);

  const last = closes.length - 1;
  const lastClose = closes[last];
  const s20 = sma20[last];
  const s50 = sma50[last];
  const r14 = rsi14[last];
  const mh = histogram[last];
  const momentum10 =
    last >= 10 ? ((closes[last] - closes[last - 10]) / closes[last - 10]) * 100 : null;

  let score = 0;
  const reasons: string[] = [];

  if (s20 !== null && s50 !== null) {
    if (s20 > s50) {
      score += 25;
      reasons.push("20-day average is above the 50-day average, a bullish trend crossover.");
    } else {
      score -= 25;
      reasons.push("20-day average is below the 50-day average, a bearish trend crossover.");
    }
  }

  if (s20 !== null) {
    if (lastClose > s20) {
      score += 15;
      reasons.push("Price is trading above its 20-day average.");
    } else {
      score -= 15;
      reasons.push("Price is trading below its 20-day average.");
    }
  }

  if (r14 !== null) {
    if (r14 < 30) {
      score += 20;
      reasons.push(`RSI at ${r14.toFixed(0)} suggests the stock is oversold.`);
    } else if (r14 > 70) {
      score -= 20;
      reasons.push(`RSI at ${r14.toFixed(0)} suggests the stock is overbought.`);
    } else {
      reasons.push(`RSI at ${r14.toFixed(0)} is in a neutral range.`);
    }
  }

  if (mh !== null) {
    if (mh > 0) {
      score += 20;
      reasons.push("MACD histogram is positive, momentum is building upward.");
    } else {
      score -= 20;
      reasons.push("MACD histogram is negative, momentum is fading.");
    }
  }

  if (momentum10 !== null) {
    if (momentum10 > 3) {
      score += 20;
      reasons.push(`Up ${momentum10.toFixed(1)}% over the last 10 sessions.`);
    } else if (momentum10 < -3) {
      score -= 20;
      reasons.push(`Down ${Math.abs(momentum10).toFixed(1)}% over the last 10 sessions.`);
    }
  }

  score = Math.max(-100, Math.min(100, score));

  let verdict: SignalVerdict = "HOLD";
  if (score >= 25) verdict = "BUY";
  else if (score <= -25) verdict = "SELL";

  const confidence = Math.min(95, 50 + Math.abs(score) / 2);

  return {
    verdict,
    confidence: Math.round(confidence),
    score,
    reasons,
    indicators: {
      sma20: s20,
      sma50: s50,
      rsi14: r14,
      macdHist: mh,
      momentum10d: momentum10,
    },
  };
}
