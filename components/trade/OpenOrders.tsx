'use client';
import { X } from 'lucide-react';
import { usePaperTradingStore } from '@/store/paperTradingStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { formatPrice, formatQty } from '@/lib/chart/format';
import { cn } from '@/components/ui/cn';

export function OpenOrders() {
  const orders = usePaperTradingStore((s) => s.orders);
  const cancel = usePaperTradingStore((s) => s.cancelOrder);
  const symbol = usePrefsStore((s) => s.symbol);
  const list = orders.filter((o) => o.status === 'open' && o.symbol === symbol);

  if (list.length === 0) {
    return <div className="flex h-full items-center justify-center text-sm text-text-dim">No open orders</div>;
  }

  return (
    <div className="h-full overflow-y-auto p-3">
      {list.map((o) => (
        <div key={o.id} className="mb-2 rounded-lg bg-surface-2/40 p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className={cn('font-semibold', o.side === 'buy' ? 'text-bull' : 'text-bear')}>{o.side.toUpperCase()}</span>
              <span className="ml-2 text-text-dim">{o.kind}</span>
            </div>
            <button onClick={() => cancel(o.id)} className="rounded-md bg-surface-2 p-1.5 text-text-dim">
              <X size={14} />
            </button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-text-dim">
            <div>Price <span className="ml-2 tabular text-text">{formatPrice(o.price)}</span></div>
            <div>Qty <span className="ml-2 tabular text-text">{formatQty(o.qty)}</span></div>
          </div>
        </div>
      ))}
    </div>
  );
}
