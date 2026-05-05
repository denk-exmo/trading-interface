import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Interval } from '@/types/market';

export type ChartType = 'candle' | 'bar' | 'line' | 'area';
export type ScalePosition = 'left' | 'middle' | 'right';
export type InfoMode = 'inline' | 'popup';
export type SubTabsMode = 'nextrade' | 'bybit';
export type AvgWindow = 1 | 3 | 7 | 14 | 30;

export interface OrderDisplay {
  tradeHistory: boolean;
  currentOrders: boolean;
  dragToModify: boolean;
  avgBuy: { enabled: boolean; days: AvgWindow };
  avgSell: { enabled: boolean; days: AvgWindow };
}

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
  timeZone: string;
  chartHeight: number; // 0..1
  customIntervals: Interval[];
  subTabsMode: SubTabsMode;
  quickTrade: boolean;
  depthOverlay: boolean;
  display: ChartDisplay;
  orderDisplay: OrderDisplay;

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
  setTimeZone: (tz: string) => void;
  setChartHeight: (h: number) => void;
  setQuickTrade: (b: boolean) => void;
  setDepthOverlay: (b: boolean) => void;
  setDisplay: (patch: Partial<ChartDisplay>) => void;
  setOrderDisplay: (patch: Partial<OrderDisplay>) => void;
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
      timeZone: 'UTC+2',
      chartHeight: 0.55,
      customIntervals: DEFAULT_INTERVALS,
      subTabsMode: 'nextrade',
      quickTrade: true,
      depthOverlay: false,
      display: {
        lastTradedPrice: true,
        grid: true,
        maxPrice: true,
        minPrice: true,
        countdown: true,
      },
      orderDisplay: {
        tradeHistory: true,
        currentOrders: true,
        dragToModify: true,
        avgBuy: { enabled: true, days: 7 },
        avgSell: { enabled: false, days: 7 },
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
      setTimeZone: (tz) => set({ timeZone: tz }),
      setChartHeight: (h) => set({ chartHeight: h }),
      setQuickTrade: (b) => set({ quickTrade: b }),
      setDepthOverlay: (b) => set({ depthOverlay: b }),
      setDisplay: (p) => set((s) => ({ display: { ...s.display, ...p } })),
      setOrderDisplay: (p) => set((s) => ({ orderDisplay: { ...s.orderDisplay, ...p } })),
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
