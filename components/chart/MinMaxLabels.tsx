'use client';
import { useEffect, useState } from 'react';
import type { IChartApi, ISeriesApi, SeriesType, Time } from 'lightweight-charts';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { formatPrice } from '@/lib/chart/format';
import type { Kline } from '@/types/market';

interface Props {
  getChart: () => IChartApi | null;
  getPriceSeries: () => ISeriesApi<SeriesType> | null;
  getKlines: () => Kline[];
}

const LEAD_LEN = 36;

export function MinMaxLabels({ getChart, getPriceSeries, getKlines }: Props) {
  const showMax = usePrefsStore((s) => s.display.maxPrice);
  const showMin = usePrefsStore((s) => s.display.minPrice);
  const [, force] = useState(0);

  useEffect(() => {
    const chart = getChart();
    if (!chart) return;
    const refresh = () => force((n) => n + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(refresh);
    chart.timeScale().subscribeSizeChange(refresh);
    // Catches WS-tick updates that move the high/low without changing the
    // visible range (the existing OrderOverlayLayer uses the same trick).
    const id = setInterval(refresh, 250);
    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(refresh);
      chart.timeScale().unsubscribeSizeChange(refresh);
      clearInterval(id);
    };
  }, [getChart]);

  const chart = getChart();
  const series = getPriceSeries();
  const klines = getKlines();
  if (!chart || !series || !klines.length) return null;
  if (!showMax && !showMin) return null;

  const range = chart.timeScale().getVisibleLogicalRange();
  if (!range) return null;
  const from = Math.max(0, Math.floor(range.from as number));
  const to = Math.min(klines.length - 1, Math.ceil(range.to as number));
  if (from > to) return null;

  let hi = -Infinity;
  let lo = Infinity;
  let hiIdx = -1;
  let loIdx = -1;
  for (let i = from; i <= to; i++) {
    const k = klines[i];
    if (k.high > hi) { hi = k.high; hiIdx = i; }
    if (k.low < lo) { lo = k.low; loIdx = i; }
  }

  const paneWidth = chart.timeScale().width();

  function coord(idx: number, price: number): { x: number; y: number } | null {
    const k = klines[idx];
    const x = chart!.timeScale().timeToCoordinate(k.time as Time);
    const y = series!.priceToCoordinate(price);
    if (x == null || y == null) return null;
    return { x: x as number, y: y as number };
  }

  const maxC = showMax && hiIdx >= 0 ? coord(hiIdx, hi) : null;
  const minC = showMin && loIdx >= 0 ? coord(loIdx, lo) : null;

  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 3 }}>
      {maxC && <Label x={maxC.x} y={maxC.y} paneWidth={paneWidth} text={formatPrice(hi)} side="above" />}
      {minC && <Label x={minC.x} y={minC.y} paneWidth={paneWidth} text={formatPrice(lo)} side="below" />}
    </svg>
  );
}

function Label({ x, y, paneWidth, text, side }: { x: number; y: number; paneWidth: number; text: string; side: 'above' | 'below' }) {
  // Leader extends away from the nearest edge so the text never falls off
  // the chart when the high/low sits at the very left or right.
  const goLeft = x > paneWidth / 2;
  const leadX1 = goLeft ? x - 2 : x + 2;
  const leadX2 = goLeft ? x - LEAD_LEN : x + LEAD_LEN;
  const textX = goLeft ? leadX2 - 3 : leadX2 + 3;
  const textAnchor = goLeft ? 'end' : 'start';
  const textY = side === 'above' ? y - 4 : y + 11;
  return (
    <g>
      <line
        x1={leadX1}
        y1={y}
        x2={leadX2}
        y2={y}
        stroke="#848E9C"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <text x={textX} y={textY} fill="#D0D5DC" fontSize="10" textAnchor={textAnchor} className="tabular">
        {text}
      </text>
    </g>
  );
}
