'use client';
import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Switch } from '@/components/ui/Switch';
import { useIndicatorsStore } from '@/store/indicatorsStore';
import { INDICATOR_META, RIBBON_ORDER } from './registry';
import { IndicatorConfigSheet } from './IndicatorConfigSheet';
import type { IndicatorId } from '@/types/indicators';

interface Props { open: boolean; onOpenChange: (b: boolean) => void; }

export function IndicatorSettingsSheet({ open, onOpenChange }: Props) {
  const active = useIndicatorsStore((s) => s.active);
  const setEnabled = useIndicatorsStore((s) => s.setEnabled);
  const [configId, setConfigId] = useState<IndicatorId | null>(null);

  const main = RIBBON_ORDER.filter((id) => INDICATOR_META[id].group === 'main');
  const sec = RIBBON_ORDER.filter((id) => INDICATOR_META[id].group === 'secondary');

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} title="Indicator Settings">
        <Section title="Main Indicator">
          {main.map((id) => (
            <Row
              key={id}
              label={INDICATOR_META[id].label}
              enabled={active[id].enabled}
              onToggle={(b) => setEnabled(id, b)}
              onConfigure={() => setConfigId(id)}
            />
          ))}
        </Section>
        <Section title="Secondary Indicator">
          {sec.map((id) => (
            <Row
              key={id}
              label={INDICATOR_META[id].label}
              enabled={active[id].enabled}
              onToggle={(b) => setEnabled(id, b)}
              onConfigure={() => setConfigId(id)}
            />
          ))}
        </Section>
      </Drawer>
      {configId && (
        <IndicatorConfigSheet
          id={configId}
          open
          onOpenChange={(b) => { if (!b) setConfigId(null); }}
        />
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-1 text-xs uppercase tracking-wider text-text-dim">{title}</h3>
      <div className="overflow-hidden rounded-xl bg-surface-2/40">{children}</div>
    </section>
  );
}

function Row({ label, enabled, onToggle, onConfigure }: { label: string; enabled: boolean; onToggle: (b: boolean) => void; onConfigure: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 last:border-b-0">
      <button onClick={onConfigure} className="flex flex-1 items-center justify-between py-3 pl-4 pr-2 text-sm">
        <span>{label}</span>
        <ChevronRight size={16} className="text-text-dim" />
      </button>
      <div className="px-4">
        <Switch checked={enabled} onChange={onToggle} />
      </div>
    </div>
  );
}
