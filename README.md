# PaperTrail Paper Trading

PaperTrail is a Next.js paper trading platform. It uses virtual capital, stores the paper account in `localStorage`, and fetches stock quotes from Finnhub through server-side API routes.

This app never places real trades, never connects to a brokerage, and never asks for banking details.

## Features

- Dashboard with buying power, portfolio value, market value, unrealised P/L, realised P/L, and watchlist quotes.
- Stock search by ticker or company name through Finnhub.
- Stock detail pages with latest quote, quote stats, company profile, optional historical candles, and a paper buy/sell ticket.
- Paper buy and sell orders with fractional share support, average-cost accounting, validation, optional fees, optional slippage, and realised P/L on sells.
- Portfolio, watchlist, order history, and settings pages.
- `localStorage` persistence for the virtual account.
- Server-side Finnhub quote cache to reduce free API rate-limit pressure.

## Tech Stack

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Framer Motion
- Recharts
- lucide-react

## Finnhub Setup

Create a file called `.env.local` in the project root and add:

```bash
FINNHUB_API_KEY=your_api_key_here
```

The key is only read on the server through `process.env.FINNHUB_API_KEY`. Frontend code calls local backend routes such as `/api/quote?symbol=AAPL` and never calls Finnhub directly.

`.env.local` is included in `.gitignore` so the API key does not get uploaded to GitHub.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful checks:

```bash
curl "http://localhost:3000/api/quote?symbol=AAPL"
npm run lint
npm run build
```

## API Routes

- `/api/quote?symbol=AAPL` returns one latest Finnhub quote.
- `/api/quote?symbols=AAPL,MSFT,NVDA` returns multiple latest Finnhub quotes.
- `/api/market?action=search&q=Apple` searches symbols through Finnhub.
- `/api/market?action=bundle&symbol=AAPL&range=1M` returns detail-page data.

Quotes are cached per ticker for about 45 seconds on the server to avoid spamming the free Finnhub API.

## Deploy to Vercel

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add `FINNHUB_API_KEY` in Vercel Project Settings.
4. Redeploy after adding or changing the environment variable.

Vercel will run `next build` automatically.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Data and Storage Limitations

- Portfolio, settings, watchlist, and orders are saved in the browser with `localStorage`.
- Clearing browser storage resets the paper account.
- This is single-device storage until upgraded to a backend.
- Free market APIs may be delayed, incomplete for some symbols, or rate-limited.

## Disclaimer

Paper trading only. Market data may be delayed. Not financial advice.
