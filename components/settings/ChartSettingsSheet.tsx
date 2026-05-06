'use client';
import { ChevronRight } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Switch } from '@/components/ui/Switch';
import { usePrefsStore } from '@/store/chartPrefsStore';

interface Props {
  open: boolean;
  onOpenChange: (b: boolean) => void;
  onChangeDate: () => void;
}

export function ChartSettingsSheet({ open, onOpenChange, onChangeDate }: Props) {
  const display = usePrefsStore((s) => s.display);
  const setDisplay = usePrefsStore((s) => s.setDisplay);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Chart Settings">
      <Section title="Chart Display">
        <Check label="Last Traded Price" checked={display.lastTradedPrice} onChange={(b) => setDisplay({ lastTradedPrice: b })} />
        <Check label="Grid" checked={display.grid} onChange={(b) => setDisplay({ grid: b })} />
        <Check label="Max Price" checked={display.maxPrice} onChange={(b) => setDisplay({ maxPrice: b })} />
        <Check label="Min Price" checked={display.minPrice} onChange={(b) => setDisplay({ minPrice: b })} />
        <Check label="Countdown" checked={display.countdown} onChange={(b) => setDisplay({ countdown: b })} />
        <button onClick={onChangeDate} className="flex w-full items-center justify-between py-3 text-sm">
          <span>Change Date</span>
          <ChevronRight size={16} className="text-text-dim" />
        </button>
      </Section>
    </Drawer>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 text-xs uppercase tracking-wider text-text-dim">{title}</h3>
      <div className="overflow-hidden rounded-xl bg-surface-2/40 px-3">{children}</div>
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3 text-sm">
      <span>{label}</span>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}
