export type IndicatorId =
  | 'ma' | 'ema' | 'boll' | 'sar'
  | 'volume' | 'macd' | 'kdj' | 'rsi' | 'wr' | 'stochrsi';

export type IndicatorGroup = 'main' | 'secondary';
export type IndicatorPane = 'overlay' | 'sub';

export interface MARow { enabled: boolean; period: number; color: string; }

export interface MAParams { rows: MARow[]; }
export interface EMAParams { rows: MARow[]; }
export interface VolumeParams { rows: MARow[]; }
export interface RSIParams { rows: MARow[]; }
export interface WRParams { rows: MARow[]; }

export interface BollParams {
  length: number; mult: number;
  midColor: string; upperColor: string; lowerColor: string;
}
export interface SarParams {
  start: number; increment: number; max: number; color: string;
}
export interface MacdParams {
  fast: number; slow: number; signal: number;
  diffColor: string; deaColor: string; histPosColor: string; histNegColor: string;
}
export interface KdjParams {
  length: number; ma1: number; ma2: number;
  kColor: string; dColor: string; jColor: string;
}
export interface StochRsiParams {
  rsiLen: number; stochLen: number; smoothK: number; smoothD: number;
  kColor: string; dColor: string;
}

export type IndicatorParamsMap = {
  ma: MAParams; ema: EMAParams; volume: VolumeParams; rsi: RSIParams; wr: WRParams;
  boll: BollParams; sar: SarParams;
  macd: MacdParams; kdj: KdjParams; stochrsi: StochRsiParams;
};

export type IndicatorParams<I extends IndicatorId = IndicatorId> = IndicatorParamsMap[I];

export interface IndicatorState<I extends IndicatorId = IndicatorId> {
  id: I;
  enabled: boolean;
  params: IndicatorParams<I>;
}
