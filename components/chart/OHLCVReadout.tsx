'use client';
import { formatPrice, formatVolume } from '@/lib/chart/format';
import type { Kline, Interval } from '@/types/market';

interface Props {
  kline: Kline | null;
  symbol: string;
  interval: Interval;
}

export function OHLCVReadout({ kline, symbol, interval }: Props) {
  if (!kline) return null;
  const { base, quote } = splitSymbol(symbol);
  const change = kline.close - kline.open;
  const changePct = kline.open !== 0 ? (change / kline.open) * 100 : 0;
  const range = kline.high - kline.low;
  const rangePct = kline.low !== 0 ? (range / kline.low) * 100 : 0;
  const quoteVol = kline.volume * kline.close;
  const up = change >= 0;
  const changeColor = up ? 'text-bull' : 'text-bear';

  return (
    <div className="pointer-events-none rounded-md bg-surface-2/85 px-3 py-2 text-[11px] tabular text-text shadow-md backdrop-blur-sm">
      <Row label="Time" value={formatTime(kline.time, interval)} />
      <Row label="Open" value={formatPrice(kline.open)} />
      <Row label="High" value={formatPrice(kline.high)} />
      <Row label="Low" value={formatPrice(kline.low)} />
      <Row label="Close" value={formatPrice(kline.close)} />
      <Row
        label="Change"
        valueClass={changeColor}
        value={`${up ? '+' : ''}${formatPrice(change)} (${up ? '+' : ''}${changePct.toFixed(2)}%)`}
      />
      <Row label="Range" value={`${formatPrice(range)} (${rangePct.toFixed(2)}%)`} />
      <Row label={base ? `Volume(${base})` : 'Volume'} value={formatVolume(kline.volume)} />
      {quote && <Row label={`Volume(${quote})`} value={formatVolume(quoteVol)} />}
    </div>
  );
}

function Row({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="text-text-dim">{label}</span>
      <span className={valueClass}>{value}</span>
    </div>
  );
}

const QUOTE_SUFFIXES = ['USDT', 'USDC', 'BUSD', 'FDUSD', 'TUSD', 'USD', 'EUR', 'BTC', 'ETH', 'BNB'];

function splitSymbol(s: string): { base: string; quote: string } {
  for (const q of QUOTE_SUFFIXES) {
    if (s.endsWith(q) && s.length > q.length) {
      return { base: s.slice(0, -q.length), quote: q };
    }
  }
  return { base: s, quote: '' };
}

function formatTime(t: number, interval: Interval): string {
  const d = new Date(t * 1000);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  // For day-and-up intervals, time-of-day adds no information; drop it.
  const isDayPlus = interval === '1d' || interval === '1w' || interval === '1M';
  return isDayPlus ? `${yyyy}/${mm}/${dd}` : `${yyyy}/${mm}/${dd} ${hh}:${mi}`;
}
