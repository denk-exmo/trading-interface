'use client';
import { useState } from 'react';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useMarketDataStore } from '@/store/marketDataStore';
import { usePaperTradingStore } from '@/store/paperTradingStore';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatPrice } from '@/lib/chart/format';
import type { OrderSide } from '@/types/orders';

export function QuickTradeBar() {
  const symbol = usePrefsStore((s) => s.symbol);
  const ob = useMarketDataStore((s) => s.orderBooks[symbol]);
  const last = useMarketDataStore((s) => s.tickers[symbol]?.lastPrice ?? 0);
  const placeOrder = usePaperTradingStore((s) => s.placeOrder);
  const [pending, setPending] = useState<{ side: OrderSide; price: number } | null>(null);

  const bestAsk = ob?.asks[0]?.price ?? last;
  const bestBid = ob?.bids[0]?.price ?? last;

  return (
    <>
      <div className="flex items-center gap-2 border-t border-border/40 bg-bg px-3 py-2">
        <button
          onClick={() => setPending({ side: 'buy', price: bestAsk })}
          className="flex h-12 flex-1 flex-col items-center justify-center rounded-lg bg-bull"
        >
          <span className="text-xs">Buy</span>
          <span className="text-sm font-semibold tabular">{formatPrice(bestAsk)}</span>
        </button>
        <div className="flex h-12 flex-shrink-0 items-center justify-center rounded-lg bg-surface-2 px-3 text-center text-[11px] text-text-dim">
          <div>Quantity<br />{symbol.replace('USDT', '')}</div>
        </div>
        <button
          onClick={() => setPending({ side: 'sell', price: bestBid })}
          className="flex h-12 flex-1 flex-col items-center justify-center rounded-lg bg-bear"
        >
          <span className="text-xs">Sell</span>
          <span className="text-sm font-semibold tabular">{formatPrice(bestBid)}</span>
        </button>
      </div>
      {pending && (
        <ConfirmDialog
          open
          onOpenChange={(b) => { if (!b) setPending(null); }}
          title={`Quick ${pending.side === 'buy' ? 'Buy' : 'Sell'} ${symbol}?`}
          message={`Market ${pending.side} 0.01 ${symbol.replace('USDT', '')} at ~${formatPrice(pending.price)} USDT`}
          confirmLabel={pending.side === 'buy' ? 'Buy' : 'Sell'}
          destructive={pending.side === 'sell'}
          onConfirm={() => placeOrder({ symbol, side: pending.side, kind: 'market', price: 0, qty: 0.01, lastPrice: last })}
        />
      )}
    </>
  );
}
