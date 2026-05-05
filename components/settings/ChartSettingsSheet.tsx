'use client';
import { useState } from 'react';
import { Pencil, LayoutGrid, Calendar, Settings2 } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { DrawingTab } from './tabs/DrawingTab';
import { IndicatorsTab } from './tabs/IndicatorsTab';
import { DateTab } from './tabs/DateTab';
import { OthersTab } from './tabs/OthersTab';
import { cn } from '@/components/ui/cn';

type Tab = 'drawing' | 'indicators' | 'date' | 'others';

const TABS: { id: Tab; label: string; Icon: any }[] = [
  { id: 'drawing', label: 'Drawing', Icon: Pencil },
  { id: 'indicators', label: 'Indicators', Icon: LayoutGrid },
  { id: 'date', label: 'Date', Icon: Calendar },
  { id: 'others', label: 'Others', Icon: Settings2 },
];

export function ChartSettingsSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const [tab, setTab] = useState<Tab>('others');
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Chart Settings">
      <div className="mb-4 grid grid-cols-4">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={cn('flex flex-col items-center gap-1 py-1', tab === id ? 'text-text' : 'text-text-dim')}
          >
            <div className={cn('flex h-9 w-9 items-center justify-center rounded-full', tab === id ? 'bg-surface-2' : 'bg-surface-2/40')}>
              <Icon size={16} />
            </div>
            <span className="text-[11px]">{label}</span>
          </button>
        ))}
      </div>
      {tab === 'drawing' && <DrawingTab />}
      {tab === 'indicators' && <IndicatorsTab />}
      {tab === 'date' && <DateTab onClose={() => onOpenChange(false)} />}
      {tab === 'others' && <OthersTab />}
    </Drawer>
  );
}
