'use client';
import type { Drawing } from '@/types/drawings';

interface Pt { x: number; y: number; }

export function drawShape(d: Drawing, pts: Pt[]) {
  const color = d.color;
  switch (d.tool) {
    case 'trend':
      return <Trend key={d.id} pts={pts} color={color} />;
    case 'trendAngle':
      return <TrendAngle key={d.id} pts={pts} color={color} />;
    case 'arrow':
      return <ArrowShape key={d.id} pts={pts} color={color} />;
    case 'hline':
      return <HLine key={d.id} y={pts[0].y} color={color} />;
    case 'vline':
      return <VLine key={d.id} x={pts[0].x} color={color} />;
    case 'hray':
      return <HRay key={d.id} pts={pts} color={color} />;
    case 'ray':
      return <Ray key={d.id} pts={pts} color={color} />;
    case 'cross':
      return <Cross key={d.id} pt={pts[0]} color={color} />;
    case 'rect':
      return <Rect key={d.id} pts={pts} color={color} />;
    case 'channel':
      return <Channel key={d.id} pts={pts} color={color} />;
    case 'fib':
      return <FibRetracement key={d.id} pts={pts} color={color} />;
    case 'fibExt':
      return <FibExtension key={d.id} pts={pts} color={color} />;
    case 'measure':
      return <Measure key={d.id} pts={pts} color={color} />;
    default:
      return null;
  }
}

const FAR = 5000;

function Trend({ pts, color }: { pts: Pt[]; color: string }) {
  return <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={1.5} />;
}

function TrendAngle({ pts, color }: { pts: Pt[]; color: string }) {
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  const angle = Math.atan2(-dy, dx) * (180 / Math.PI);
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={1.5} />
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[0].x + 80} y2={pts[0].y} stroke={color} strokeOpacity={0.4} strokeDasharray="3 3" />
      <text x={pts[0].x + 12} y={pts[0].y - 6} fill={color} fontSize="10">{angle.toFixed(1)}°</text>
    </g>
  );
}

function ArrowShape({ pts, color }: { pts: Pt[]; color: string }) {
  const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
  const head = 10;
  const ax = pts[1].x - head * Math.cos(angle - Math.PI / 6);
  const ay = pts[1].y - head * Math.sin(angle - Math.PI / 6);
  const bx = pts[1].x - head * Math.cos(angle + Math.PI / 6);
  const by = pts[1].y - head * Math.sin(angle + Math.PI / 6);
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={1.5} />
      <polygon points={`${pts[1].x},${pts[1].y} ${ax},${ay} ${bx},${by}`} fill={color} />
    </g>
  );
}

function HLine({ y, color }: { y: number; color: string }) {
  return <line x1={-FAR} y1={y} x2={FAR} y2={y} stroke={color} strokeWidth={1} strokeDasharray="2 4" />;
}
function VLine({ x, color }: { x: number; color: string }) {
  return <line x1={x} y1={-FAR} x2={x} y2={FAR} stroke={color} strokeWidth={1} strokeDasharray="2 4" />;
}
function HRay({ pts, color }: { pts: Pt[]; color: string }) {
  return <line x1={pts[0].x} y1={pts[0].y} x2={FAR} y2={pts[0].y} stroke={color} strokeWidth={1.5} />;
}
function Ray({ pts, color }: { pts: Pt[]; color: string }) {
  const dx = pts[1].x - pts[0].x;
  const dy = pts[1].y - pts[0].y;
  const len = Math.hypot(dx, dy) || 1;
  const ext = FAR / len;
  return <line x1={pts[0].x} y1={pts[0].y} x2={pts[0].x + dx * ext} y2={pts[0].y + dy * ext} stroke={color} strokeWidth={1.5} />;
}
function Cross({ pt, color }: { pt: Pt; color: string }) {
  return (
    <g>
      <line x1={-FAR} y1={pt.y} x2={FAR} y2={pt.y} stroke={color} strokeWidth={1} strokeDasharray="2 4" />
      <line x1={pt.x} y1={-FAR} x2={pt.x} y2={FAR} stroke={color} strokeWidth={1} strokeDasharray="2 4" />
    </g>
  );
}
function Rect({ pts, color }: { pts: Pt[]; color: string }) {
  const x = Math.min(pts[0].x, pts[1].x);
  const y = Math.min(pts[0].y, pts[1].y);
  const w = Math.abs(pts[1].x - pts[0].x);
  const h = Math.abs(pts[1].y - pts[0].y);
  return <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.1} stroke={color} strokeWidth={1.2} />;
}
function Channel({ pts, color }: { pts: Pt[]; color: string }) {
  const dx = pts[2].x - pts[0].x;
  const dy = pts[2].y - pts[0].y;
  const denom = (pts[1].x - pts[0].x) || 1;
  const slope = (pts[1].y - pts[0].y) / denom;
  const offset = (pts[2].y - (pts[0].y + slope * dx));
  void offset;
  return (
    <g>
      <line x1={pts[0].x} y1={pts[0].y} x2={pts[1].x} y2={pts[1].y} stroke={color} strokeWidth={1.5} />
      <line x1={pts[0].x + dx} y1={pts[0].y + dy} x2={pts[1].x + dx} y2={pts[1].y + dy} stroke={color} strokeWidth={1.5} />
      <polygon
        points={`${pts[0].x},${pts[0].y} ${pts[1].x},${pts[1].y} ${pts[1].x + dx},${pts[1].y + dy} ${pts[0].x + dx},${pts[0].y + dy}`}
        fill={color} fillOpacity={0.06}
      />
    </g>
  );
}

function FibRetracement({ pts, color }: { pts: Pt[]; color: string }) {
  const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  const x1 = Math.min(pts[0].x, pts[1].x);
  const x2 = Math.max(pts[0].x, pts[1].x);
  const yA = pts[0].y, yB = pts[1].y;
  return (
    <g>
      {levels.map((l, i) => {
        const y = yA + (yB - yA) * l;
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={1} strokeOpacity={0.7} />
            <text x={x2 + 4} y={y + 3} fill={color} fontSize="9">{l.toFixed(3)}</text>
          </g>
        );
      })}
    </g>
  );
}

function FibExtension({ pts, color }: { pts: Pt[]; color: string }) {
  const levels = [0, 0.382, 0.618, 1, 1.382, 1.618, 2.618];
  const range = pts[1].y - pts[0].y;
  const x1 = pts[2].x;
  return (
    <g>
      {levels.map((l, i) => {
        const y = pts[2].y + range * l;
        return (
          <g key={i}>
            <line x1={x1} y1={y} x2={FAR} y2={y} stroke={color} strokeWidth={1} strokeOpacity={0.7} />
            <text x={x1 + 4} y={y - 2} fill={color} fontSize="9">{l.toFixed(3)}</text>
          </g>
        );
      })}
    </g>
  );
}

function Measure({ pts, color }: { pts: Pt[]; color: string }) {
  const x = Math.min(pts[0].x, pts[1].x);
  const y = Math.min(pts[0].y, pts[1].y);
  const w = Math.abs(pts[1].x - pts[0].x);
  const h = Math.abs(pts[1].y - pts[0].y);
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} fillOpacity={0.08} stroke={color} strokeWidth={1} strokeDasharray="3 3" />
      <text x={x + 4} y={y + 12} fill={color} fontSize="10">Δy {h.toFixed(0)}px</text>
    </g>
  );
}
