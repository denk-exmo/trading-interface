import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Drawing, DrawingTool } from '@/types/drawings';

interface DrawingsState {
  activeTool: DrawingTool;
  pendingAnchors: { time: number; price: number }[];
  drawings: Record<string, Drawing[]>;
  magnet: boolean;
  lock: boolean;
  hidden: boolean;
  continuous: boolean;
  paletteOpen: boolean;
  setTool: (t: DrawingTool) => void;
  pushAnchor: (a: { time: number; price: number }) => void;
  resetPending: () => void;
  addDrawing: (symbol: string, d: Drawing) => void;
  removeDrawing: (symbol: string, id: string) => void;
  clearAll: (symbol: string) => void;
  setMagnet: (b: boolean) => void;
  setLock: (b: boolean) => void;
  setHidden: (b: boolean) => void;
  setContinuous: (b: boolean) => void;
  setPaletteOpen: (b: boolean) => void;
}

export const useDrawingsStore = create<DrawingsState>()(
  persist(
    (set) => ({
      activeTool: 'cursor',
      pendingAnchors: [],
      drawings: {},
      magnet: false,
      lock: false,
      hidden: false,
      continuous: false,
      paletteOpen: false,
      setTool: (t) => set({ activeTool: t, pendingAnchors: [] }),
      pushAnchor: (a) => set((s) => ({ pendingAnchors: [...s.pendingAnchors, a] })),
      resetPending: () => set({ pendingAnchors: [] }),
      addDrawing: (symbol, d) =>
        set((s) => ({
          drawings: { ...s.drawings, [symbol]: [...(s.drawings[symbol] ?? []), d] },
          pendingAnchors: [],
        })),
      removeDrawing: (symbol, id) =>
        set((s) => ({
          drawings: { ...s.drawings, [symbol]: (s.drawings[symbol] ?? []).filter((d) => d.id !== id) },
        })),
      clearAll: (symbol) =>
        set((s) => ({ drawings: { ...s.drawings, [symbol]: [] } })),
      setMagnet: (b) => set({ magnet: b }),
      setLock: (b) => set({ lock: b }),
      setHidden: (b) => set({ hidden: b }),
      setContinuous: (b) => set({ continuous: b }),
      setPaletteOpen: (b) => set({ paletteOpen: b }),
    }),
    { name: 'nextrade.drawings.v1' },
  ),
);

export const SHAPE_REQUIRED_ANCHORS: Record<DrawingTool, number> = {
  cursor: 0, eraser: 0, measure: 2,
  trend: 2, trendAngle: 2, arrow: 2, ray: 2, rect: 2, fib: 2,
  vline: 1, hline: 1, hray: 1, cross: 1,
  channel: 3, fibExt: 3,
};
