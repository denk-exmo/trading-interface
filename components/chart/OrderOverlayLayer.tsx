'use client';
import { useEffect, useState } from 'react';
import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
import { usePaperTradingStore } from '@/store/paperTradingStore';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { formatPrice } from '@/lib/chart/format';

interface Props {
  symbol: string;
  getChart: () => IChartApi | null;
  getPriceSeries: () => ISeriesApi<SeriesType> | null;
}

export function OrderOverlayLayer({ symbol, getChart, getPriceSeries }: Props) {
  const orders = usePaperTradingStore((s) => s.orders);
  const trades = usePaperTradingStore((s) => s.trades);
  const modify = usePaperTradingStore((s) => s.modifyOrderPrice);
  const display = usePrefsStore((s) => s.orderDisplay);
  const [, force] = useState(0);
  const [drag, setDrag] = useState<{ id: string; y: number } | null>(null);

  useEffect(() => {
    const chart = getChart();
    if (!chart) return;
    const refresh = () => force((n) => n + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(refresh);
    chart.timeScale().subscribeSizeChange(refresh);
    const id = setInterval(refresh, 250);
    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(refresh);
      chart.timeScale().unsubscribeSizeChange(refresh);
      clearInterval(id);
    };
  }, [getChart]);

  const series = getPriceSeries();
  if (!series) return null;

  const openSym = orders.filter((o) => o.symbol === symbol && o.status === 'open');
  const tradeSym = trades.filter((t) => t.symbol === symbol).slice(0, 30);

  function priceY(p: number) {
    return series!.priceToCoordinate(p) as number | null;
  }

  function onLineMouseDown(id: string, e: React.PointerEvent) {
    if (!display.dragToModify) return;
    e.preventDefault();
    setDrag({ id, y: e.clientY });
  }
  function onMove(e: React.PointerEvent) {
    if (!drag || !series) return;
    const wrap = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const ny = e.clientY - wrap.top;
    const np = series.coordinateToPrice(ny);
    if (np != null) modify(drag.id, np as number);
  }
  function onUp() { setDrag(null); }

  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{ zIndex: 4 }}
      onPointerMove={onMove}
      onPointerUp={onUp}
    >
      <svg className="h-full w-full">
        {display.currentOrders && openSym.map((o) => {
          const y = priceY(o.price);
          if (y == null) return null;
          const color = o.side === 'buy' ? '#26A17B' : '#F6465D';
          return (
            <g
              key={o.id}
              style={{ pointerEvents: 'auto', cursor: display.dragToModify ? 'ns-resize' : 'default' }}
              onPointerDown={(e) => onLineMouseDown(o.id, e)}
            >
              <line x1={0} y1={y} x2={5000} y2={y} stroke={color} strokeWidth={1} strokeDasharray="6 3" />
              <rect x={4} y={y - 9} width={120} height={18} fill={color} fillOpacity={0.85} rx={3} />
              <text x={9} y={y + 4} fill="white" fontSize="10">
                {o.kind} {o.side} {o.qty} @ {formatPrice(o.price)}
              </text>
            </g>
          );
        })}
        {display.tradeHistory && tradeSym.map((t) => {
          const y = priceY(t.price);
          if (y == null) return null;
          const color = t.side === 'buy' ? '#26A17B' : '#F6465D';
          return <circle key={t.id} cx={5000 - 20} cy={y} r={3} fill={color} />;
        })}
      </svg>
    </div>
  );
}
