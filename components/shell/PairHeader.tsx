'use client';
import { useEffect, useState } from 'react';
import { Star, Bell, Share2, Sparkles, ChevronDown, Wallet, Layers } from 'lucide-react';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useMarketDataStore } from '@/store/marketDataStore';
import { fetchTicker24h } from '@/lib/api/binance';
import { getWs } from '@/lib/api/binanceWs';
import { displaySymbol } from '@/lib/api/aliases';
import { formatPrice, formatPct, formatVolume } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';
import { PairPickerSheet } from './PairPickerSheet';

export function PairHeader() {
  const symbol = usePrefsStore((s) => s.symbol);
  const ticker = useMarketDataStore((s) => s.tickers[symbol]);
  const setTicker = useMarketDataStore((s) => s.setTicker);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [favourite, setFavourite] = useState(false);
  const [tickDir, setTickDir] = useState<'up' | 'down' | 'none'>('none');

  useEffect(() => {
    let prev: number | null = null;
    fetchTicker24h(symbol).then(setTicker).catch(() => {});
    const off = getWs().subscribeTicker(symbol, (t) => {
      if (prev !== null) setTickDir(t.lastPrice > prev ? 'up' : t.lastPrice < prev ? 'down' : 'none');
      prev = t.lastPrice;
      setTicker(t);
    });
    return () => off();
  }, [symbol, setTicker]);

  const last = ticker?.lastPrice ?? 0;
  const pct = ticker?.priceChangePercent ?? 0;
  const lo = ticker?.lowPrice ?? 0;
  const hi = ticker?.highPrice ?? 0;
  const turnover = ticker?.quoteVolume ?? 0;

  const rangePct = hi > lo ? Math.max(0, Math.min(1, (last - lo) / (hi - lo))) : 0.5;
  const isUp = pct >= 0;

  return (
    <>
      <div className="bg-bg px-4 pb-2 pt-2">
        <div className="flex items-center justify-between">
          <button
            className="flex items-center gap-1 text-base font-semibold"
            onClick={() => setPickerOpen(true)}
          >
            <span>{displaySymbol(symbol)}</span>
            <ChevronDown size={16} className="text-text-dim" />
          </button>
          <div className="flex items-center gap-2 text-text-dim">
            <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-bull">MM</span>
            <button className="flex h-7 w-7 items-center justify-center rounded-md bg-surface-2"><Wallet size={14} /></button>
            <button className="flex h-7 w-7 items-center justify-center rounded-md bg-surface-2"><Layers size={14} /></button>
          </div>
        </div>
        <div className="mt-1 flex items-end justify-between">
          <div>
            <div
              className={cn(
                'text-[28px] font-semibold leading-none tabular',
                tickDir === 'up' && 'text-bull',
                tickDir === 'down' && 'text-bear',
                tickDir === 'none' && (isUp ? 'text-bull' : 'text-bear'),
              )}
            >
              {formatPrice(last)}
            </div>
            <div className={cn('mt-1 text-xs tabular', isUp ? 'text-bull' : 'text-bear')}>
              {formatPct(pct)} <span className="ml-2 text-text-dim">≈{formatPrice(last)} USD</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-0.5 text-[11px] text-text-dim">
            <div className="flex gap-3"><span>24h High</span><span className="tabular text-text">{formatPrice(hi)}</span></div>
            <div className="flex gap-3"><span>24h Low</span><span className="tabular text-text">{formatPrice(lo)}</span></div>
            <div className="flex gap-3"><span>24h Turnover</span><span className="tabular text-text">{formatVolume(turnover)}</span></div>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-3 text-text-dim">
          <button title="Smart"><Sparkles size={16} className="text-accent" /></button>
          <button title="Favourite" onClick={() => setFavourite((b) => !b)}>
            <Star size={16} className={favourite ? 'fill-accent text-accent' : ''} />
          </button>
          <button title="Alerts"><Bell size={16} /></button>
          <button title="Share"><Share2 size={16} /></button>
          <div className="ml-auto flex items-center gap-2 text-[10px]">
            <span className="tabular">{formatPrice(lo)}</span>
            <div className="relative h-1 w-32 rounded-full bg-surface-2">
              <div className="absolute inset-y-0 left-0 rounded-full bg-bull/40" style={{ width: `${rangePct * 100}%` }} />
              <div className="absolute -top-1 h-3 w-3 rounded-full bg-text" style={{ left: `calc(${rangePct * 100}% - 6px)` }} />
            </div>
            <span className="tabular">{formatPrice(hi)}</span>
          </div>
        </div>
      </div>
      <PairPickerSheet open={pickerOpen} onOpenChange={setPickerOpen} />
    </>
  );
}
