import { create } from 'zustand';
import type { Ticker24h, AggTrade, OrderBook } from '@/types/market';

interface MarketDataState {
  tickers: Record<string, Ticker24h>;
  trades: Record<string, AggTrade[]>;
  orderBooks: Record<string, OrderBook>;
  setTicker: (t: Ticker24h) => void;
  setManyTickers: (arr: Ticker24h[]) => void;
  pushTrade: (symbol: string, t: AggTrade) => void;
  setOrderBook: (ob: OrderBook) => void;
}

export const useMarketDataStore = create<MarketDataState>((set) => ({
  tickers: {},
  trades: {},
  orderBooks: {},
  setTicker: (t) => set((s) => ({ tickers: { ...s.tickers, [t.symbol]: t } })),
  setManyTickers: (arr) =>
    set((s) => {
      const next = { ...s.tickers };
      for (const t of arr) next[t.symbol] = t;
      return { tickers: next };
    }),
  pushTrade: (symbol, t) =>
    set((s) => {
      const list = [t, ...(s.trades[symbol] ?? [])].slice(0, 50);
      return { trades: { ...s.trades, [symbol]: list } };
    }),
  setOrderBook: (ob) =>
    set((s) => ({ orderBooks: { ...s.orderBooks, [ob.symbol]: ob } })),
}));
