# NiveshAI — Indian Stock Market AI Dashboard

A Next.js dashboard for the NSE-listed NIFTY 50 stocks: live prices, price charts
with moving averages, and an explainable **Buy / Hold / Sell** signal generated
from technical indicators (SMA crossovers, RSI, MACD, 10-day momentum).

No API keys or paid data subscriptions required — price data comes from Yahoo
Finance's public chart endpoint, called from Next.js API routes.

## Features

- Instant search across NIFTY 50 stocks
- Interactive price chart (SMA 20 / SMA 50 overlay) via Recharts
- Rule-based "AI signal" panel — every verdict lists the reasons behind it
- Live top gainers / losers on the dashboard
- Personal watchlist stored in the browser (no login, no database)
- Dark, India-market-themed UI (deep ink + marigold accent)

## Tech stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS v4 · Recharts

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

This project needs **zero environment variables** — it's ready to deploy as-is.

**Option A — one click, via GitHub:**
1. Push this folder to a new GitHub repo.
2. Go to https://vercel.com/new, import the repo, and click **Deploy**.
   Vercel auto-detects Next.js; no extra config needed.

**Option B — from your terminal, no GitHub required:**
```bash
npm install -g vercel
vercel login
vercel        # deploy a preview
vercel --prod # deploy to production
```

## Project structure

```
src/
  app/
    page.tsx                 dashboard (gainers/losers, watchlist, browse all)
    stock/[symbol]/page.tsx  stock detail: chart + AI signal
    api/quote/[symbol]       price + candle data (proxies Yahoo Finance)
    api/signal/[symbol]      computed AI signal for one stock
    api/movers               gainers/losers snapshot
  components/                UI building blocks (chart, search, cards...)
  lib/
    indicators.ts            SMA / EMA / RSI / MACD + signal scoring engine
    yahoo.ts                 Yahoo Finance fetch helper
    stocks.ts                static NIFTY 50 symbol list
    useWatchlist.ts          localStorage-backed watchlist hook
```

## How the "AI signal" works

A transparent, rule-based technical-analysis engine, not a black-box model:

| Signal | Bullish contribution | Bearish contribution |
|---|---|---|
| SMA 20 vs SMA 50 | 20-day above 50-day | 20-day below 50-day |
| Price vs SMA 20 | price above average | price below average |
| RSI (14) | RSI < 30 (oversold) | RSI > 70 (overbought) |
| MACD histogram | positive | negative |
| 10-day momentum | > +3% | < -3% |

Each factor contributes to a -100...+100 score; >= 25 is **BUY**, <= -25 is
**SELL**, otherwise **HOLD**. For educational purposes only — not investment
advice. Always do your own research (or consult a SEBI-registered advisor)
before trading.

## Notes & limits

- Yahoo Finance's public endpoint is unofficial and rate-limited; API routes
  cache responses for 60 seconds (`revalidate: 60`) to stay within limits.
- The NIFTY 50 constituent list is static and may drift from the live index
  over time — update `src/lib/stocks.ts` if a stock is added/removed.
