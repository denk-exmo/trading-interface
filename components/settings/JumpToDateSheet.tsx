'use client';
import { useEffect, useRef, useState } from 'react';
import { Drawer } from '@/components/ui/Drawer';
import { cn } from '@/components/ui/cn';

interface Props {
  open: boolean;
  onOpenChange: (b: boolean) => void;
}

export function JumpToDateSheet({ open, onOpenChange }: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [day, setDay] = useState(today.getDate());

  // Reset selection to today every time the sheet opens.
  useEffect(() => {
    if (!open) return;
    const n = new Date();
    setYear(n.getFullYear());
    setMonth(n.getMonth() + 1);
    setDay(n.getDate());
  }, [open]);

  const years = range(2017, today.getFullYear() + 1);
  const months = range(1, 13);
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = range(1, daysInMonth + 1);

  // Clamp the day if the month rolls to a shorter one.
  useEffect(() => {
    if (day > daysInMonth) setDay(daysInMonth);
  }, [day, daysInMonth]);

  function reset() {
    const n = new Date();
    setYear(n.getFullYear());
    setMonth(n.getMonth() + 1);
    setDay(n.getDate());
  }

  function confirm() {
    const target = Math.floor(new Date(year, month - 1, day).getTime() / 1000);
    document.dispatchEvent(new CustomEvent('nextrade:jump-to-date', { detail: target }));
    onOpenChange(false);
  }

  const dateLabel = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Jump to Date">
      <div className="space-y-4">
        <div>
          <div className="mb-2 text-xs uppercase tracking-wider text-text-dim">Select Date</div>
          <div className="rounded-lg border border-text/40 px-3 py-2 text-sm tabular">{dateLabel}</div>
        </div>
        <div className="relative">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 h-10 -translate-y-1/2 rounded-lg bg-surface-2/60" />
          <div className="grid grid-cols-3 gap-2">
            <WheelColumn items={years} value={year} onChange={setYear} />
            <WheelColumn items={months} value={month} onChange={setMonth} />
            <WheelColumn items={days} value={day} onChange={setDay} />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={reset} className="h-12 flex-1 rounded-full border border-border text-sm">
            Reset
          </button>
          <button onClick={confirm} className="h-12 flex-1 rounded-full bg-accent text-sm font-semibold text-black">
            Confirm
          </button>
        </div>
      </div>
    </Drawer>
  );
}

const ITEM_HEIGHT = 40;
const VISIBLE_COUNT = 5;
const PAD_COUNT = (VISIBLE_COUNT - 1) / 2;

function WheelColumn({ items, value, onChange }: { items: number[]; value: number; onChange: (v: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const tRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pull the scroll position to the current value when it changes externally
  // (e.g. month change clamping the day).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const idx = items.indexOf(value);
    if (idx < 0) return;
    const target = idx * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - target) > 1) el.scrollTop = target;
  }, [value, items]);

  function onScroll() {
    if (tRef.current) clearTimeout(tRef.current);
    tRef.current = setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      if (items[clamped] !== value) onChange(items[clamped]);
    }, 90);
  }

  return (
    <div
      ref={ref}
      onScroll={onScroll}
      data-vaul-no-drag
      className="overflow-y-auto scrollbar-hide"
      style={{
        height: ITEM_HEIGHT * VISIBLE_COUNT,
        scrollSnapType: 'y mandatory',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        overscrollBehavior: 'contain',
      }}
    >
      <div style={{ height: ITEM_HEIGHT * PAD_COUNT }} />
      {items.map((it) => (
        <div
          key={it}
          style={{ height: ITEM_HEIGHT, scrollSnapAlign: 'center' }}
          className={cn(
            'flex items-center justify-center text-lg tabular',
            it === value ? 'font-semibold text-text' : 'text-text-dim/60',
          )}
        >
          {it}
        </div>
      ))}
      <div style={{ height: ITEM_HEIGHT * PAD_COUNT }} />
    </div>
  );
}

function range(from: number, to: number): number[] {
  const arr: number[] = [];
  for (let i = from; i < to; i++) arr.push(i);
  return arr;
}
