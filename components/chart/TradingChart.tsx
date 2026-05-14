'use client';
import { useEffect, useRef, useState } from 'react';
import {
  createChart, CandlestickSeries, BarSeries, LineSeries, AreaSeries, HistogramSeries,
  CrosshairMode, type IChartApi, type ISeriesApi, type SeriesType, type Time,
} from 'lightweight-charts';
import { fetchKlines } from '@/lib/api/binance';
import { getWs } from '@/lib/api/binanceWs';
import { generateMockKlines, USE_MOCK } from '@/lib/api/mock';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useIndicatorsStore } from '@/store/indicatorsStore';
import { useDrawingsStore } from '@/store/drawingsStore';
import { BUILDERS, RIBBON_ORDER } from '@/components/indicators/registry';
import { attachPinchZoom } from '@/lib/gestures/pinch';
import { attachLongPress } from '@/lib/gestures/longPress';
import type { Kline, Interval } from '@/types/market';
import type { IndicatorId, IndicatorState } from '@/types/indicators';
import { OHLCVReadout } from './OHLCVReadout';
import { CountdownLabel } from './CountdownLabel';
import { DrawingLayer } from './primitives/DrawingLayer';
import { DrawingPalette } from './primitives/DrawingPalette';
import { DrawingSelectionBar } from './primitives/DrawingSelectionBar';
import { OrderOverlayLayer } from './OrderOverlayLayer';
import { MinMaxLabels } from './MinMaxLabels';
import { cn } from '@/components/ui/cn';

interface TradingChartProps {
  symbol: string;
  interval: Interval;
  onCrosshair?: (k: Kline | null) => void;
}

export function TradingChart({ symbol, interval, onCrosshair }: TradingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const priceSeriesRef = useRef<ISeriesApi<SeriesType> | null>(null);
  // Invisible OHLC mirror used in 'middle' scale mode so the opposite axis
  // auto-fits to the same price range as the visible series.
  const ghostMirrorRef = useRef<ISeriesApi<'Bar'> | null>(null);
  const klinesRef = useRef<Kline[]>([]);
  const wsUnsubRef = useRef<(() => void) | null>(null);
  const indicatorsRef = useRef<Partial<Record<IndicatorId, ReturnType<(typeof BUILDERS)[IndicatorId]>>>>({});
  const usedPanesRef = useRef<Set<number>>(new Set());
  // The chart-init effect runs once; the time formatter reads through this
  // ref so it stays correct when the user switches interval.
  const intervalRef = useRef<Interval>(interval);
  intervalRef.current = interval;

  const chartType = usePrefsStore((s) => s.chartType);
  const bullColor = usePrefsStore((s) => s.bullColor);
  const bearColor = usePrefsStore((s) => s.bearColor);
  const scalePosition = usePrefsStore((s) => s.scalePosition);
  const scaleLog = usePrefsStore((s) => s.scaleLog);
  const showGrid = usePrefsStore((s) => s.display.grid);
  const showLast = usePrefsStore((s) => s.display.lastTradedPrice);

  const indicatorStates = useIndicatorsStore((s) => s.active);

  const [hover, setHover] = useState<Kline | null>(null);
  const [readoutSide, setReadoutSide] = useState<'left' | 'right'>('left');
  const [persistentCrosshair, setPersistentCrosshair] = useState(false);

  // mount chart
  useEffect(() => {
    if (!containerRef.current) return;
    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: '#0B0E11' as any },
        textColor: '#848E9C',
        fontFamily: 'Inter, system-ui',
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: showGrid ? '#1E2329' : 'rgba(0,0,0,0)' },
        horzLines: { color: showGrid ? '#1E2329' : 'rgba(0,0,0,0)' },
      },
      rightPriceScale: {
        visible: scalePosition !== 'left',
        borderVisible: false,
        scaleMargins: { top: 0.05, bottom: 0.1 },
        mode: scaleLog ? 1 : 0,
      },
      leftPriceScale: {
        visible: scalePosition === 'left' || scalePosition === 'middle',
        borderVisible: false,
        scaleMargins: { top: 0.05, bottom: 0.1 },
        mode: scaleLog ? 1 : 0,
      },
      timeScale: {
        rightOffset: 6,
        barSpacing: 8,
        borderVisible: false,
        timeVisible: true,
        secondsVisible: interval === '1s',
      },
      localization: {
        // Crosshair time pill: YYYY/MM/DD HH:MM (or YYYY/MM/DD for day-up).
        timeFormatter: (t: number) => formatCrosshairTime(t, intervalRef.current),
      },
      crosshair: { mode: CrosshairMode.Normal, vertLine: { width: 1 as any }, horzLine: { width: 1 as any } },
      handleScale: { mouseWheel: false, pinch: true, axisPressedMouseMove: true },
      handleScroll: { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: true, vertTouchDrag: false },
    });
    chartRef.current = chart;

    const price = makePriceSeries(chart);
    priceSeriesRef.current = price;

    chart.subscribeCrosshairMove((param) => {
      const t = param.time as number | undefined;
      if (!t) { onCrosshair?.(null); setHover(null); return; }
      const k = klinesRef.current.find((x) => x.time === t) ?? null;
      onCrosshair?.(k);
      setHover(k);
      // Move the readout panel to the side opposite the crosshair so it
      // never covers the bars the user is inspecting.
      const x = param.point?.x;
      if (x != null) {
        const w = chart.timeScale().width();
        setReadoutSide(x > w / 2 ? 'left' : 'right');
      }
    });

    const ro = new ResizeObserver(() => {
      const el = containerRef.current!;
      chart.applyOptions({ width: el.clientWidth, height: el.clientHeight });
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      Object.values(indicatorsRef.current).forEach((i) => i?.remove());
      indicatorsRef.current = {};
      usedPanesRef.current.clear();
      chart.remove();
      chartRef.current = null;
      priceSeriesRef.current = null;
      ghostMirrorRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // helper: build the price series in the right type
  function makePriceSeries(chart: IChartApi): ISeriesApi<SeriesType> {
    // 'left' anchors the series to the left axis; 'middle' and 'right' keep it on the right.
    const priceScaleId = scalePosition === 'left' ? 'left' : 'right';
    const baseOpts = { lastValueVisible: showLast, priceLineVisible: showLast, priceScaleId };
    if (chartType === 'bar') {
      return chart.addSeries(BarSeries, { upColor: bullColor, downColor: bearColor, openVisible: true, ...baseOpts });
    }
    if (chartType === 'line') {
      return chart.addSeries(LineSeries, { color: bullColor, lineWidth: 2 as any, ...baseOpts });
    }
    if (chartType === 'area') {
      return chart.addSeries(AreaSeries, {
        topColor: 'rgba(38,161,123,0.45)',
        bottomColor: 'rgba(38,161,123,0)',
        lineColor: bullColor,
        lineWidth: 2 as any,
        ...baseOpts,
      });
    }
    return chart.addSeries(CandlestickSeries, {
      upColor: bullColor,
      downColor: bearColor,
      borderVisible: false,
      wickUpColor: bullColor,
      wickDownColor: bearColor,
      ...baseOpts,
    });
  }

  // Chart-type / color swap: needs a fresh series. Scale-side changes do NOT
  // recreate the series — see the dedicated effect below.
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    if (priceSeriesRef.current) {
      chart.removeSeries(priceSeriesRef.current);
      priceSeriesRef.current = null;
    }
    const ps = makePriceSeries(chart);
    priceSeriesRef.current = ps;
    if (klinesRef.current.length) feedPriceSeries(ps);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chartType, bullColor, bearColor]);

  // Scale-side swap: rebinds the existing series to the left/right scale via
  // applyOptions (canonical v5 API — no re-feed needed). The ghost mirror is
  // only needed for 'middle' so the opposite axis also shows tick labels.
  useEffect(() => {
    const chart = chartRef.current;
    const ps = priceSeriesRef.current;
    if (!chart || !ps) return;
    ps.applyOptions({ priceScaleId: scalePosition === 'left' ? 'left' : 'right' } as any);
    if (scalePosition === 'middle') {
      if (!ghostMirrorRef.current) {
        // Transparent OHLC bars: the left price scale auto-fits to the full
        // high/low range, matching what the visible candle/bar series shows
        // on the right.
        ghostMirrorRef.current = chart.addSeries(BarSeries, {
          priceScaleId: 'left',
          upColor: 'rgba(0,0,0,0)',
          downColor: 'rgba(0,0,0,0)',
          openVisible: false,
          lastValueVisible: false,
          priceLineVisible: false,
        });
        if (klinesRef.current.length) {
          ghostMirrorRef.current.setData(
            klinesRef.current.map((x) => ({
              time: x.time as Time, open: x.open, high: x.high, low: x.low, close: x.close,
            })) as any,
          );
        }
      }
    } else if (ghostMirrorRef.current) {
      chart.removeSeries(ghostMirrorRef.current);
      ghostMirrorRef.current = null;
    }
  }, [scalePosition]);

  // Toggle the dashed last-price line + axis tag without rebuilding the series.
  useEffect(() => {
    const s = priceSeriesRef.current;
    if (!s) return;
    s.applyOptions({ lastValueVisible: showLast, priceLineVisible: showLast } as any);
  }, [showLast]);

  // reactive prefs (scale, grid, log)
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    chart.applyOptions({
      grid: {
        vertLines: { color: showGrid ? '#1E2329' : 'rgba(0,0,0,0)' },
        horzLines: { color: showGrid ? '#1E2329' : 'rgba(0,0,0,0)' },
      },
      rightPriceScale: {
        visible: scalePosition !== 'left',
        mode: scaleLog ? 1 : 0,
      },
      leftPriceScale: {
        visible: scalePosition === 'left' || scalePosition === 'middle',
        mode: scaleLog ? 1 : 0,
      },
    });
  }, [showGrid, scalePosition, scaleLog]);

  function feedPriceSeries(s: ISeriesApi<SeriesType>) {
    const k = klinesRef.current;
    if (chartType === 'bar' || chartType === 'candle') {
      s.setData(k.map((x) => ({ time: x.time as Time, open: x.open, high: x.high, low: x.low, close: x.close })) as any);
    } else if (chartType === 'line' || chartType === 'area') {
      s.setData(k.map((x) => ({ time: x.time as Time, value: x.close })) as any);
    }
    const ghost = ghostMirrorRef.current;
    if (ghost) {
      ghost.setData(
        k.map((x) => ({
          time: x.time as Time, open: x.open, high: x.high, low: x.low, close: x.close,
        })) as any,
      );
    }
  }

  // load klines + WS subscribe
  useEffect(() => {
    let cancelled = false;
    async function load() {
      let data: Kline[] = [];
      try {
        if (USE_MOCK) data = generateMockKlines(symbol, interval, 500);
        else data = await fetchKlines(symbol, interval, 500);
      } catch {
        data = generateMockKlines(symbol, interval, 500);
      }
      if (cancelled) return;
      klinesRef.current = data;
      const s = priceSeriesRef.current;
      if (s) feedPriceSeries(s);
      rebuildIndicators();
    }
    load();

    if (wsUnsubRef.current) { wsUnsubRef.current(); wsUnsubRef.current = null; }
    if (!USE_MOCK) {
      wsUnsubRef.current = getWs().subscribeKline(symbol, interval, (k) => {
        const arr = klinesRef.current;
        const last = arr[arr.length - 1];
        if (last && last.time === k.time) arr[arr.length - 1] = k;
        else arr.push(k);
        const s = priceSeriesRef.current;
        if (s) {
          if (chartType === 'bar' || chartType === 'candle') {
            s.update({ time: k.time as Time, open: k.open, high: k.high, low: k.low, close: k.close } as any);
          } else {
            s.update({ time: k.time as Time, value: k.close } as any);
          }
        }
        const ghost = ghostMirrorRef.current;
        if (ghost) {
          ghost.update({
            time: k.time as Time, open: k.open, high: k.high, low: k.low, close: k.close,
          } as any);
        }
        // refresh last bar in indicators
        Object.values(indicatorsRef.current).forEach((inst) => inst?.update(arr));
      });
    }

    return () => {
      cancelled = true;
      if (wsUnsubRef.current) { wsUnsubRef.current(); wsUnsubRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol, interval]);

  // rebuild indicators on state change
  function rebuildIndicators() {
    const chart = chartRef.current;
    const price = priceSeriesRef.current;
    if (!chart || !price) return;

    const ctx = {
      chart,
      pricePaneIdx: 0,
      ensureSubPane: () => {
        // index of next pane = 1 + count of existing sub-panes (price + volumeAuto if any)
        let idx = 1;
        while (usedPanesRef.current.has(idx)) idx++;
        usedPanesRef.current.add(idx);
        return idx;
      },
      releasePane: (idx: number) => {
        usedPanesRef.current.delete(idx);
      },
    };

    const klines = klinesRef.current;
    const states = indicatorStates;
    const ids = RIBBON_ORDER;

    for (const id of ids) {
      const state = states[id] as IndicatorState;
      const existing = indicatorsRef.current[id];
      if (state.enabled && !existing) {
        const builder = BUILDERS[id] as any;
        indicatorsRef.current[id] = builder(state.params, ctx, klines) as any;
      } else if (!state.enabled && existing) {
        existing.remove();
        delete indicatorsRef.current[id];
      } else if (state.enabled && existing) {
        existing.update(klines);
      }
    }

    // Keep the price pane dominant; sub-panes stay slim relative to it.
    const panes = chart.panes();
    panes.forEach((p, i) => p.setStretchFactor(i === 0 ? 3 : 1));
  }

  useEffect(() => { rebuildIndicators(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [indicatorStates]);

  // gestures
  useEffect(() => {
    if (!containerRef.current) return;
    const offPinch = attachPinchZoom(containerRef.current, () => chartRef.current);
    const offPress = attachLongPress(containerRef.current, {
      ms: 350,
      onFire: () => setPersistentCrosshair(true),
      onEnd: () => setTimeout(() => setPersistentCrosshair(false), 1500),
    });
    return () => { offPinch(); offPress(); };
  }, []);

  return (
    <div className="relative h-full w-full no-touch">
      <div ref={containerRef} className="absolute inset-0" />
      <CountdownLabel klines={klinesRef.current} interval={interval} />
      <div
        className={cn(
          'pointer-events-none absolute top-4 z-10 max-w-[60%]',
          // When on the right, clear the price scale (~64 px) plus a small gap.
          readoutSide === 'left' ? 'left-2' : 'right-[72px]',
        )}
      >
        <OHLCVReadout kline={hover} symbol={symbol} interval={interval} />
      </div>
      <DrawingLayer
        symbol={symbol}
        getChart={() => chartRef.current}
        getPriceSeries={() => priceSeriesRef.current}
        getKlines={() => klinesRef.current}
      />
      <DrawingPalette />
      <DrawingSelectionBar />
      <OrderOverlayLayer
        symbol={symbol}
        getChart={() => chartRef.current}
        getPriceSeries={() => priceSeriesRef.current}
      />
      <MinMaxLabels
        getChart={() => chartRef.current}
        getPriceSeries={() => priceSeriesRef.current}
        getKlines={() => klinesRef.current}
      />
    </div>
  );
}

function formatCrosshairTime(t: number, interval: Interval): string {
  const d = new Date(t * 1000);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  if (interval === '1d' || interval === '1w' || interval === '1M') return `${yyyy}/${mm}/${dd}`;
  if (interval === '1s') return `${yyyy}/${mm}/${dd} ${hh}:${mi}:${ss}`;
  return `${yyyy}/${mm}/${dd} ${hh}:${mi}`;
}
