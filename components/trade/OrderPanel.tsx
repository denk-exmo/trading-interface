'use client';
import { useEffect, useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useMarketDataStore } from '@/store/marketDataStore';
import { usePaperTradingStore } from '@/store/paperTradingStore';
import { displaySymbol } from '@/lib/api/aliases';
import { formatPrice, formatQty } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';
import type { OrderKind, OrderSide } from '@/types/orders';

export function OrderPanel() {
  const symbol = usePrefsStore((s) => s.symbol);
  const last = useMarketDataStore((s) => s.tickers[symbol]?.lastPrice ?? 0);
  const balance = usePaperTradingStore((s) => s.balanceUSDT);
  const positions = usePaperTradingStore((s) => s.positions);
  const placeOrder = usePaperTradingStore((s) => s.placeOrder);

  const [side, setSide] = useState<OrderSide>('buy');
  const [kind, setKind] = useState<OrderKind>('limit');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');

  useEffect(() => {
    if (kind === 'limit' && !price && last) setPrice(String(last.toFixed(2)));
  }, [kind, last, price]);

  const numPrice = parseFloat(price) || last;
  const numQty = parseFloat(qty) || 0;
  const pos = positions[symbol]?.qty ?? 0;
  const available = side === 'buy' ? balance : pos;
  const cost = side === 'buy' ? numPrice * numQty : numQty;

  function setPctOfAvail(pct: number) {
    if (side === 'buy') {
      const usd = balance * pct;
      const q = numPrice > 0 ? usd / numPrice : 0;
      setQty(q.toFixed(6));
    } else {
      setQty((pos * pct).toFixed(6));
    }
  }

  function submit() {
    placeOrder({ symbol, side, kind, price: numPrice, qty: numQty, lastPrice: last });
    setQty('');
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-bg p-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setSide('buy')}
          className={cn('h-10 rounded-lg text-sm font-semibold', side === 'buy' ? 'bg-bull/20 text-bull' : 'bg-surface-2 text-text-dim')}
        >Buy</button>
        <button
          onClick={() => setSide('sell')}
          className={cn('h-10 rounded-lg text-sm font-semibold', side === 'sell' ? 'bg-bear/20 text-bear' : 'bg-surface-2 text-text-dim')}
        >Sell</button>
      </div>

      <Segmented<OrderKind>
        className="mt-3"
        value={kind}
        onChange={setKind}
        options={[
          { value: 'limit', label: 'Limit' },
          { value: 'market', label: 'Market' },
          { value: 'stop', label: 'Stop' },
        ]}
      />

      <FieldRow label={kind === 'market' ? 'Market price' : kind === 'stop' ? 'Trigger price' : 'Price'}>
        <input
          type="number"
          inputMode="decimal"
          disabled={kind === 'market'}
          value={kind === 'market' ? last.toFixed(2) : price}
          onChange={(e) => setPrice(e.target.value)}
          className="w-full bg-transparent text-right text-sm tabular outline-none"
        />
        <span className="ml-2 text-xs text-text-dim">USDT</span>
      </FieldRow>

      <FieldRow label="Quantity">
        <input
          type="number"
          inputMode="decimal"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="w-full bg-transparent text-right text-sm tabular outline-none"
        />
        <span className="ml-2 text-xs text-text-dim">{symbol.replace('USDT', '')}</span>
      </FieldRow>

      <div className="mt-3 flex gap-2">
        {[0.25, 0.5, 0.75, 1].map((p) => (
          <button
            key={p}
            onClick={() => setPctOfAvail(p)}
            className="h-8 flex-1 rounded-md bg-surface-2 text-xs text-text-dim"
          >
            {p * 100}%
          </button>
        ))}
      </div>

      <div className="mt-3 flex justify-between text-xs text-text-dim">
        <span>Available</span>
        <span className="tabular text-text">
          {side === 'buy' ? `${formatPrice(balance)} USDT` : `${formatQty(pos)} ${symbol.replace('USDT', '')}`}
        </span>
      </div>
      <div className="mt-1 flex justify-between text-xs text-text-dim">
        <span>{side === 'buy' ? 'Cost' : 'Qty'}</span>
        <span className="tabular text-text">
          {side === 'buy' ? `${formatPrice(cost)} USDT` : `${formatQty(numQty)} ${symbol.replace('USDT', '')}`}
        </span>
      </div>

      <button
        onClick={submit}
        disabled={numQty <= 0 || cost > available}
        className={cn(
          'mt-4 h-12 rounded-lg text-sm font-semibold disabled:opacity-50',
          side === 'buy' ? 'bg-bull text-white' : 'bg-bear text-white',
        )}
      >
        {side === 'buy' ? 'Buy' : 'Sell'} {displaySymbol(symbol).split('/')[0]}
      </button>
    </div>
  );
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <div className="mb-1 text-xs text-text-dim">{label}</div>
      <div className="flex h-11 items-center rounded-lg bg-surface-2 px-3">{children}</div>
    </div>
  );
}
