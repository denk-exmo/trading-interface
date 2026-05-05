# NexTrade

Mobile-first trading interface built with Next.js 14, TypeScript, Tailwind, Zustand, and lightweight-charts v5. Uses live Binance market data with paper trading (no real orders).

## Requirements

- Node.js 18.17+ (Next.js 14 requirement)
- npm (or pnpm / yarn — adjust commands accordingly)

## Install

```bash
npm install
```

## Run (development)

```bash
npm run dev
```

Then open http://localhost:3000.

To use a different port:

```bash
npm run dev -- -p 3010
```

## Build & run (production)

```bash
npm run build
npm start
```

## Other scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
```

## Notes

- No environment variables required — Binance public REST/WebSocket endpoints are called directly from the client.
- All trading is simulated against a local paper-trading store (10,000 USDT starting balance) persisted to `localStorage`.
- The symbol shown as `BTC/USD` is mapped to Binance's `BTCUSDT`; see `lib/api/aliases.ts` for the full mapping.
