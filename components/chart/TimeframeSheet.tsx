'use client';
import { Drawer } from '@/components/ui/Drawer';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { ALL_INTERVALS, type Interval } from '@/types/market';
import { INTERVAL_LABEL } from '@/lib/chart/intervals';
import { cn } from '@/components/ui/cn';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface Props { open: boolean; onOpenChange: (b: boolean) => void; }

export function TimeframeSheet({ open, onOpenChange }: Props) {
  const interval = usePrefsStore((s) => s.interval);
  const setInterval = usePrefsStore((s) => s.setInterval);
  const customIntervals = usePrefsStore((s) => s.customIntervals);
  const setCustomIntervals = usePrefsStore((s) => s.setCustomIntervals);
  const [editing, setEditing] = useState(false);

  function pick(i: Interval) {
    setInterval(i);
    onOpenChange(false);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Time">
      <div className="grid grid-cols-5 gap-2">
        {ALL_INTERVALS.map((i) => (
          <button
            key={i}
            onClick={() => pick(i)}
            className={cn(
              'h-9 rounded-full text-xs font-medium tabular',
              interval === i ? 'bg-surface-2 text-text outline outline-1 outline-text/60' : 'bg-surface-2/40 text-text-dim',
            )}
          >
            {INTERVAL_LABEL[i]}
          </button>
        ))}
      </div>
      <button
        onClick={() => setEditing((b) => !b)}
        className="mt-4 flex w-full items-center justify-between border-t border-border/30 py-3 text-sm"
      >
        <span>Customize Intervals</span>
        <ChevronRight size={16} className="text-text-dim" />
      </button>
      {editing && (
        <div className="rounded-lg bg-surface-2/40 p-3">
          <div className="mb-2 text-xs text-text-dim">Tap to add/remove from toolbar (max 5):</div>
          <div className="grid grid-cols-5 gap-2">
            {ALL_INTERVALS.map((i) => {
              const active = customIntervals.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (active) setCustomIntervals(customIntervals.filter((x) => x !== i));
                    else if (customIntervals.length < 5) setCustomIntervals([...customIntervals, i]);
                  }}
                  className={cn(
                    'h-8 rounded-md text-xs',
                    active ? 'bg-accent text-black' : 'bg-surface-2 text-text-dim',
                  )}
                >
                  {INTERVAL_LABEL[i]}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </Drawer>
  );
}
