'use client';
import { useState } from 'react';
import { useDrawingsStore } from '@/store/drawingsStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { Switch } from '@/components/ui/Switch';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export function DrawingTab() {
  const continuous = useDrawingsStore((s) => s.continuous);
  const setContinuous = useDrawingsStore((s) => s.setContinuous);
  const magnet = useDrawingsStore((s) => s.magnet);
  const setMagnet = useDrawingsStore((s) => s.setMagnet);
  const hidden = useDrawingsStore((s) => s.hidden);
  const setHidden = useDrawingsStore((s) => s.setHidden);
  const lock = useDrawingsStore((s) => s.lock);
  const setLock = useDrawingsStore((s) => s.setLock);
  const clearAll = useDrawingsStore((s) => s.clearAll);
  const symbol = usePrefsStore((s) => s.symbol);
  const setPalette = useDrawingsStore((s) => s.setPaletteOpen);
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="space-y-3">
      <button
        onClick={() => setPalette(true)}
        className="w-full rounded-lg bg-accent/15 px-4 py-3 text-sm font-medium text-accent"
      >
        Open Drawing Palette
      </button>
      <Row label="Continuous Drawing" right={<Switch checked={continuous} onChange={setContinuous} />} />
      <Row label="Magnet Mode" right={<Switch checked={magnet} onChange={setMagnet} />} />
      <Row label="Hide All Drawings" right={<Switch checked={hidden} onChange={setHidden} />} />
      <Row label="Lock" right={<Switch checked={lock} onChange={setLock} />} />
      <button
        onClick={() => setConfirm(true)}
        className="mt-3 w-full rounded-lg bg-bear/20 px-4 py-3 text-sm font-medium text-bear"
      >
        Erase all drawings
      </button>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Erase all drawings?"
        message="All drawings on this chart will be removed."
        confirmLabel="Erase All"
        destructive
        onConfirm={() => clearAll(symbol)}
      />
    </div>
  );
}

function Row({ label, right }: { label: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-surface-2/40 px-4 py-3 text-sm">
      <span>{label}</span>
      {right}
    </div>
  );
}
