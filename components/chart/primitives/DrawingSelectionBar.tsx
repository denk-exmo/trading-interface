'use client';
import { useEffect, useRef, useState } from 'react';
import {
  Copy, Minus, Lock, Unlock, Trash2, X, Check,
} from 'lucide-react';
import { useDrawingsStore } from '@/store/drawingsStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { cn } from '@/components/ui/cn';

const COLORS = [
  '#F0B90B', '#26A17B', '#EF5350', '#42A5F5',
  '#AB47BC', '#FF9100', '#FFFFFF', '#26C6DA',
];
const WIDTHS = [1, 1.5, 2.5, 4];

type PopoverKey = 'width' | 'color' | null;

export function DrawingSelectionBar() {
  const symbol = usePrefsStore((s) => s.symbol);
  const selectedId = useDrawingsStore((s) => s.selectedId);
  const drawings = useDrawingsStore((s) => s.drawings[symbol] ?? []);
  const setSelected = useDrawingsStore((s) => s.setSelected);
  const removeDrawing = useDrawingsStore((s) => s.removeDrawing);
  const updateDrawing = useDrawingsStore((s) => s.updateDrawing);
  const duplicateDrawing = useDrawingsStore((s) => s.duplicateDrawing);
  const paletteOpen = useDrawingsStore((s) => s.paletteOpen);

  const [popover, setPopover] = useState<PopoverKey>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popover) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setPopover(null);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [popover]);

  useEffect(() => { setPopover(null); }, [selectedId]);

  const selected = drawings.find((d) => d.id === selectedId);
  if (!selected) return null;

  const left = paletteOpen ? 56 : 8;
  const isLocked = !!selected.locked;
  const currentWidth = selected.width ?? 1.5;

  const togglePop = (k: PopoverKey) => setPopover((p) => (p === k ? null : k));

  return (
    <div
      ref={wrapRef}
      className="absolute top-2 z-30 flex h-8 items-center gap-0.5 rounded-md bg-surface/95 px-1 shadow-xl"
      style={{ left }}
    >
      <BarButton title="Duplicate" onClick={() => duplicateDrawing(symbol, selected.id)}>
        <Copy size={13} />
      </BarButton>

      <div className="relative">
        <BarButton title="Width" active={popover === 'width'} onClick={() => togglePop('width')}>
          <Minus size={13} strokeWidth={Math.max(currentWidth, 1)} />
        </BarButton>
        {popover === 'width' && (
          <Popover>
            {WIDTHS.map((w) => (
              <button
                key={w}
                onClick={() => { updateDrawing(symbol, selected.id, { width: w }); setPopover(null); }}
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded text-text-dim',
                  Math.abs(currentWidth - w) < 0.01 && 'bg-accent/20 text-accent',
                )}
              >
                <Minus size={16} strokeWidth={w} />
              </button>
            ))}
          </Popover>
        )}
      </div>

      <div className="relative">
        <BarButton title="Color" active={popover === 'color'} onClick={() => togglePop('color')}>
          <span
            className="block h-3 w-3 rounded-full ring-1 ring-white/20"
            style={{ background: selected.color }}
          />
        </BarButton>
        {popover === 'color' && (
          <Popover>
            <div className="grid grid-cols-4 gap-1">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => { updateDrawing(symbol, selected.id, { color: c }); setPopover(null); }}
                  className="relative flex h-6 w-6 items-center justify-center rounded"
                  style={{ background: c }}
                >
                  {c === selected.color && <Check size={12} className="text-black" />}
                </button>
              ))}
            </div>
          </Popover>
        )}
      </div>

      <BarButton
        title={isLocked ? 'Unlock' : 'Lock'}
        active={isLocked}
        onClick={() => updateDrawing(symbol, selected.id, { locked: !isLocked })}
      >
        {isLocked ? <Lock size={13} /> : <Unlock size={13} />}
      </BarButton>

      <BarButton
        title="Delete"
        onClick={() => removeDrawing(symbol, selected.id)}
        className="hover:text-bear"
      >
        <Trash2 size={13} />
      </BarButton>

      <div className="mx-1 h-4 w-px bg-border" />

      <BarButton title="Deselect" onClick={() => setSelected(null)}>
        <X size={13} />
      </BarButton>
    </div>
  );
}

function BarButton({
  children, title, onClick, active, className,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={cn(
        'flex h-6 w-6 items-center justify-center rounded text-text-dim transition-colors',
        active ? 'bg-accent/20 text-accent' : 'hover:bg-surface-2',
        className,
      )}
    >
      {children}
    </button>
  );
}

function Popover({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute left-1/2 top-full z-40 mt-1 -translate-x-1/2 rounded-md bg-surface/95 p-1 shadow-xl ring-1 ring-border">
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

