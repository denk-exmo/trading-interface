import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IndicatorId, IndicatorParams, IndicatorState, MARow } from '@/types/indicators';

const SWATCH = ['#F0B90B', '#5BA0BF', '#C25699', '#3970E2', '#7C5CE7', '#3FC3D2', '#3D63D8', '#26A17B', '#C95A4F', '#D667A4', '#5C4FD8'];

export function defaultRows(periods: number[]): MARow[] {
  const rows: MARow[] = [];
  for (let i = 0; i < 11; i++) {
    rows.push({
      enabled: i < periods.length,
      period: periods[i] ?? 0,
      color: SWATCH[i % SWATCH.length],
    });
  }
  return rows;
}

const DEFAULT_PARAMS: { [I in IndicatorId]: IndicatorParams<I> } = {
  ma: { rows: defaultRows([7, 14, 28]) },
  ema: { rows: defaultRows([7, 14, 28]) },
  volume: { rows: defaultRows([5, 10]) },
  rsi: { rows: defaultRows([6, 12, 24]) },
  wr: { rows: defaultRows([14, 20]) },
  boll: { length: 20, mult: 2, midColor: '#F0B90B', upperColor: '#5BA0BF', lowerColor: '#C25699' },
  sar: { start: 0.02, increment: 0.02, max: 0.2, color: '#F0B90B' },
  macd: {
    fast: 12, slow: 26, signal: 9,
    diffColor: '#F0B90B', deaColor: '#5BA0BF',
    histPosColor: '#26A17B', histNegColor: '#F6465D',
  },
  kdj: { length: 9, ma1: 3, ma2: 3, kColor: '#F0B90B', dColor: '#5BA0BF', jColor: '#C25699' },
  stochrsi: { rsiLen: 14, stochLen: 14, smoothK: 3, smoothD: 3, kColor: '#F0B90B', dColor: '#5BA0BF' },
};

export function defaultParamsFor<I extends IndicatorId>(id: I): IndicatorParams<I> {
  return JSON.parse(JSON.stringify(DEFAULT_PARAMS[id]));
}

interface IndicatorsState {
  active: Record<IndicatorId, IndicatorState>;
  toggle: (id: IndicatorId) => void;
  setEnabled: (id: IndicatorId, b: boolean) => void;
  setParams: <I extends IndicatorId>(id: I, params: IndicatorParams<I>) => void;
  reset: (id: IndicatorId) => void;
}

function buildInitial(): Record<IndicatorId, IndicatorState> {
  const ids: IndicatorId[] = ['ma', 'ema', 'boll', 'sar', 'volume', 'macd', 'kdj', 'rsi', 'wr', 'stochrsi'];
  const out: any = {};
  for (const id of ids) {
    out[id] = {
      id,
      enabled: false,
      params: defaultParamsFor(id),
    };
  }
  return out;
}

export const useIndicatorsStore = create<IndicatorsState>()(
  persist(
    (set) => ({
      active: buildInitial(),
      toggle: (id) =>
        set((s) => ({
          active: {
            ...s.active,
            [id]: { ...s.active[id], enabled: !s.active[id].enabled },
          },
        })),
      setEnabled: (id, b) =>
        set((s) => ({
          active: { ...s.active, [id]: { ...s.active[id], enabled: b } },
        })),
      setParams: (id, params) =>
        set((s) => ({
          active: { ...s.active, [id]: { ...s.active[id], params } },
        })),
      reset: (id) =>
        set((s) => ({
          active: { ...s.active, [id]: { ...s.active[id], params: defaultParamsFor(id) } },
        })),
    }),
    { name: 'nextrade.indicators.v2' },
  ),
);

export const SWATCH_PRESETS = SWATCH;
