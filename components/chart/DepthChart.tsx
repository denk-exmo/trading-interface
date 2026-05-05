'use client';
import { useEffect, useRef, useState } from 'react';
import { fetchOrderBook } from '@/lib/api/binance';
import type { OrderBook } from '@/types/market';
import { formatPrice, formatQty } from '@/lib/chart/format';

const POLL_MS = 1500;
const PAD_LEFT = 44;
const PAD_RIGHT = 8;
const PAD_TOP = 12;
const PAD_BOTTOM = 22;

interface Props {
  symbol: string;
}

export function DepthChart({ symbol }: Props) {
  const [book, setBook] = useState<OrderBook | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    async function pull() {
      try {
        const b = await fetchOrderBook(symbol, 1000);
        if (!cancelled) setBook(b);
      } catch {}
      if (!cancelled) timer = setTimeout(pull, POLL_MS);
    }
    pull();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [symbol]);

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const ro = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative h-full w-full bg-bg">
      {book && size.w > 0 && size.h > 0 && (
        <DepthSvg book={book} width={size.w} height={size.h} />
      )}
    </div>
  );
}

function DepthSvg({ book, width, height }: { book: OrderBook; width: number; height: number }) {
  const bids = [...book.bids].sort((a, b) => b.price - a.price); // desc
  const asks = [...book.asks].sort((a, b) => a.price - b.price); // asc

  if (bids.length === 0 || asks.length === 0) return null;

  const bestBid = bids[0].price;
  const bestAsk = asks[0].price;
  const mid = (bestBid + bestAsk) / 2;

  // Symmetric range around mid using whichever side spans further so the
  // V-shape stays centered.
  const lowestBid = bids[bids.length - 1].price;
  const highestAsk = asks[asks.length - 1].price;
  const halfRange = Math.max(mid - lowestBid, highestAsk - mid);
  const xMin = mid - halfRange;
  const xMax = mid + halfRange;

  let cumB = 0;
  const bidCum = bids.map((b) => ({ price: b.price, cum: (cumB += b.qty) }));
  let cumA = 0;
  const askCum = asks.map((a) => ({ price: a.price, cum: (cumA += a.qty) }));

  const yMax = Math.max(cumB, cumA, 1);

  const innerW = width - PAD_LEFT - PAD_RIGHT;
  const innerH = height - PAD_TOP - PAD_BOTTOM;
  const plotLeft = PAD_LEFT;
  const plotTop = PAD_TOP;
  const plotBottom = PAD_TOP + innerH;
  const plotRight = PAD_LEFT + innerW;

  const xOf = (price: number) => plotLeft + ((price - xMin) / (xMax - xMin)) * innerW;
  const yOf = (cum: number) => plotBottom - (cum / yMax) * innerH;

  // Stair-step paths. Bids start at mid (bottom, cum=0) and grow up & left.
  function bidPath() {
    let d = `M ${xOf(mid)} ${plotBottom}`;
    let lastY = plotBottom;
    for (const p of bidCum) {
      const x = xOf(p.price);
      d += ` L ${x} ${lastY}`;
      const y = yOf(p.cum);
      d += ` L ${x} ${y}`;
      lastY = y;
    }
    d += ` L ${plotLeft} ${lastY}`;
    d += ` L ${plotLeft} ${plotBottom} Z`;
    return d;
  }
  function askPath() {
    let d = `M ${xOf(mid)} ${plotBottom}`;
    let lastY = plotBottom;
    for (const p of askCum) {
      const x = xOf(p.price);
      d += ` L ${x} ${lastY}`;
      const y = yOf(p.cum);
      d += ` L ${x} ${y}`;
      lastY = y;
    }
    d += ` L ${plotRight} ${lastY}`;
    d += ` L ${plotRight} ${plotBottom} Z`;
    return d;
  }

  // Five evenly spaced y-axis ticks (0 hidden, top is yMax).
  const yTicks = [0.2, 0.4, 0.6, 0.8, 1.0].map((f) => ({
    cum: yMax * f,
    y: yOf(yMax * f),
  }));

  const xLabels = [
    { price: xMin, x: plotLeft, anchor: 'start' as const },
    { price: mid, x: xOf(mid), anchor: 'middle' as const },
    { price: xMax, x: plotRight, anchor: 'end' as const },
  ];

  return (
    <svg width={width} height={height} className="block">
      {yTicks.map((t, i) => (
        <g key={i}>
          <line
            x1={plotLeft}
            x2={plotRight}
            y1={t.y}
            y2={t.y}
            stroke="rgba(255,255,255,0.04)"
          />
          <text
            x={plotLeft - 4}
            y={t.y + 3}
            textAnchor="end"
            fontSize={9}
            fill="#848E9C"
            className="tabular"
          >
            {formatQty(t.cum)}
          </text>
        </g>
      ))}

      <path d={bidPath()} fill="rgba(38,161,123,0.28)" stroke="#26A17B" strokeWidth={1} />
      <path d={askPath()} fill="rgba(246,70,93,0.28)" stroke="#F6465D" strokeWidth={1} />

      {xLabels.map((l, i) => (
        <text
          key={i}
          x={l.x}
          y={plotBottom + 14}
          textAnchor={l.anchor}
          fontSize={10}
          fill="#848E9C"
          className="tabular"
        >
          {formatPrice(l.price)}
        </text>
      ))}
    </svg>
  );
}
