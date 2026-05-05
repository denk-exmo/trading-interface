'use client';
import { useState } from 'react';
import { Menu } from 'lucide-react';
import { cn } from '@/components/ui/cn';

const NEXTRADE_TABS = ['Spot', 'Margin'] as const;
const FULL_TABS = ['Convert', 'Spot', 'Futures', 'Options', 'TradFi', 'Alpha'] as const;

export function TopTabs() {
  const [active, setActive] = useState<string>('Spot');
  const fullMode = process.env.NEXT_PUBLIC_BYBIT_FULL_TABS === '1';
  const tabs = fullMode ? FULL_TABS : NEXTRADE_TABS;
  return (
    <div className="flex items-center gap-3 border-b border-border/40 bg-bg px-3" style={{ paddingTop: 'calc(var(--safe-top) + 6px)' }}>
      <button className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/15 text-accent">
        <Menu size={18} />
      </button>
      <div className="flex flex-1 items-center gap-1 overflow-x-auto scrollbar-hide">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={cn(
              'h-10 whitespace-nowrap px-3 text-sm font-semibold transition-colors',
              active === t ? 'text-text' : 'text-text-dim',
            )}
          >
            {t}
          </button>
        ))}
      </div>
    </div>
  );
}
