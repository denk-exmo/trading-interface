'use client';
import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useMarketDataStore } from '@/store/marketDataStore';
import { fetchAllTickers24h } from '@/lib/api/binance';
import { getWs } from '@/lib/api/binanceWs';
import { displaySymbol } from '@/lib/api/aliases';
import { formatPrice, formatPct } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';

const DEFAULT_PAIRS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'POLUSDT', 'XRPUSDT', 'BNBUSDT'];

export function PairPickerSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const setSymbol = usePrefsStore((s) => s.setSymbol);
  const tickers = useMarketDataStore((s) => s.tickers);
  const setMany = useMarketDataStore((s) => s.setManyTickers);
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!open) return;
    fetchAllTickers24h().then((arr) => setMany(arr.filter((t) => t.symbol.endsWith('USDT')))).catch(() => {});
    const off = getWs().subscribeAllTickers((arr) => setMany(arr.filter((t) => t.symbol.endsWith('USDT'))));
    return () => off();
  }, [open, setMany]);

  const list = useMemo(() => {
    const all = Object.values(tickers).filter((t) => t.symbol.endsWith('USDT'));
    const filtered = q
      ? all.filter((t) => t.symbol.toLowerCase().includes(q.toLowerCase()))
      : all;
    filtered.sort((a, b) => b.quoteVolume - a.quoteVolume);
    if (q) return filtered.slice(0, 100);
    const top = DEFAULT_PAIRS.map((s) => filtered.find((t) => t.symbol === s)).filter(Boolean) as typeof all;
    const rest = filtered.filter((t) => !DEFAULT_PAIRS.includes(t.symbol)).slice(0, 80);
    return [...top, ...rest];
  }, [tickers, q]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Select pair">
      <div className="mb-3 flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2">
        <Search size={16} className="text-text-dim" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search USDT pair..."
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-text-dim"
        />
      </div>
      <div>
        {list.map((t) => {
          const up = t.priceChangePercent >= 0;
          return (
            <button
              key={t.symbol}
              onClick={() => { setSymbol(t.symbol); onOpenChange(false); }}
              className="flex w-full items-center justify-between border-b border-border/30 py-3"
            >
              <div className="text-left">
                <div className="text-sm font-medium">{displaySymbol(t.symbol)}</div>
                <div className="text-[11px] text-text-dim">Vol {(t.quoteVolume / 1e6).toFixed(1)}M</div>
              </div>
              <div className="text-right">
                <div className="text-sm tabular">{formatPrice(t.lastPrice)}</div>
                <div className={cn('text-[11px] tabular', up ? 'text-bull' : 'text-bear')}>{formatPct(t.priceChangePercent)}</div>
              </div>
            </button>
          );
        })}
      </div>
    </Drawer>
  );
}
