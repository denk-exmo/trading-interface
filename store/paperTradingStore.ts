import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order, Trade, Position, OrderSide, OrderKind } from '@/types/orders';
import { vibrate } from './chartPrefsStore';

interface PaperTradingState {
  balanceUSDT: number;
  positions: Record<string, Position>;
  orders: Order[];
  trades: Trade[];

  placeOrder: (input: { symbol: string; side: OrderSide; kind: OrderKind; price: number; qty: number; lastPrice: number }) => Order | null;
  cancelOrder: (id: string) => void;
  modifyOrderPrice: (id: string, price: number) => void;
  onTick: (symbol: string, last: number) => void;
  reset: () => void;
}

function newId() {
  return `o${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function applyFill(state: PaperTradingState, order: Order, fillPrice: number): Partial<PaperTradingState> {
  const now = Date.now();
  const positions = { ...state.positions };
  let balance = state.balanceUSDT;
  const pos = positions[order.symbol] ?? { qty: 0, avgEntry: 0 };

  if (order.side === 'buy') {
    const cost = fillPrice * order.qty;
    balance -= cost;
    const newQty = pos.qty + order.qty;
    const newAvg = newQty === 0 ? 0 : (pos.avgEntry * pos.qty + cost) / newQty;
    positions[order.symbol] = { qty: newQty, avgEntry: newAvg };
  } else {
    balance += fillPrice * order.qty;
    const newQty = pos.qty - order.qty;
    positions[order.symbol] = { qty: newQty, avgEntry: newQty === 0 ? 0 : pos.avgEntry };
  }

  const filled: Order = { ...order, status: 'filled', filledAt: now, filledPrice: fillPrice };
  const trade: Trade = {
    id: newId(),
    symbol: order.symbol,
    side: order.side,
    price: fillPrice,
    qty: order.qty,
    time: now,
  };
  vibrate(15);
  return {
    balanceUSDT: balance,
    positions,
    orders: state.orders.map((o) => (o.id === order.id ? filled : o)),
    trades: [trade, ...state.trades].slice(0, 200),
  };
}

export const usePaperTradingStore = create<PaperTradingState>()(
  persist(
    (set, get) => ({
      balanceUSDT: 10000,
      positions: {},
      orders: [],
      trades: [],

      placeOrder: ({ symbol, side, kind, price, qty, lastPrice }) => {
        if (qty <= 0) return null;
        const now = Date.now();
        const id = newId();
        const order: Order = {
          id, symbol, side, kind, price, qty, status: 'open', createdAt: now,
        };
        set((s) => ({ orders: [order, ...s.orders] }));
        // market orders fill immediately at lastPrice
        if (kind === 'market') {
          const state = get();
          set(applyFill(state, order, lastPrice));
        }
        return order;
      },

      cancelOrder: (id) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id && o.status === 'open' ? { ...o, status: 'cancelled' } : o)),
        })),

      modifyOrderPrice: (id, price) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.id === id && o.status === 'open' ? { ...o, price } : o)),
        })),

      onTick: (symbol, last) => {
        const state = get();
        const opens = state.orders.filter((o) => o.status === 'open' && o.symbol === symbol);
        if (opens.length === 0) return;
        for (const o of opens) {
          let trigger = false;
          let fillPrice = o.price;
          if (o.kind === 'limit') {
            if (o.side === 'buy' && last <= o.price) trigger = true;
            if (o.side === 'sell' && last >= o.price) trigger = true;
            fillPrice = o.price;
          } else if (o.kind === 'stop') {
            if (o.side === 'buy' && last >= o.price) trigger = true;
            if (o.side === 'sell' && last <= o.price) trigger = true;
            fillPrice = last;
          }
          if (trigger) {
            const cur = get();
            set(applyFill(cur, o, fillPrice));
          }
        }
      },

      reset: () => set({ balanceUSDT: 10000, positions: {}, orders: [], trades: [] }),
    }),
    { name: 'nextrade.paper.v1' },
  ),
);
