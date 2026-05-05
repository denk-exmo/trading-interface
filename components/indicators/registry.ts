import type {
  IChartApi, ISeriesApi, SeriesType,
} from 'lightweight-charts';
import type { IndicatorId, IndicatorParams } from '@/types/indicators';
import type { Kline } from '@/types/market';
import {
  sma, ema as emaFn, bollingerBands, parabolicSar, macd as macdFn,
  rsi as rsiFn, williamsR, kdj as kdjFn, stochRsi as stochRsiFn, volumeMa,
} from '@/lib/indicators/math';

export interface IndicatorMeta {
  id: IndicatorId;
  label: string;
  short: string;
  group: 'main' | 'secondary';
  pane: 'overlay' | 'sub';
}

export const INDICATOR_META: Record<IndicatorId, IndicatorMeta> = {
  ma:       { id: 'ma',       label: 'Moving Average',             short: 'MA',     group: 'main',      pane: 'overlay' },
  ema:      { id: 'ema',      label: 'Moving Average Exponential', short: 'EMA',    group: 'main',      pane: 'overlay' },
  boll:     { id: 'boll',     label: 'Bollinger Bands',            short: 'BOLL',   group: 'main',      pane: 'overlay' },
  sar:      { id: 'sar',      label: 'Parabolic SAR',              short: 'SAR',    group: 'main',      pane: 'overlay' },
  volume:   { id: 'volume',   label: 'Volume',                     short: 'MAVOL',  group: 'secondary', pane: 'sub' },
  macd:     { id: 'macd',     label: 'MACD',                       short: 'MACD',   group: 'secondary', pane: 'sub' },
  kdj:      { id: 'kdj',      label: 'KDJ',                        short: 'KDJ',    group: 'secondary', pane: 'sub' },
  rsi:      { id: 'rsi',      label: 'Relative Strength Index',    short: 'RSI',    group: 'secondary', pane: 'sub' },
  wr:       { id: 'wr',       label: 'WR',                         short: 'WR',     group: 'secondary', pane: 'sub' },
  stochrsi: { id: 'stochrsi', label: 'StochRSI',                   short: 'StochRSI', group: 'secondary', pane: 'sub' },
};

export const RIBBON_ORDER: IndicatorId[] = ['ma', 'ema', 'boll', 'sar', 'volume', 'macd', 'kdj', 'rsi', 'wr', 'stochrsi'];

export interface IndicatorInstance {
  series: ISeriesApi<SeriesType>[];
  paneIdx?: number;
  update(klines: Kline[]): void;
  remove(): void;
}

interface BuildCtx {
  chart: IChartApi;
  pricePaneIdx: number;          // always 0
  ensureSubPane: () => number;   // returns next pane index (creates one)
  releasePane: (idx: number) => void;
}

export type IndicatorBuilder<I extends IndicatorId> = (
  params: IndicatorParams<I>,
  ctx: BuildCtx,
  initialKlines: Kline[],
) => IndicatorInstance;

// Build helpers that lazily import lightweight-charts at module init time
import {
  LineSeries, HistogramSeries,
} from 'lightweight-charts';

function lineSeries(chart: IChartApi, paneIdx: number, color: string, width = 1, dotted = false) {
  return chart.addSeries(
    LineSeries,
    {
      color,
      lineWidth: width as any,
      lastValueVisible: false,
      priceLineVisible: false,
      lineStyle: dotted ? 1 : 0,
    },
    paneIdx,
  );
}

function histSeries(chart: IChartApi, paneIdx: number) {
  return chart.addSeries(
    HistogramSeries,
    {
      priceFormat: { type: 'volume' },
      lastValueVisible: false,
      priceLineVisible: false,
    },
    paneIdx,
  );
}

const buildMA: IndicatorBuilder<'ma'> = (params, ctx, klines) => {
  const series: ISeriesApi<SeriesType>[] = [];
  const live = params.rows.map((r) => ({ row: r, s: r.enabled ? lineSeries(ctx.chart, ctx.pricePaneIdx, r.color) : null }));
  live.forEach(({ s }) => s && series.push(s));
  function apply(klines: Kline[]) {
    live.forEach(({ row, s }) => {
      if (!s) return;
      s.setData(sma(klines, row.period));
    });
  }
  apply(klines);
  return {
    series,
    update: apply,
    remove() { series.forEach((s) => ctx.chart.removeSeries(s)); },
  };
};

const buildEMA: IndicatorBuilder<'ema'> = (params, ctx, klines) => {
  const series: ISeriesApi<SeriesType>[] = [];
  const live = params.rows.map((r) => ({ row: r, s: r.enabled ? lineSeries(ctx.chart, ctx.pricePaneIdx, r.color) : null }));
  live.forEach(({ s }) => s && series.push(s));
  function apply(klines: Kline[]) {
    live.forEach(({ row, s }) => {
      if (!s) return;
      s.setData(emaFn(klines, row.period));
    });
  }
  apply(klines);
  return { series, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); } };
};

const buildBoll: IndicatorBuilder<'boll'> = (params, ctx, klines) => {
  const mid = lineSeries(ctx.chart, ctx.pricePaneIdx, params.midColor);
  const up = lineSeries(ctx.chart, ctx.pricePaneIdx, params.upperColor);
  const lo = lineSeries(ctx.chart, ctx.pricePaneIdx, params.lowerColor);
  const series = [mid, up, lo];
  function apply(klines: Kline[]) {
    const r = bollingerBands(klines, params.length, params.mult);
    mid.setData(r.mid);
    up.setData(r.upper);
    lo.setData(r.lower);
  }
  apply(klines);
  return { series, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); } };
};

const buildSar: IndicatorBuilder<'sar'> = (params, ctx, klines) => {
  const s = ctx.chart.addSeries(
    LineSeries,
    {
      color: params.color,
      lineWidth: 0 as any,
      lineType: 0,
      pointMarkersVisible: true,
      pointMarkersRadius: 2,
      lastValueVisible: false,
      priceLineVisible: false,
    },
    ctx.pricePaneIdx,
  );
  function apply(klines: Kline[]) { s.setData(parabolicSar(klines, params.start, params.increment, params.max)); }
  apply(klines);
  return { series: [s], update: apply, remove() { ctx.chart.removeSeries(s); } };
};

const buildVolume: IndicatorBuilder<'volume'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const hist = histSeries(ctx.chart, idx);
  const lines = params.rows.map((r) => r.enabled ? lineSeries(ctx.chart, idx, r.color) : null);
  const series: ISeriesApi<SeriesType>[] = [hist, ...(lines.filter(Boolean) as ISeriesApi<SeriesType>[])];
  function apply(klines: Kline[]) {
    hist.setData(klines.map((k) => ({
      time: k.time as any,
      value: k.volume,
      color: k.close >= k.open ? 'rgba(38,161,123,0.6)' : 'rgba(246,70,93,0.6)',
    })));
    params.rows.forEach((r, i) => {
      const ln = lines[i];
      if (ln) ln.setData(volumeMa(klines, r.period));
    });
  }
  apply(klines);
  return {
    series, paneIdx: idx, update: apply,
    remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); },
  };
};

const buildMacd: IndicatorBuilder<'macd'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const diff = lineSeries(ctx.chart, idx, params.diffColor);
  const dea = lineSeries(ctx.chart, idx, params.deaColor);
  const hist = histSeries(ctx.chart, idx);
  const series = [hist, diff, dea];
  function apply(klines: Kline[]) {
    const r = macdFn(klines, params.fast, params.slow, params.signal);
    diff.setData(r.diff);
    dea.setData(r.dea);
    hist.setData(r.hist.map((p) => ({ time: p.time as any, value: p.value, color: p.value >= 0 ? params.histPosColor : params.histNegColor })));
  }
  apply(klines);
  return { series, paneIdx: idx, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); } };
};

const buildKdj: IndicatorBuilder<'kdj'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const k = lineSeries(ctx.chart, idx, params.kColor);
  const d = lineSeries(ctx.chart, idx, params.dColor);
  const j = lineSeries(ctx.chart, idx, params.jColor);
  const series = [k, d, j];
  function apply(klines: Kline[]) {
    const r = kdjFn(klines, params.length, params.ma1, params.ma2);
    k.setData(r.k); d.setData(r.d); j.setData(r.j);
  }
  apply(klines);
  return { series, paneIdx: idx, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); } };
};

const buildRsi: IndicatorBuilder<'rsi'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const lines = params.rows.map((r) => r.enabled ? lineSeries(ctx.chart, idx, r.color) : null);
  const series = lines.filter(Boolean) as ISeriesApi<SeriesType>[];
  function apply(klines: Kline[]) {
    params.rows.forEach((r, i) => {
      const ln = lines[i];
      if (ln) ln.setData(rsiFn(klines, r.period));
    });
  }
  apply(klines);
  return { series, paneIdx: idx, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); } };
};

const buildWr: IndicatorBuilder<'wr'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const lines = params.rows.map((r) => r.enabled ? lineSeries(ctx.chart, idx, r.color) : null);
  const series = lines.filter(Boolean) as ISeriesApi<SeriesType>[];
  function apply(klines: Kline[]) {
    params.rows.forEach((r, i) => {
      const ln = lines[i];
      if (ln) ln.setData(williamsR(klines, r.period));
    });
  }
  apply(klines);
  return { series, paneIdx: idx, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); } };
};

const buildStochRsi: IndicatorBuilder<'stochrsi'> = (params, ctx, klines) => {
  const idx = ctx.ensureSubPane();
  const k = lineSeries(ctx.chart, idx, params.kColor);
  const d = lineSeries(ctx.chart, idx, params.dColor);
  const series = [k, d];
  function apply(klines: Kline[]) {
    const r = stochRsiFn(klines, params.rsiLen, params.stochLen, params.smoothK, params.smoothD);
    k.setData(r.k); d.setData(r.d);
  }
  apply(klines);
  return { series, paneIdx: idx, update: apply, remove() { series.forEach((s) => ctx.chart.removeSeries(s)); ctx.releasePane(idx); } };
};

export const BUILDERS: { [I in IndicatorId]: IndicatorBuilder<I> } = {
  ma: buildMA, ema: buildEMA, boll: buildBoll, sar: buildSar,
  volume: buildVolume, macd: buildMacd, kdj: buildKdj,
  rsi: buildRsi, wr: buildWr, stochrsi: buildStochRsi,
};
