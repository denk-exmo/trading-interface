import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Interval } from '@/types/market';

export type ChartType = 'candle' | 'bar' | 'line' | 'area';
export type ScalePosition = 'left' | 'middle' | 'right';
export type InfoMode = 'inline' | 'popup';
export type SubTabsMode = 'nextrade' | 'bybit';

export interface ChartDisplay {
  lastTradedPrice: boolean;
  grid: boolean;
  maxPrice: boolean;
  minPrice: boolean;
  countdown: boolean;
}

export interface ChartPrefsState {
  symbol: string;
  interval: Interval;
  chartType: ChartType;
  bullColor: string;
  bearColor: string;
  scalePosition: ScalePosition;
  scaleLog: boolean;
  infoMode: InfoMode;
  vibration: boolean;
  autoFullscreen: boolean;
  customIntervals: Interval[];
  subTabsMode: SubTabsMode;
  depthOverlay: boolean;
  display: ChartDisplay;

  setSymbol: (s: string) => void;
  setInterval: (i: Interval) => void;
  setChartType: (t: ChartType) => void;
  setBullColor: (c: string) => void;
  setBearColor: (c: string) => void;
  setScalePosition: (s: ScalePosition) => void;
  setScaleLog: (b: boolean) => void;
  setInfoMode: (m: InfoMode) => void;
  setVibration: (b: boolean) => void;
  setAutoFullscreen: (b: boolean) => void;
  setDepthOverlay: (b: boolean) => void;
  setDisplay: (patch: Partial<ChartDisplay>) => void;
  setCustomIntervals: (arr: Interval[]) => void;
  setSubTabsMode: (m: SubTabsMode) => void;
}

export const DEFAULT_INTERVALS: Interval[] = ['15m', '1h', '4h', '1d', '1m'];

export const usePrefsStore = create<ChartPrefsState>()(
  persist(
    (set) => ({
      symbol: 'BTCUSDT',
      interval: '1m',
      chartType: 'candle',
      bullColor: '#26A17B',
      bearColor: '#F6465D',
      scalePosition: 'right',
      scaleLog: false,
      infoMode: 'inline',
      vibration: true,
      autoFullscreen: false,
      customIntervals: DEFAULT_INTERVALS,
      subTabsMode: 'nextrade',
      depthOverlay: false,
      display: {
        lastTradedPrice: true,
        grid: true,
        maxPrice: true,
        minPrice: true,
        countdown: true,
      },

      setSymbol: (s) => set({ symbol: s }),
      setInterval: (i) => set({ interval: i }),
      setChartType: (t) => set({ chartType: t }),
      setBullColor: (c) => set({ bullColor: c }),
      setBearColor: (c) => set({ bearColor: c }),
      setScalePosition: (s) => set({ scalePosition: s }),
      setScaleLog: (b) => set({ scaleLog: b }),
      setInfoMode: (m) => set({ infoMode: m }),
      setVibration: (b) => set({ vibration: b }),
      setAutoFullscreen: (b) => set({ autoFullscreen: b }),
      setDepthOverlay: (b) => set({ depthOverlay: b }),
      setDisplay: (p) => set((s) => ({ display: { ...s.display, ...p } })),
      setCustomIntervals: (arr) => set({ customIntervals: arr }),
      setSubTabsMode: (m) => set({ subTabsMode: m }),
    }),
    { name: 'nextrade.prefs.v1' },
  ),
);

export function vibrate(ms = 10) {
  const on = usePrefsStore.getState().vibration;
  if (on && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(ms);
  }
}
