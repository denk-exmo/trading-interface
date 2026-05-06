'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const HIT_WIDTH = 18;
const HANDLE_R = 7;
const FAR = 5000;
const FIB_EXT_LEVELS = [0, 0.382, 0.618, 1, 1.382, 1.618, 2.618];

type DragState =
  | { kind: 'idle' }
  | { kind: 'handle'; drawingId: string; handleIdx: number; startScreen: Coords; moved: boolean }
  | {
      kind: 'body';
      drawingId: string;
      startAnchors: Anchor[];
      startTime: number;
      startPrice: number;
      startScreen: Coords;
      moved: boolean;
    };

export function DrawingLayer({ symbol, getChart, getPriceSeries, getKlines }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const activeTool = useDrawingsStore((s) => s.activeTool);
  const pendingAnchors = useDrawingsStore((s) => s.pendingAnchors);
  const drawings = useDrawingsStore((s) => s.drawings[symbol] ?? []);
  const hidden = useDrawingsStore((s) => s.hidden);
  const lock = useDrawingsStore((s) => s.lock);
  const magnet = useDrawingsStore((s) => s.magnet);
  const continuous = useDrawingsStore((s) => s.continuous);
  const selectedId = useDrawingsStore((s) => s.selectedId);
  const pushAnchor = useDrawingsStore((s) => s.pushAnchor);
  const addDrawing = useDrawingsStore((s) => s.addDrawing);
  const removeDrawing = useDrawingsStore((s) => s.removeDrawing);
  const setTool = useDrawingsStore((s) => s.setTool);
  const setSelected = useDrawingsStore((s) => s.setSelected);
  const updateAnchors = useDrawingsStore((s) => s.updateAnchors);

  const dragRef = useRef<DragState>({ kind: 'idle' });
  const [, force] = useState(0);

  const isCreating = activeTool !== 'cursor' && activeTool !== 'eraser';
  const wrapperCapturing = activeTool !== 'cursor';

  // Re-render on chart pan/zoom/resize so SVG stays sync'd
  useEffect(() => {
    const chart = getChart();
    if (!chart) return;
    const onChange = () => force((n) => n + 1);
    chart.timeScale().subscribeVisibleLogicalRangeChange(onChange);
    chart.timeScale().subscribeSizeChange(onChange);
    const id = setInterval(onChange, 250);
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

  function onCreateTap(c: Coords) {
    if (lock) return;
    const tool = activeTool;
    if (tool === 'cursor' || tool === 'eraser') return;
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

  function onWrapperPointerDown(e: React.PointerEvent) {
    // Background tap (drawings/handles get their own onPointerDown which stops propagation)
    if (isCreating) {
      onCreateTap({ x: e.clientX, y: e.clientY });
    }
  }

  function onDrawingPointerDown(e: React.PointerEvent, d: Drawing) {
    if (lock) return;
    if (activeTool === 'eraser') {
      e.stopPropagation();
      removeDrawing(symbol, d.id);
      return;
    }
    if (activeTool !== 'cursor') return; // let SVG handler create anchor
    e.stopPropagation();
    e.preventDefault();
    setSelected(d.id);
    if (d.locked) return; // selectable but not draggable
    const startAnchor = toAnchor({ x: e.clientX, y: e.clientY });
    if (!startAnchor) return;
    dragRef.current = {
      kind: 'body',
      drawingId: d.id,
      startAnchors: d.anchors.map((a) => ({ ...a })),
      startTime: startAnchor.time,
      startPrice: startAnchor.price,
      startScreen: { x: e.clientX, y: e.clientY },
      moved: false,
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }

  function onHandlePointerDown(e: React.PointerEvent, d: Drawing, idx: number) {
    if (lock) return;
    e.stopPropagation();
    e.preventDefault();
    setSelected(d.id);
    dragRef.current = {
      kind: 'handle',
      drawingId: d.id,
      handleIdx: idx,
      startScreen: { x: e.clientX, y: e.clientY },
      moved: false,
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    const ds = dragRef.current;
    if (ds.kind === 'idle') return;
    const dxPx = e.clientX - ds.startScreen.x;
    const dyPx = e.clientY - ds.startScreen.y;
    if (!ds.moved && Math.hypot(dxPx, dyPx) < 4) return;
    ds.moved = true;
    const a = toAnchor({ x: e.clientX, y: e.clientY });
    if (!a) return;
    const target = drawings.find((d) => d.id === ds.drawingId);
    if (!target) return;
    if (ds.kind === 'handle') {
      const next = target.anchors.map((p, i) => (i === ds.handleIdx ? a : p));
      updateAnchors(symbol, ds.drawingId, next);
    } else if (ds.kind === 'body') {
      const dt = a.time - ds.startTime;
      const dp = a.price - ds.startPrice;
      const next = ds.startAnchors.map((p) => ({ time: p.time + dt, price: p.price + dp }));
      updateAnchors(symbol, ds.drawingId, next);
    }
  }

  function onPointerUp() {
    dragRef.current = { kind: 'idle' };
  }

  const selectedDrawing = useMemo(() => drawings.find((d) => d.id === selectedId) ?? null, [drawings, selectedId]);
  const selectedPts = useMemo(() => {
    if (!selectedDrawing) return null;
    const pts = selectedDrawing.anchors.map(toScreen).filter(Boolean) as Coords[];
    return pts.length === selectedDrawing.anchors.length ? pts : null;
  }, [selectedDrawing, toScreen]);

  return (
    <div
      ref={wrapRef}
      onPointerDown={wrapperCapturing ? onWrapperPointerDown : undefined}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute inset-0"
      style={{ pointerEvents: wrapperCapturing ? 'auto' : 'none', zIndex: 5, touchAction: 'none' }}
    >
      {!hidden && (
        <svg className="absolute inset-0 h-full w-full" style={{ overflow: 'visible' }}>
          {drawings.map((d) => {
            const pts = d.anchors.map(toScreen).filter(Boolean) as Coords[];
            if (pts.length < d.anchors.length) return null;
            const interactive = activeTool === 'cursor' || activeTool === 'eraser';
            return (
              <g key={d.id}>
                {/* visible shape */}
                {drawShape(d, pts, { selected: d.id === selectedId })}
                {/* invisible hit area for select/drag */}
                <g
                  style={{
                    pointerEvents: interactive ? 'auto' : 'none',
                    cursor: activeTool === 'eraser' ? 'crosshair' : 'pointer',
                  }}
                  onPointerDown={(e) => onDrawingPointerDown(e, d)}
                >
                  <HitArea tool={d.tool} pts={pts} />
                </g>
              </g>
            );
          })}

          {/* handles for selected drawing */}
          {selectedDrawing && selectedPts && activeTool === 'cursor' && !lock && !selectedDrawing.locked && (
            <g>
              {selectedPts.map((pt, idx) => (
                <g key={idx} style={{ pointerEvents: 'auto', cursor: 'grab' }}
                  onPointerDown={(e) => onHandlePointerDown(e, selectedDrawing, idx)}>
                  <circle cx={pt.x} cy={pt.y} r={HANDLE_R + 8} fill="rgba(0,0,0,0)" pointerEvents="all" />
                  <circle cx={pt.x} cy={pt.y} r={HANDLE_R} fill="#FFFFFF" stroke="#0B0E11" strokeWidth={2} />
                </g>
              ))}
            </g>
          )}

          {/* pending anchors during creation */}
          {pendingAnchors.length > 0 && pendingAnchors.map((a, i) => {
            const c = toScreen(a);
            if (!c) return null;
            return <circle key={i} cx={c.x} cy={c.y} r={4} fill="#F7A600" pointerEvents="none" />;
          })}
        </svg>
      )}
    </div>
  );
}

function HitArea({ tool, pts }: { tool: DrawingTool; pts: Coords[] }) {
  const stroke = 'rgba(0,0,0,0)';
  const fill = 'rgba(0,0,0,0)';
  switch (tool) {
    case 'trend':
    case 'trendAngle':
    case 'arrow':
    case 'measure':
      if (tool === 'measure') {
        const x = Math.min(pts[0].x, pts[1].x);
        const y = Math.min(pts[0].y, pts[1].y);
        const w = Math.abs(pts[1].x - pts[0].x);
        const h = Math.abs(pts[1].y - pts[0].y);
        return <rect x={x} y={y} width={w} height={h} fill={fill} pointerEvents="all" />;
      }
      return (
        <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y}
          stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" strokeLinecap="round" />
      );
    case 'hline':
      return <line x1={-FAR} y1={pts[0].y} x2={FAR} y2={pts[0].y}
        stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />;
    case 'vline':
      return <line x1={pts[0].x} y1={-FAR} x2={pts[0].x} y2={FAR}
        stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />;
    case 'hray':
      return <line x1={pts[0].x} y1={pts[0].y} x2={FAR} y2={pts[0].y}
        stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />;
    case 'ray': {
      const dx = pts[1].x - pts[0].x;
      const dy = pts[1].y - pts[0].y;
      const len = Math.hypot(dx, dy) || 1;
      const ext = FAR / len;
      return <line x1={pts[0].x} y1={pts[0].y} x2={pts[0].x + dx * ext} y2={pts[0].y + dy * ext}
        stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />;
    }
    case 'cross':
      return (
        <g>
          <line x1={-FAR} y1={pts[0].y} x2={FAR} y2={pts[0].y}
            stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />
          <line x1={pts[0].x} y1={-FAR} x2={pts[0].x} y2={FAR}
            stroke={stroke} strokeWidth={HIT_WIDTH} pointerEvents="stroke" />
        </g>
      );
    case 'rect': {
      const x = Math.min(pts[0].x, pts[1].x);
      const y = Math.min(pts[0].y, pts[1].y);
      const w = Math.abs(pts[1].x - pts[0].x);
      const h = Math.abs(pts[1].y - pts[0].y);
      return <rect x={x} y={y} width={w} height={h} fill={fill} pointerEvents="all" />;
    }
    case 'channel': {
      const dx = pts[2].x - pts[0].x;
      const dy = pts[2].y - pts[0].y;
      return (
        <polygon
          points={`${pts[0].x},${pts[0].y} ${pts[1].x},${pts[1].y} ${pts[1].x + dx},${pts[1].y + dy} ${pts[0].x + dx},${pts[0].y + dy}`}
          fill={fill} pointerEvents="all"
        />
      );
    }
    case 'fib': {
      const x1 = Math.min(pts[0].x, pts[1].x);
      const x2 = Math.max(pts[0].x, pts[1].x);
      const yA = pts[0].y, yB = pts[1].y;
      const top = Math.min(yA, yB);
      const bot = Math.max(yA, yB);
      return <rect x={x1} y={top - 6} width={x2 - x1} height={(bot - top) + 12} fill={fill} pointerEvents="all" />;
    }
    case 'fibExt': {
      const range = pts[1].y - pts[0].y;
      const ys = FIB_EXT_LEVELS.map((l) => pts[2].y + range * l);
      const top = Math.min(...ys) - 6;
      const bot = Math.max(...ys) + 6;
      return <rect x={pts[2].x} y={top} width={FAR} height={bot - top} fill={fill} pointerEvents="all" />;
    }
    default:
      return null;
  }
}

