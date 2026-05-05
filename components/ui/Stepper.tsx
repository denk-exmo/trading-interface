'use client';
import { Minus, Plus } from 'lucide-react';

interface StepperProps {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function Stepper({ value, onChange, min = 0, max = 9999, step = 1 }: StepperProps) {
  const dec = () => onChange(Math.max(min, +(value - step).toFixed(4)));
  const inc = () => onChange(Math.min(max, +(value + step).toFixed(4)));
  return (
    <div className="flex h-9 w-32 items-center overflow-hidden rounded-md bg-surface-2">
      <button onClick={dec} className="flex h-full w-9 items-center justify-center text-text-dim active:text-text">
        <Minus size={16} />
      </button>
      <div className="flex flex-1 items-center justify-center text-sm tabular">{value}</div>
      <button onClick={inc} className="flex h-full w-9 items-center justify-center text-text-dim active:text-text">
        <Plus size={16} />
      </button>
    </div>
  );
}
