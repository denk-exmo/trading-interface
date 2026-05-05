import type { Interval, Kline } from '@/types/market';

const INTERVAL_SECONDS: Record<Interval, number> = {
  '1s': 1, '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800,
  '1h': 3600, '2h': 7200, '4h': 14400, '6h': 21600, '12h': 43200,
  '1d': 86400, '1w': 604800, '1M': 2592000,
};

function seedRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function symbolSeed(symbol: string): number {
  let h = 0;
  for (let i = 0; i < symbol.length; i++) h = ((h << 5) - h) + symbol.charCodeAt(i);
  return Math.abs(h) || 1;
}

export function generateMockKlines(symbol: string, interval: Interval, limit = 500): Kline[] {
  const rng = seedRandom(symbolSeed(symbol));
  const step = INTERVAL_SECONDS[interval];
  const now = Math.floor(Date.now() / 1000);
  const startBase = symbol.startsWith('BTC') ? 80000 : symbol.startsWith('ETH') ? 3300 : 100;
  let last = startBase;
  const out: Kline[] = [];
  for (let i = limit - 1; i >= 0; i--) {
    const t = now - i * step;
    const drift = (rng() - 0.5) * last * 0.005;
    const open = last;
    const close = Math.max(0.01, last + drift);
    const high = Math.max(open, close) * (1 + rng() * 0.003);
    const low = Math.min(open, close) * (1 - rng() * 0.003);
    const volume = rng() * 1000;
    out.push({ time: t, open, high, low, close, volume });
    last = close;
  }
  return out;
}

export const USE_MOCK = typeof process !== 'undefined' && process.env.NEXT_PUBLIC_USE_MOCK === '1';
