'use client';
import { useState } from 'react';
import { ChevronDown, BarChart3, Pencil, Crosshair, LayoutGrid } from 'lucide-react';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useDrawingsStore } from '@/store/drawingsStore';
import { INTERVAL_LABEL } from '@/lib/chart/intervals';
import { TimeframeSheet } from './TimeframeSheet';
import { IndicatorSettingsSheet } from '@/components/indicators/IndicatorSettingsSheet';
import { ChartSettingsSheet } from '@/components/settings/ChartSettingsSheet';
import { cn } from '@/components/ui/cn';
import type { Interval } from '@/types/market';

export function ChartToolbar() {
  const interval = usePrefsStore((s) => s.interval);
  const setInterval = usePrefsStore((s) => s.setInterval);
  const customIntervals = usePrefsStore((s) => s.customIntervals);
  const depthOverlay = usePrefsStore((s) => s.depthOverlay);
  const setDepthOverlay = usePrefsStore((s) => s.setDepthOverlay);

  const paletteOpen = useDrawingsStore((s) => s.paletteOpen);
  const setPaletteOpen = useDrawingsStore((s) => s.setPaletteOpen);

  const [tfOpen, setTfOpen] = useState(false);
  const [indOpen, setIndOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between bg-bg px-3 py-2">
        <div className="flex items-center gap-1.5">
          <button onClick={() => setTfOpen(true)} className="px-1.5 text-xs font-medium text-text-dim">Time</button>
          {customIntervals.map((i: Interval) => (
            <button
              key={i}
              onClick={() => setInterval(i)}
              className={cn('px-1.5 text-xs font-medium tabular', interval === i ? 'text-text' : 'text-text-dim')}
            >
              {INTERVAL_LABEL[i]}
            </button>
          ))}
          <button onClick={() => setTfOpen(true)} className="flex items-center gap-0.5 rounded-md bg-surface-2 px-1.5 py-1 text-xs">
            {INTERVAL_LABEL[interval]} <ChevronDown size={12} />
          </button>
        </div>
        <div className="flex items-center gap-2 text-text-dim">
          <button
            onClick={() => setDepthOverlay(!depthOverlay)}
            className={cn('flex items-center gap-1 text-xs', depthOverlay && 'text-text')}
          >
            <BarChart3 size={14} /> Depth
          </button>
          <span className="h-4 w-px bg-border" />
          <button onClick={() => setPaletteOpen(!paletteOpen)} className={cn(paletteOpen && 'text-text')}>
            <Pencil size={16} />
          </button>
          <button onClick={() => setSettingsOpen(true)}>
            <Crosshair size={16} />
          </button>
          <button onClick={() => setIndOpen(true)}>
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
      <TimeframeSheet open={tfOpen} onOpenChange={setTfOpen} />
      <IndicatorSettingsSheet open={indOpen} onOpenChange={setIndOpen} />
      <ChartSettingsSheet open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
