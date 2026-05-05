'use client';
import { cn } from '@/components/ui/cn';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { ExternalLink, Sparkles, Star, Bell } from 'lucide-react';

export type SubTab = 'order' | 'chart' | 'open' | 'trades';

const NEXTRADE_TABS: { id: SubTab; label: string }[] = [
  { id: 'order', label: 'Order' },
  { id: 'chart', label: 'Chart' },
  { id: 'open', label: 'Open' },
  { id: 'trades', label: 'Trades' },
];

const BYBIT_TABS: { id: SubTab; label: string }[] = [
  { id: 'chart', label: 'Chart' },
  { id: 'order', label: 'Overview' },
  { id: 'open', label: 'Data' },
  { id: 'trades', label: 'Feed' },
];

export function SubTabs({ active, onChange }: { active: SubTab; onChange: (s: SubTab) => void }) {
  const mode = usePrefsStore((s) => s.subTabsMode);
  const tabs = mode === 'bybit' ? BYBIT_TABS : NEXTRADE_TABS;
  return (
    <div className="flex items-center justify-between border-b border-border/40 bg-bg px-4">
      <div className="flex items-center gap-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={cn(
              'relative h-10 text-sm font-medium transition-colors',
              active === t.id ? 'text-text' : 'text-text-dim',
            )}
          >
            {t.label}
            {active === t.id && <span className="absolute -bottom-px left-0 right-0 h-0.5 bg-accent" />}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 text-text-dim">
        <button><Sparkles size={16} className="text-accent" /></button>
        <button><Star size={16} /></button>
        <button><Bell size={16} /></button>
        <button><ExternalLink size={16} /></button>
      </div>
    </div>
  );
}
