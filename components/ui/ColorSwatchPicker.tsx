'use client';
import { useState } from 'react';
import { cn } from './cn';
import { SWATCH_PRESETS } from '@/store/indicatorsStore';

export function ColorSwatchPicker({ value, onChange, size = 18 }: { value: string; onChange: (c: string) => void; size?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((b) => !b)}
        className="rounded-md outline outline-1 outline-border"
        style={{ background: value, width: size, height: size }}
      />
      {open && (
        <div className="absolute right-0 top-full z-30 mt-1 grid w-40 grid-cols-6 gap-2 rounded-lg bg-surface-2 p-2 shadow-xl">
          {SWATCH_PRESETS.map((c) => (
            <button
              key={c}
              onClick={() => { onChange(c); setOpen(false); }}
              className={cn('h-5 w-5 rounded', value === c && 'ring-2 ring-white')}
              style={{ background: c }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
