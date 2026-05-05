'use client';
import { useEffect, useState, useMemo } from 'react';
import { fetchOrderBook } from '@/lib/api/binance';
import { getWs } from '@/lib/api/binanceWs';
import { useMarketDataStore } from '@/store/marketDataStore';
import { useMemo as useMemoR } from 'react';
import { formatPrice, formatQty } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';
import { ChevronDown } from 'lucide-react';
import { TradesFeed } from './TradesFeed';

type Tab = 'book' | 'trades';

export function OrderBookPanel({ symbol, bottomTab, setBottomTab }: { symbol: string; bottomTab: Tab; setBottomTab: (t: Tab) => void }) {
  const ob = useMarketDataStore((s) => s.orderBooks[symbol]);
  const setOb = useMarketDataStore((s) => s.setOrderBook);
  const [step, setStep] = useState(0.1);

  useEffect(() => {
    let cancelled = false;
    fetchOrderBook(symbol, 20).then((b) => !cancelled && setOb(b)).catch(() => {});
    const off = getWs().subscribeDepth(symbol, ({ bids, asks }) => {
      setOb({
        symbol,
        lastUpdateId: 0,
        bids: bids.slice(0, 20).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) })),
        asks: asks.slice(0, 20).map(([p, q]) => ({ price: parseFloat(p), qty: parseFloat(q) })),
      });
    });
    return () => { cancelled = true; off(); };
  }, [symbol, setOb]);

  const grouped = useMemo(() => {
    if (!ob) return { bids: [], asks: [], bSum: 0, aSum: 0 };
    function group(rows: { price: number; qty: number }[], down: boolean) {
      const map = new Map<number, number>();
      for (const r of rows) {
        const bucket = down ? Math.floor(r.price / step) * step : Math.ceil(r.price / step) * step;
        map.set(+bucket.toFixed(8), (map.get(+bucket.toFixed(8)) ?? 0) + r.qty);
      }
      return [...map.entries()].sort((a, b) => (down ? b[0] - a[0] : a[0] - b[0])).slice(0, 7).map(([price, qty]) => ({ price, qty }));
    }
    const bids = group(ob.bids, true);
    const asks = group(ob.asks, false);
    const bSum = bids.reduce((s, r) => s + r.qty, 0);
    const aSum = asks.reduce((s, r) => s + r.qty, 0);
    return { bids, asks, bSum, aSum };
  }, [ob, step]);

  const total = grouped.bSum + grouped.aSum;
  const bPct = total ? (grouped.bSum / total) * 100 : 50;
  const aPct = 100 - bPct;
  const maxQty = Math.max(...grouped.bids.map((b) => b.qty), ...grouped.asks.map((a) => a.qty), 1);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-4 border-b border-border/40 px-4 py-2">
        <button
          className={cn('text-sm', bottomTab === 'book' ? 'text-text font-semibold' : 'text-text-dim')}
          onClick={() => setBottomTab('book')}
        >Order Book</button>
        <button
          className={cn('text-sm', bottomTab === 'trades' ? 'text-text font-semibold' : 'text-text-dim')}
          onClick={() => setBottomTab('trades')}
        >Trades</button>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-text-dim">Step</span>
          <select
            value={step}
            onChange={(e) => setStep(parseFloat(e.target.value))}
            className="bg-surface-2 px-2 py-1 text-xs"
          >
            {[0.01, 0.1, 1, 10, 100].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      {bottomTab === 'trades' ? (
        <TradesFeed />
      ) : (
        <div className="flex-1 overflow-hidden">
          <div className="px-4 pt-2">
            <div className="flex items-center gap-2 text-[11px] tabular">
              <span className="rounded bg-bull/20 px-1.5 py-0.5 text-bull">B {bPct.toFixed(0)}%</span>
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-bear/30">
                <div className="absolute inset-y-0 left-0 rounded-full bg-bull/70" style={{ width: `${bPct}%` }} />
              </div>
              <span className="rounded bg-bear/20 px-1.5 py-0.5 text-bear">{aPct.toFixed(0)}% S</span>
            </div>
          </div>
          <div className="grid grid-cols-2 px-4 pt-2 text-[10px] text-text-dim">
            <div className="grid grid-cols-2"><span>Qty</span><span>Price (USDT)</span></div>
            <div className="grid grid-cols-2"><span>Price (USDT)</span><span className="text-right">Qty</span></div>
          </div>
          <div className="grid grid-cols-2 gap-x-2 px-4 pt-1 text-[11px] tabular">
            <div>
              {grouped.bids.map((b, i) => (
                <BookRow key={i} side="buy" price={b.price} qty={b.qty} maxQty={maxQty} />
              ))}
            </div>
            <div>
              {grouped.asks.map((a, i) => (
                <BookRow key={i} side="sell" price={a.price} qty={a.qty} maxQty={maxQty} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BookRow({ side, price, qty, maxQty }: { side: 'buy' | 'sell'; price: number; qty: number; maxQty: number }) {
  const pct = (qty / maxQty) * 100;
  return (
    <div className={cn('relative grid h-5 grid-cols-2 items-center')}>
      <div
        className={cn('absolute inset-y-0', side === 'buy' ? 'right-0 bg-bull/10' : 'left-0 bg-bear/10')}
        style={{ width: `${pct}%` }}
      />
      {side === 'buy' ? (
        <>
          <span className="relative text-text-dim">{formatQty(qty)}</span>
          <span className="relative text-bull">{formatPrice(price)}</span>
        </>
      ) : (
        <>
          <span className="relative text-bear">{formatPrice(price)}</span>
          <span className="relative text-right text-text-dim">{formatQty(qty)}</span>
        </>
      )}
    </div>
  );
}

void useMemoR;
void ChevronDown;
