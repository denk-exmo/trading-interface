'use client';
import { useState } from 'react';
import { useIndicatorsStore } from '@/store/indicatorsStore';
import { INDICATOR_META, RIBBON_ORDER } from '@/components/indicators/registry';
import { IndicatorConfigSheet } from '@/components/indicators/IndicatorConfigSheet';
import { cn } from '@/components/ui/cn';
import type { IndicatorId } from '@/types/indicators';

export function IndicatorRibbon() {
  const active = useIndicatorsStore((s) => s.active);
  const toggle = useIndicatorsStore((s) => s.toggle);
  const [configId, setConfigId] = useState<IndicatorId | null>(null);

  function startLongPress(id: IndicatorId) {
    let t = setTimeout(() => setConfigId(id), 400);
    const cancel = () => { clearTimeout(t); window.removeEventListener('touchend', cancel); window.removeEventListener('touchmove', cancel); };
    window.addEventListener('touchend', cancel);
    window.addEventListener('touchmove', cancel);
  }

  return (
    <>
      <div className="flex items-center gap-3 overflow-x-auto bg-bg px-4 py-2 text-[11px] scrollbar-hide">
        {RIBBON_ORDER.map((id) => (
          <button
            key={id}
            onClick={() => toggle(id)}
            onTouchStart={() => startLongPress(id)}
            className={cn(
              'whitespace-nowrap font-medium transition-colors',
              active[id].enabled ? 'text-text' : 'text-text-dim',
            )}
          >
            {INDICATOR_META[id].short}
          </button>
        ))}
      </div>
      {configId && (
        <IndicatorConfigSheet id={configId} open onOpenChange={(b) => { if (!b) setConfigId(null); }} />
      )}
    </>
  );
}
