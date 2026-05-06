import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Anchor, Drawing, DrawingTool } from '@/types/drawings';

interface DrawingsState {
  activeTool: DrawingTool;
  pendingAnchors: { time: number; price: number }[];
  drawings: Record<string, Drawing[]>;
  selectedId: string | null;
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
  setSelected: (id: string | null) => void;
  updateAnchors: (symbol: string, id: string, anchors: Anchor[]) => void;
  updateDrawing: (symbol: string, id: string, patch: Partial<Drawing>) => void;
  duplicateDrawing: (symbol: string, id: string) => void;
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
      selectedId: null,
      magnet: false,
      lock: false,
      hidden: false,
      continuous: false,
      paletteOpen: false,
      setTool: (t) => set({ activeTool: t, pendingAnchors: [], selectedId: null }),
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
          selectedId: s.selectedId === id ? null : s.selectedId,
        })),
      clearAll: (symbol) =>
        set((s) => ({ drawings: { ...s.drawings, [symbol]: [] }, selectedId: null })),
      setSelected: (id) => set({ selectedId: id }),
      updateAnchors: (symbol, id, anchors) =>
        set((s) => ({
          drawings: {
            ...s.drawings,
            [symbol]: (s.drawings[symbol] ?? []).map((d) => (d.id === id ? { ...d, anchors } : d)),
          },
        })),
      updateDrawing: (symbol, id, patch) =>
        set((s) => ({
          drawings: {
            ...s.drawings,
            [symbol]: (s.drawings[symbol] ?? []).map((d) => (d.id === id ? { ...d, ...patch } : d)),
          },
        })),
      duplicateDrawing: (symbol, id) =>
        set((s) => {
          const list = s.drawings[symbol] ?? [];
          const src = list.find((d) => d.id === id);
          if (!src) return s;
          // offset duplicate by ~3% of price range so it's visible
          const prices = src.anchors.map((a) => a.price);
          const range = Math.max(...prices) - Math.min(...prices);
          const dp = range > 0 ? range * 0.05 : prices[0] * 0.005;
          const copy: Drawing = {
            ...src,
            id: `d${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
            anchors: src.anchors.map((a) => ({ time: a.time, price: a.price + dp })),
            createdAt: Date.now(),
          };
          return {
            drawings: { ...s.drawings, [symbol]: [...list, copy] },
            selectedId: copy.id,
          };
        }),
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
