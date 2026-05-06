'use client';
import { useEffect, useState } from 'react';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { INTERVAL_SECONDS } from '@/lib/chart/intervals';
import type { Kline, Interval } from '@/types/market';

export function CountdownLabel({ klines, interval }: { klines: Kline[]; interval: Interval }) {
  const enabled = usePrefsStore((s) => s.display.countdown);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, [enabled]);

  if (!enabled) return null;
  if (!klines.length) return null;
  const last = klines[klines.length - 1];
  const step = INTERVAL_SECONDS[interval];
  const remaining = step - (Math.floor(Date.now() / 1000) - last.time);
  if (remaining <= 0 || remaining > step) return null;
  const m = Math.floor(remaining / 60).toString().padStart(2, '0');
  const s = Math.floor(remaining % 60).toString().padStart(2, '0');

  void tick;
  return (
    <div className="pointer-events-none absolute right-2 bottom-7 z-10 rounded bg-surface-2/80 px-1.5 py-0.5 text-[10px] tabular text-text-dim">
      {m}:{s}
    </div>
  );
}
