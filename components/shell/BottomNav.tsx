'use client';
import { Home, Sparkles, Wallet, MoreHorizontal, ArrowUpDown } from 'lucide-react';
import { cn } from '@/components/ui/cn';
import { useState } from 'react';

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'earn', label: 'Earn', Icon: Sparkles },
  { id: 'trade', label: 'Trade', Icon: ArrowUpDown, fab: true },
  { id: 'wallet', label: 'Wallet', Icon: Wallet },
  { id: 'more', label: 'More', Icon: MoreHorizontal },
];

export function BottomNav() {
  const [active, setActive] = useState('trade');
  return (
    <nav className="border-t border-border/40 bg-bg" style={{ paddingBottom: 'var(--safe-bottom)' }}>
      <div className="grid h-14 grid-cols-5">
        {TABS.map(({ id, label, Icon, fab }) => {
          const isActive = active === id;
          if (fab) {
            return (
              <button key={id} onClick={() => setActive(id)} className="flex flex-col items-center justify-center">
                <div className={cn('flex h-12 w-12 -translate-y-3 items-center justify-center rounded-full bg-accent text-black shadow-xl shadow-accent/30')}>
                  <Icon size={22} />
                </div>
                <div className={cn('-mt-2 text-[10px]', isActive ? 'text-accent' : 'text-text-dim')}>{label}</div>
              </button>
            );
          }
          return (
            <button key={id} onClick={() => setActive(id)} className="flex flex-col items-center justify-center gap-1">
              <Icon size={20} className={cn(isActive ? 'text-accent' : 'text-text-dim')} />
              <span className={cn('text-[10px]', isActive ? 'text-accent' : 'text-text-dim')}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
