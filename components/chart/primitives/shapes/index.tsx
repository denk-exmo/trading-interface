'use client';
import type { Drawing } from '@/types/drawings';
import { formatPrice } from '@/lib/chart/format';

interface Pt { x: number; y: number; }

export const FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
export const FIB_EXT_LEVELS = [0, 0.382, 0.618, 1, 1.382, 1.618, 2.618];

const FIB_COLORS: Record<number, string> = {
  0: '#26C6DA',
  0.236: '#FFD600',
  0.382: '#FF9100',
  0.5: '#26A17B',
  0.618: '#42A5F5',
  0.786: '#AB47BC',
  1: '#26C6DA',
  1.382: '#FF7043',
  1.618: '#EF5350',
  2.618: '#E53935',
  3.618: '#B71C1C',
};

export function drawShape(d: Drawing, pts: Pt[], opts?: { selected?: boolean }) {
  const color = d.color;
  const selected = !!opts?.selected;
  const base = d.width ?? 1.5;
  const w = selected ? base + 0.75 : base;
  const thin = selected ? Math.max(base, 1.25) : Math.max(base - 0.5, 1);
  switch (d.tool) {
    case 'trend':
      return <Trend key={d.id} pts={pts} color={color} sw={w} />;
    case 'trendAngle':
      return <TrendAngle key={d.id} pts={pts} color={color} sw={w} />;
    case 'arrow':
      return <ArrowShape key={d.id} pts={pts} color={color} sw={w} />;
    case 'hline':
      return <HLine key={d.id} y={pts[0].y} color={color} sw={thin} />;
    case 'vline':
      return <VLine key={d.id} x={pts[0].x} color={color} sw={thin} />;
    case 'hray':
      return <HRay key={d.id} pts={pts} color={color} sw={w} />;
    case 'ray':
      return <Ray key={d.id} pts={pts} color={color} sw={w} />;
    case 'cross':
      return <Cross key={d.id} pt={pts[0]} color={color} sw={thin} />;
    case 'rect':
      return <Rect key={d.id} pts={pts} color={color} sw={thin} />;
    case 'channel':
      return <Channel key={d.id} pts={pts} color={color} sw={w} />;
    case 'fib':
      return <FibRetracement key={d.id} d={d} pts={pts} selected={selected} sw={thin} />;
    case 'fibExt':
      return <FibExtension key={d.id} d={d} pts={pts} selected={selected} sw={thin} />;
    case 'measure':
      return <Measure key={d.id} pts={pts} color={color} sw={thin} />;
    default:
      return null;
  }
}

const FAR = 5000;

function Trend({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  return <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={sw} />;
}

function TrendAngle({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  const angle = Math.atan2(-dy, dx) * (180 / Math.PI);
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={sw} />
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[0].x + 80} y2={pts[0].y} stroke={color} strokeOpacity={0.4} strokeDasharray="3 3" />
      <text x={pts[0].x + 12} y={pts[0].y - 6} fill={color} fontSize="10">{angle.toFixed(1)}°</text>
    </g>
  );
}

function ArrowShape({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
  const head = 10;
  const ax = pts[1].x - head * Math.cos(angle - Math.PI / 6);
  const ay = pts[1].y - head * Math.sin(angle - Math.PI / 6);
  const bx = pts[1].x - head * Math.cos(angle + Math.PI / 6);
  const by = pts[1].y - head * Math.sin(angle + Math.PI / 6);
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={sw} />
      <polygon points={`${pts[1].x},${pts[1].y} ${ax},${ay} ${bx},${by}`} fill={color} />
    </g>
  );
}

function HLine({ y, color, sw }: { y: number; color: string; sw: number }) {
  return <line x1={-FAR} y1={y} x2={FAR} y2={y} stroke={color} strokeWidth={sw} strokeDasharray="2 4" />;
}
function VLine({ x, color, sw }: { x: number; color: string; sw: number }) {
  return <line x1={x} y1={-FAR} x2={x} y2={FAR} stroke={color} strokeWidth={sw} strokeDasharray="2 4" />;
}
function HRay({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  return <line x1={pts[0].x} y1={pts[0].y} x2={FAR} y2={pts[0].y} stroke={color} strokeWidth={sw} />;
}
function Ray({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  const len = Math.hypot(dx, dy) || 1;
  const ext = FAR / len;
  return <line x1={pts[0].x} y1={pts[0].y} x2={pts[0].x + dx * ext} y2={pts[0].y + dy * ext} stroke={color} strokeWidth={sw} />;
}
function Cross({ pt, color, sw }: { pt: Pt; color: string; sw: number }) {
  return (
    <g>
      <line x1={-FAR} y1={pt.y} x2={FAR} y2={pt.y} stroke={color} strokeWidth={sw} strokeDasharray="2 4" />
      <line x1={pt.x} y1={-FAR} x2={pt.x} y2={FAR} stroke={color} strokeWidth={sw} strokeDasharray="2 4" />
    </g>
  );
}
function Rect({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const x = Math.min(pts[0].x, pts[1].x);
  const y = Math.min(pts[0].y, pts[1].y);
  const w = Math.abs(pts[1].x - pts[0].x);
  const h = Math.abs(pts[1].y - pts[0].y);
  return <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={sw} />;
}
function Channel({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const dx = pts[2].x - pts[0].x;
  const dy = pts[2].y - pts[0].y;
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={sw} />
      <line x1={pts[0].x + dx} y1={pts[0].y + dy} x2={pts[1].x + dx} y2={pts[1].y + dy} stroke={color} strokeWidth={sw} />
      <polygon
        points={`${pts[0].x},${pts[0].y} ${pts[1].x},${pts[1].y} ${pts[1].x + dx},${pts[1].y + dy} ${pts[0].x + dx},${pts[0].y + dy}`}
        fill={color} fillOpacity={0.06}
      />
    </g>
  );
}

function fibLabel(level: number, price: number) {
  return `${level}(${formatPrice(price)})`;
}

function FibRetracement({ d, pts, selected, sw }: { d: Drawing; pts: Pt[]; selected: boolean; sw: number }) {
  const x1 = Math.min(pts[0].x, pts[1].x);
  const x2 = Math.max(pts[0].x, pts[1].x);
  const yA = pts[0].y, yB = pts[1].y;
  const priceA = d.anchors[0].price;
  const priceB = d.anchors[1].price;
  const fillTop = priceA > priceB ? 0.0 : 1.0;
  void fillTop;
  void selected;
  return (
    <g>
      {/* faint band fills between adjacent levels */}
      {FIB_LEVELS.slice(0, -1).map((l, i) => {
        const next = FIB_LEVELS[i + 1];
        const y = yA + (yB - yA) * l;
        const yn = yA + (yB - yA) * next;
        const c = FIB_COLORS[l] ?? '#F0B90B';
        const top = Math.min(y, yn);
        const h = Math.abs(yn - y);
        return <rect key={`f${i}`} x={x1} y={top} width={x2 - x1} height={h} fill={c} fillOpacity={0.08} />;
      })}
      {FIB_LEVELS.map((l, i) => {
        const y = yA + (yB - yA) * l;
        const c = FIB_COLORS[l] ?? '#F0B90B';
        const price = priceA + (priceB - priceA) * l;
        const label = fibLabel(l, price);
        const labelW = Math.max(60, label.length * 5.6);
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={c} strokeWidth={sw} strokeOpacity={0.95} />
            <rect x={x1 + 2} y={y - 11} width={labelW} height={11} fill="rgba(11,14,17,0.7)" rx={2} />
            <text x={x1 + 5} y={y - 3} fill={c} fontSize="9" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">{label}</text>
          </g>
        );
      })}
    </g>
  );
}

function FibExtension({ d, pts, selected, sw }: { d: Drawing; pts: Pt[]; selected: boolean; sw: number }) {
  const range = pts[1].y - pts[0].y;
  const priceRange = d.anchors[1].price - d.anchors[0].price;
  const basePrice = d.anchors[2].price;
  const x1 = pts[2].x;
  void selected;
  return (
    <g>
      {FIB_EXT_LEVELS.slice(0, -1).map((l, i) => {
        const next = FIB_EXT_LEVELS[i + 1];
        const y = pts[2].y + range * l;
        const yn = pts[2].y + range * next;
        const c = FIB_COLORS[l] ?? '#F0B90B';
        const top = Math.min(y, yn);
        const h = Math.abs(yn - y);
        return <rect key={`f${i}`} x={x1} y={top} width={FAR - x1} height={h} fill={c} fillOpacity={0.08} />;
      })}
      {FIB_EXT_LEVELS.map((l, i) => {
        const y = pts[2].y + range * l;
        const c = FIB_COLORS[l] ?? '#F0B90B';
        const price = basePrice + priceRange * l;
        const label = fibLabel(l, price);
        const labelW = Math.max(60, label.length * 5.6);
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={FAR} y2={y} stroke={c} strokeWidth={sw} strokeOpacity={0.95} />
            <rect x={x1 + 2} y={y - 12} width={labelW} height={11} fill="rgba(11,14,17,0.7)" rx={2} />
            <text x={x1 + 5} y={y - 4} fill={c} fontSize="9" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">{label}</text>
          </g>
        );
      })}
    </g>
  );
}

function Measure({ pts, color, sw }: { pts: Pt[]; color: string; sw: number }) {
  const x = Math.min(pts[0].x, pts[1].x);
  const y = Math.min(pts[0].y, pts[1].y);
  const w = Math.abs(pts[1].x - pts[0].x);
  const h = Math.abs(pts[1].y - pts[0].y);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.08} stroke={color} strokeWidth={sw} strokeDasharray="3 3" />
      <text x={x + 4} y={y + 12} fill={color} fontSize="10">Δy {h.toFixed(0)}px</text>
    </g>
  );
}
