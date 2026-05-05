'use client';
import { useEffect } from 'react';
import { fetchAggTrades } from '@/lib/api/binance';
import { getWs } from '@/lib/api/binanceWs';
import { useMarketDataStore } from '@/store/marketDataStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { formatPrice, formatQty } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';

export function TradesFeed() {
  const symbol = usePrefsStore((s) => s.symbol);
  const trades = useMarketDataStore((s) => s.trades[symbol] ?? []);
  const pushTrade = useMarketDataStore((s) => s.pushTrade);

  useEffect(() => {
    let cancelled = false;
    fetchAggTrades(symbol, 50).then((arr) => {
      if (cancelled) return;
      // Push newest last so reverse list
      arr.reverse().forEach((t) => pushTrade(symbol, t));
    }).catch(() => {});
    const off = getWs().subscribeAggTrade(symbol, (t) => pushTrade(symbol, t));
    return () => { cancelled = true; off(); };
  }, [symbol, pushTrade]);

  return (
    <div className="h-full overflow-y-auto p-3 text-xs">
      <div className="mb-2 grid grid-cols-3 text-text-dim">
        <span>Price</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Time</span>
      </div>
      {trades.map((t) => (
        <div key={t.id} className="grid grid-cols-3 py-0.5 tabular">
          <span className={cn(t.isBuyerMaker ? 'text-bear' : 'text-bull')}>{formatPrice(t.price)}</span>
          <span className="text-right">{formatQty(t.qty)}</span>
          <span className="text-right text-text-dim">{new Date(t.time).toLocaleTimeString().slice(0, 8)}</span>
        </div>
      ))}
    </div>
  );
}
