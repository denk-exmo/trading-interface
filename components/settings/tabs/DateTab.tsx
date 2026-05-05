'use client';
import { useState } from 'react';
import { Stepper } from '@/components/ui/Stepper';

export function DateTab({ onClose }: { onClose: () => void }) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [day, setDay] = useState(now.getDate());

  function reset() {
    setYear(now.getFullYear());
    setMonth(now.getMonth() + 1);
    setDay(now.getDate());
  }

  function confirm() {
    const target = Math.floor(new Date(year, month - 1, day).getTime() / 1000);
    document.dispatchEvent(new CustomEvent('nextrade:jump-to-date', { detail: target }));
    onClose();
  }

  return (
    <div>
      <div className="mb-2 text-sm text-text-dim">Jump to a specific date on the chart.</div>
      <Row label="Year"><Stepper value={year} onChange={setYear} min={2017} max={2030} /></Row>
      <Row label="Month"><Stepper value={month} onChange={setMonth} min={1} max={12} /></Row>
      <Row label="Day"><Stepper value={day} onChange={setDay} min={1} max={31} /></Row>
      <div className="mt-4 flex gap-3">
        <button onClick={reset} className="h-11 flex-1 rounded-lg bg-surface-2 text-sm">Reset</button>
        <button onClick={confirm} className="h-11 flex-1 rounded-lg bg-accent text-sm font-semibold text-black">Confirm</button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}
