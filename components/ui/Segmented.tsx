'use client';
import { cn } from './cn';

interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  onChange: (v: T) => void;
  className?: string;
}

export function Segmented<T extends string>({ value, options, onChange, className }: SegmentedProps<T>) {
  return (
    <div className={cn('flex h-9 items-center rounded-lg bg-surface-2 p-0.5', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'flex h-full flex-1 items-center justify-center gap-1 rounded-md text-xs font-medium transition-colors',
            value === o.value ? 'bg-surface text-text shadow' : 'text-text-dim',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
