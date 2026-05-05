'use client';
import { formatPrice, formatVolume } from '@/lib/chart/format';
import type { Kline } from '@/types/market';

export function OHLCVReadout({ kline }: { kline: Kline | null }) {
  if (!kline) return null;
  const up = kline.close >= kline.open;
  const cls = up ? 'text-bull' : 'text-bear';
  return (
    <div className="flex flex-wrap gap-3">
      <span>O <span className={cls}>{formatPrice(kline.open)}</span></span>
      <span>H <span className={cls}>{formatPrice(kline.high)}</span></span>
      <span>L <span className={cls}>{formatPrice(kline.low)}</span></span>
      <span>C <span className={cls}>{formatPrice(kline.close)}</span></span>
      <span>Vol <span className={cls}>{formatVolume(kline.volume)}</span></span>
    </div>
  );
}
