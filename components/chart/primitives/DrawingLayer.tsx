'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { IChartApi, ISeriesApi, SeriesType } from 'lightweight-charts';
import { useDrawingsStore, SHAPE_REQUIRED_ANCHORS } from '@/store/drawingsStore';
import type { Anchor, Drawing, DrawingTool } from '@/types/drawings';
import type { Kline } from '@/types/market';
import { drawShape } from './shapes';

interface Props {
  symbol: string;
  getChart: () => IChartApi | null;
  getPriceSeries: () => ISeriesApi<SeriesType> | null;
  getKlines: () => Kline[];
}

interface Coords { x: number; y: number; }

export function DrawingLayer({ symbol, getChart, getPriceSeries, getKlines }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeTool = useDrawingsStore((s) => s.activeTool);
  const pendingAnchors = useDrawingsStore((s) => s.pendingAnchors);
  const drawings = useDrawingsStore((s) => s.drawings[symbol] ?? []);
  const hidden = useDrawingsStore((s) => s.hidden);
  const lock = useDrawingsStore((s) => s.lock);
  const magnet = useDrawingsStore((s) => s.magnet);
  const continuous = useDrawingsStore((s) => s.continuous);
  const pushAnchor = useDrawingsStore((s) => s.pushAnchor);
  const addDrawing = useDrawingsStore((s) => s.addDrawing);
  const removeDrawing = useDrawingsStore((s) => s.removeDrawing);
  const setTool = useDrawingsStore((s) => s.setTool);

  const [, force] = useState(0);
  const interactive = activeTool !== 'cursor';

  // Re-render on chart pan/zoom/resize so SVG stays sync'd
  useEffect(() => {
    const chart = getChart();
    if (!chart) return;
    const onChange = () => force((n) => n + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(onChange);
    chart.timeScale().subscribeSizeChange(onChange);
    const id = setInterval(onChange, 250); // belt-and-suspenders for crosshair
    return () => {
      chart.timeScale().unsubscribeVisibleLogicalRangeChange(onChange);
      chart.timeScale().unsubscribeSizeChange(onChange);
      clearInterval(id);
    };
  }, [getChart]);

  const toAnchor = useCallback((c: Coords): Anchor | null => {
    const chart = getChart();
    const series = getPriceSeries();
    const wrap = wrapRef.current;
    if (!chart || !series || !wrap) return null;
    const rect = wrap.getBoundingClientRect();
    const x = c.x - rect.left;
    const y = c.y - rect.top;
    const time = chart.timeScale().coordinateToTime(x);
    const price = series.coordinateToPrice(y);
    if (time == null || price == null) return null;
    let p = price as number;
    if (magnet) {
      const klines = getKlines();
      const k = klines.find((kk) => kk.time === time);
      if (k) {
        const candidates = [k.open, k.high, k.low, k.close];
        let best = candidates[0];
        for (const v of candidates) if (Math.abs(v - p) < Math.abs(best - p)) best = v;
        p = best;
      }
    }
    return { time: time as number, price: p };
  }, [getChart, getPriceSeries, getKlines, magnet]);

  const toScreen = useCallback((a: Anchor): Coords | null => {
    const chart = getChart();
    const series = getPriceSeries();
    if (!chart || !series) return null;
    const x = chart.timeScale().timeToCoordinate(a.time as any);
    const y = series.priceToCoordinate(a.price);
    if (x == null || y == null) return null;
    return { x: x as number, y: y as number };
  }, [getChart, getPriceSeries]);

  function commit(tool: DrawingTool, anchors: Anchor[]) {
    const id = `d${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
    const draw: Drawing = {
      id, tool, anchors, color: '#F0B90B', createdAt: Date.now(),
    };
    addDrawing(symbol, draw);
    if (!continuous) setTool('cursor');
  }

  function onTap(c: Coords) {
    if (lock) return;
    const tool = activeTool;
    if (tool === 'cursor') return;
    if (tool === 'eraser') {
      const wrap = wrapRef.current!;
      const rect = wrap.getBoundingClientRect();
      const px = c.x - rect.left;
      const py = c.y - rect.top;
      // pick the nearest endpoint
      let best: { id: string; d: number } | null = null;
      for (const d of drawings) {
        for (const a of d.anchors) {
          const sc = toScreen(a);
          if (!sc) continue;
          const dist = Math.hypot(sc.x - px, sc.y - py);
          if (!best || dist < best.d) best = { id: d.id, d: dist };
        }
      }
      if (best && best.d < 24) removeDrawing(symbol, best.id);
      return;
    }
    const a = toAnchor(c);
    if (!a) return;
    const required = SHAPE_REQUIRED_ANCHORS[tool];
    const next = [...pendingAnchors, a];
    if (required && next.length >= required) {
      commit(tool, next);
    } else {
      pushAnchor(a);
    }
  }

  function onClick(e: React.MouseEvent) { onTap({ x: e.clientX, y: e.clientY }); }
  function onTouch(e: React.TouchEvent) {
    const t = e.changedTouches[0];
    if (!t) return;
    onTap({ x: t.clientX, y: t.clientY });
  }

  // Render shapes
  return (
    <div
      ref={wrapRef}
      onClick={interactive ? onClick : undefined}
      onTouchEnd={interactive ? onTouch : undefined}
      className="absolute inset-0"
      style={{ pointerEvents: interactive ? 'auto' : 'none', zIndex: 5 }}
    >
      {!hidden && (
        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          {drawings.map((d) => {
            const pts = d.anchors.map(toScreen).filter(Boolean) as Coords[];
            if (pts.length < d.anchors.length) return null;
            return drawShape(d, pts);
          })}
          {pendingAnchors.length > 0 && pendingAnchors.map((a, i) => {
            const c = toScreen(a);
            if (!c) return null;
            return <circle key={i} cx={c.x} cy={c.y} r={4} fill="#F7A600" />;
          })}
        </svg>
      )}
    </div>
  );
}
