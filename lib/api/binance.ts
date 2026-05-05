import type { Interval, Kline, Ticker24h, OrderBook, AggTrade } from '@/types/market';
import { alias } from './aliases';

const REST = 'https://api.binance.com';

const INTERVAL_MAP: Record<Interval, string> = {
  '1s': '1s',
  '1m': '1m',
  '3m': '3m',
  '5m': '5m',
  '15m': '15m',
  '30m': '30m',
  '1h': '1h',
  '2h': '2h',
  '4h': '4h',
  '6h': '6h',
  '12h': '12h',
  '1d': '1d',
  '1w': '1w',
  '1M': '1M',
};

export function toBinanceInterval(i: Interval): string {
  return INTERVAL_MAP[i];
}

export async function fetchKlines(symbol: string, interval: Interval, limit = 500): Promise<Kline[]> {
  const sym = alias(symbol);
  const url = `${REST}/api/v3/klines?symbol=${sym}&interval=${toBinanceInterval(interval)}&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`klines ${res.status}`);
  const raw = (await res.json()) as unknown[][];
  return raw.map((k) => ({
    time: Math.floor((k[0] as number) / 1000),
    open: parseFloat(k[1] as string),
    high: parseFloat(k[2] as string),
    low: parseFloat(k[3] as string),
    close: parseFloat(k[4] as string),
    volume: parseFloat(k[5] as string),
  }));
}

export async function fetchTicker24h(symbol: string): Promise<Ticker24h> {
  const sym = alias(symbol);
  const res = await fetch(`${REST}/api/v3/ticker/24hr?symbol=${sym}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`ticker24h ${res.status}`);
  const j = await res.json();
  return {
    symbol: j.symbol,
    lastPrice: parseFloat(j.lastPrice),
    priceChangePercent: parseFloat(j.priceChangePercent),
    highPrice: parseFloat(j.highPrice),
    lowPrice: parseFloat(j.lowPrice),
    quoteVolume: parseFloat(j.quoteVolume),
    openPrice: parseFloat(j.openPrice),
  };
}

export async function fetchAllTickers24h(): Promise<Ticker24h[]> {
  const res = await fetch(`${REST}/api/v3/ticker/24hr`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`tickers ${res.status}`);
  const arr = (await res.json()) as Array<Record<string, string>>;
  return arr.map((j) => ({
    symbol: j.symbol,
    lastPrice: parseFloat(j.lastPrice),
    priceChangePercent: parseFloat(j.priceChangePercent),
    highPrice: parseFloat(j.highPrice),
    lowPrice: parseFloat(j.lowPrice),
    quoteVolume: parseFloat(j.quoteVolume),
    openPrice: parseFloat(j.openPrice),
  }));
}

export async function fetchOrderBook(symbol: string, limit = 20): Promise<OrderBook> {
  const sym = alias(symbol);
  const res = await fetch(`${REST}/api/v3/depth?symbol=${sym}&limit=${limit}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`depth ${res.status}`);
  const j = await res.json();
  return {
    symbol: sym,
    lastUpdateId: j.lastUpdateId,
    bids: (j.bids as string[][]).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) })),
    asks: (j.asks as string[][]).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) })),
  };
}

export async function fetchAggTrades(symbol: string, limit = 50): Promise<AggTrade[]> {
  const sym = alias(symbol);
  const res = await fetch(`${REST}/api/v3/aggTrades?symbol=${sym}&limit=${limit}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`aggTrades ${res.status}`);
  const arr = (await res.json()) as Array<Record<string, unknown>>;
  return arr.map((t) => ({
    id: t.a as number,
    price: parseFloat(t.p as string),
    qty: parseFloat(t.q as string),
    time: t.T as number,
    isBuyerMaker: t.m as boolean,
  }));
}
