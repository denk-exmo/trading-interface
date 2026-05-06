'use client';
import { useState } from 'react';
import {
  MousePointer2, TrendingUp, Slash, ArrowUpRight, ArrowRight, MoveUpRight,
  Minus, MoveVertical, Crosshair, Square, Equal, AlignJustify, Layers,
  Ruler, Magnet, Eye, EyeOff, Lock, Trash2, Eraser, Repeat, X,
} from 'lucide-react';
import { useDrawingsStore } from '@/store/drawingsStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { cn } from '@/components/ui/cn';
import type { DrawingTool } from '@/types/drawings';

const TOOLS: { id: DrawingTool; label: string; Icon: any }[] = [
  { id: 'cursor', label: 'Cursor', Icon: MousePointer2 },
  { id: 'trend', label: 'Trend Line', Icon: TrendingUp },
  { id: 'trendAngle', label: 'Trend Angle', Icon: Slash },
  { id: 'arrow', label: 'Arrow', Icon: ArrowUpRight },
  { id: 'hline', label: 'Horizontal Line', Icon: Minus },
  { id: 'vline', label: 'Vertical Line', Icon: MoveVertical },
  { id: 'hray', label: 'Horizontal Ray', Icon: ArrowRight },
  { id: 'ray', label: 'Ray', Icon: MoveUpRight },
  { id: 'cross', label: 'Cross Line', Icon: Crosshair },
  { id: 'rect', label: 'Rectangle', Icon: Square },
  { id: 'channel', label: 'Parallel Channel', Icon: Equal },
  { id: 'fib', label: 'Fib Retracement', Icon: AlignJustify },
  { id: 'fibExt', label: 'Trend-Based Fib Extension', Icon: Layers },
  { id: 'measure', label: 'Measure', Icon: Ruler },
  { id: 'eraser', label: 'Eraser', Icon: Eraser },
];

export function DrawingPalette() {
  const open = useDrawingsStore((s) => s.paletteOpen);
  const setOpen = useDrawingsStore((s) => s.setPaletteOpen);
  const activeTool = useDrawingsStore((s) => s.activeTool);
  const setTool = useDrawingsStore((s) => s.setTool);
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
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!open) return null;
  return (
    <>
      <div className="absolute left-1 top-2 z-20 flex max-h-[calc(100%-1rem)] w-10 flex-col gap-1 overflow-y-auto rounded-lg bg-surface/95 p-1 shadow-xl scrollbar-hide">
        <button
          onClick={() => setOpen(false)}
          className="mb-1 flex h-8 w-8 items-center justify-center rounded-md bg-surface-2 text-text-dim"
        >
          <X size={14} />
        </button>
        {TOOLS.map(({ id, label, Icon }) => (
          <button
            key={id}
            title={label}
            onClick={() => setTool(id)}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-md text-text-dim',
              activeTool === id && 'bg-accent/20 text-accent',
            )}
          >
            <Icon size={14} />
          </button>
        ))}
        <div className="my-1 h-px bg-border" />
        <button onClick={() => setContinuous(!continuous)} title="Continuous Drawing"
          className={cn('flex h-8 w-8 items-center justify-center rounded-md text-text-dim', continuous && 'bg-accent/20 text-accent')}>
          <Repeat size={14} />
        </button>
        <button onClick={() => setMagnet(!magnet)} title="Magnet Mode"
          className={cn('flex h-8 w-8 items-center justify-center rounded-md text-text-dim', magnet && 'bg-accent/20 text-accent')}>
          <Magnet size={14} />
        </button>
        <button onClick={() => setHidden(!hidden)} title="Hide All Drawings"
          className={cn('flex h-8 w-8 items-center justify-center rounded-md text-text-dim', hidden && 'bg-accent/20 text-accent')}>
          {hidden ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
        <button onClick={() => setLock(!lock)} title="Lock"
          className={cn('flex h-8 w-8 items-center justify-center rounded-md text-text-dim', lock && 'bg-accent/20 text-accent')}>
          <Lock size={14} />
        </button>
        <button onClick={() => setConfirmOpen(true)} title="Erase All"
          className="flex h-8 w-8 items-center justify-center rounded-md text-text-dim hover:text-bear">
          <Trash2 size={14} />
        </button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Erase all drawings?"
        message="All drawings on this chart will be removed."
        confirmLabel="Erase All"
        destructive
        onConfirm={() => clearAll(symbol)}
      />
    </>
  );
}
