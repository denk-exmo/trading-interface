'use client';
import {
  GripVertical, Pencil, Minus, Layers, Circle, Settings, Lock, Trash2, X,
} from 'lucide-react';
import { useDrawingsStore } from '@/store/drawingsStore';
import { usePrefsStore } from '@/store/chartPrefsStore';

export function DrawingSelectionBar() {
  const symbol = usePrefsStore((s) => s.symbol);
  const selectedId = useDrawingsStore((s) => s.selectedId);
  const drawings = useDrawingsStore((s) => s.drawings[symbol] ?? []);
  const setSelected = useDrawingsStore((s) => s.setSelected);
  const removeDrawing = useDrawingsStore((s) => s.removeDrawing);
  const lock = useDrawingsStore((s) => s.lock);
  const setLock = useDrawingsStore((s) => s.setLock);
  const paletteOpen = useDrawingsStore((s) => s.paletteOpen);

  const selected = drawings.find((d) => d.id === selectedId);
  if (!selected) return null;

  const left = paletteOpen ? 56 : 8;

  return (
    <div
      className="absolute top-2 z-30 flex h-8 items-center gap-1 rounded-md bg-surface/95 px-1 shadow-xl"
      style={{ left }}
    >
      <button className="flex h-6 w-6 items-center justify-center rounded text-text-dim" title="Drag">
        <GripVertical size={13} />
      </button>
      <button className="flex h-6 w-6 items-center justify-center rounded text-accent" title="Edit">
        <Pencil size={13} />
      </button>
      <button className="flex h-6 w-6 items-center justify-center rounded text-text-dim" title="Style">
        <Minus size={13} />
      </button>
      <button className="flex h-6 w-6 items-center justify-center rounded text-text-dim" title="Layers">
        <Layers size={13} />
      </button>
      <button className="flex h-6 w-6 items-center justify-center rounded text-text-dim" title="Color">
        <Circle size={11} fill={selected.color} stroke={selected.color} />
      </button>
      <button className="flex h-6 w-6 items-center justify-center rounded text-text-dim" title="Settings">
        <Settings size={13} />
      </button>
      <button
        className={`flex h-6 w-6 items-center justify-center rounded ${lock ? 'text-accent' : 'text-text-dim'}`}
        title="Lock"
        onClick={() => setLock(!lock)}
      >
        <Lock size={13} />
      </button>
      <button
        className="flex h-6 w-6 items-center justify-center rounded text-text-dim hover:text-bear"
        title="Delete"
        onClick={() => removeDrawing(symbol, selected.id)}
      >
        <Trash2 size={13} />
      </button>
      <div className="mx-1 h-4 w-px bg-border" />
      <button
        className="flex h-6 w-6 items-center justify-center rounded text-text-dim"
        title="Deselect"
        onClick={() => setSelected(null)}
      >
        <X size={13} />
      </button>
    </div>
  );
}
