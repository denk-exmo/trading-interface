import type { Kline } from '@/types/market';

export interface LinePoint { time: any; value: number; }
export interface HistPoint { time: any; value: number; color?: string; }

export function sma(klines: Kline[], length: number, key: keyof Kline = 'close'): LinePoint[] {
  const out: LinePoint[] = [];
  if (length <= 0) return out;
  let sum = 0;
  for (let i = 0; i < klines.length; i++) {
    sum += klines[i][key] as number;
    if (i >= length) sum -= klines[i - length][key] as number;
    if (i >= length - 1) out.push({ time: klines[i].time, value: sum / length });
  }
  return out;
}

export function ema(klines: Kline[], length: number, key: keyof Kline = 'close'): LinePoint[] {
  const out: LinePoint[] = [];
  if (length <= 0 || klines.length === 0) return out;
  const k = 2 / (length + 1);
  let prev = klines[0][key] as number;
  out.push({ time: klines[0].time, value: prev });
  for (let i = 1; i < klines.length; i++) {
    const v = klines[i][key] as number;
    prev = v * k + prev * (1 - k);
    out.push({ time: klines[i].time, value: prev });
  }
  return out;
}

export function bollingerBands(klines: Kline[], length: number, mult: number) {
  const mid: LinePoint[] = [];
  const upper: LinePoint[] = [];
  const lower: LinePoint[] = [];
  if (length <= 0) return { mid, upper, lower };
  for (let i = length - 1; i < klines.length; i++) {
    let sum = 0;
    for (let j = i - length + 1; j <= i; j++) sum += klines[j].close;
    const mean = sum / length;
    let sq = 0;
    for (let j = i - length + 1; j <= i; j++) {
      const d = klines[j].close - mean;
      sq += d * d;
    }
    const sd = Math.sqrt(sq / length);
    const t = klines[i].time;
    mid.push({ time: t, value: mean });
    upper.push({ time: t, value: mean + mult * sd });
    lower.push({ time: t, value: mean - mult * sd });
  }
  return { mid, upper, lower };
}

export function parabolicSar(klines: Kline[], step = 0.02, increment = 0.02, max = 0.2): LinePoint[] {
  const out: LinePoint[] = [];
  if (klines.length < 2) return out;
  let isUp = klines[1].close > klines[0].close;
  let af = step;
  let ep = isUp ? klines[0].high : klines[0].low;
  let sar = isUp ? klines[0].low : klines[0].high;
  out.push({ time: klines[0].time, value: sar });
  for (let i = 1; i < klines.length; i++) {
    const k = klines[i];
    sar = sar + af * (ep - sar);
    if (isUp) {
      if (i >= 2) sar = Math.min(sar, klines[i - 1].low, klines[i - 2].low);
      else sar = Math.min(sar, klines[i - 1].low);
      if (k.high > ep) { ep = k.high; af = Math.min(max, af + increment); }
      if (k.low < sar) {
        isUp = false;
        sar = ep;
        ep = k.low;
        af = step;
      }
    } else {
      if (i >= 2) sar = Math.max(sar, klines[i - 1].high, klines[i - 2].high);
      else sar = Math.max(sar, klines[i - 1].high);
      if (k.low < ep) { ep = k.low; af = Math.min(max, af + increment); }
      if (k.high > sar) {
        isUp = true;
        sar = ep;
        ep = k.high;
        af = step;
      }
    }
    out.push({ time: k.time, value: sar });
  }
  return out;
}

export function macd(klines: Kline[], fast: number, slow: number, signal: number) {
  const fastE = ema(klines, fast);
  const slowE = ema(klines, slow);
  const map = new Map<number, number>();
  for (const p of slowE) map.set(p.time, p.value);
  const diff: LinePoint[] = [];
  for (const p of fastE) {
    const s = map.get(p.time);
    if (s !== undefined) diff.push({ time: p.time, value: p.value - s });
  }
  const dea = emaFromPoints(diff, signal);
  const deaMap = new Map<number, number>();
  for (const p of dea) deaMap.set(p.time, p.value);
  const hist: HistPoint[] = diff
    .filter((d) => deaMap.has(d.time))
    .map((d) => {
      const v = (d.value - (deaMap.get(d.time) as number)) * 2;
      return { time: d.time, value: v };
    });
  return { diff, dea, hist };
}

export function emaFromPoints(points: LinePoint[], length: number): LinePoint[] {
  const out: LinePoint[] = [];
  if (points.length === 0 || length <= 0) return out;
  const k = 2 / (length + 1);
  let prev = points[0].value;
  out.push({ time: points[0].time, value: prev });
  for (let i = 1; i < points.length; i++) {
    prev = points[i].value * k + prev * (1 - k);
    out.push({ time: points[i].time, value: prev });
  }
  return out;
}

export function rsi(klines: Kline[], length: number): LinePoint[] {
  const out: LinePoint[] = [];
  if (length <= 0 || klines.length <= length) return out;
  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i <= length; i++) {
    const d = klines[i].close - klines[i - 1].close;
    if (d > 0) avgGain += d;
    else avgLoss -= d;
  }
  avgGain /= length;
  avgLoss /= length;
  out.push({
    time: klines[length].time,
    value: avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss),
  });
  for (let i = length + 1; i < klines.length; i++) {
    const d = klines[i].close - klines[i - 1].close;
    const g = d > 0 ? d : 0;
    const l = d < 0 ? -d : 0;
    avgGain = (avgGain * (length - 1) + g) / length;
    avgLoss = (avgLoss * (length - 1) + l) / length;
    out.push({
      time: klines[i].time,
      value: avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss),
    });
  }
  return out;
}

export function williamsR(klines: Kline[], length: number): LinePoint[] {
  const out: LinePoint[] = [];
  if (length <= 0 || klines.length < length) return out;
  for (let i = length - 1; i < klines.length; i++) {
    let hh = -Infinity, ll = Infinity;
    for (let j = i - length + 1; j <= i; j++) {
      hh = Math.max(hh, klines[j].high);
      ll = Math.min(ll, klines[j].low);
    }
    const close = klines[i].close;
    const v = hh === ll ? -50 : ((hh - close) / (hh - ll)) * -100;
    out.push({ time: klines[i].time, value: v });
  }
  return out;
}

export function kdj(klines: Kline[], length: number, m1: number, m2: number) {
  const k: LinePoint[] = [];
  const d: LinePoint[] = [];
  const j: LinePoint[] = [];
  if (length <= 0 || klines.length < length) return { k, d, j };
  let prevK = 50, prevD = 50;
  for (let i = length - 1; i < klines.length; i++) {
    let hh = -Infinity, ll = Infinity;
    for (let n = i - length + 1; n <= i; n++) {
      hh = Math.max(hh, klines[n].high);
      ll = Math.min(ll, klines[n].low);
    }
    const close = klines[i].close;
    const rsv = hh === ll ? 50 : ((close - ll) / (hh - ll)) * 100;
    const kv = ((m1 - 1) * prevK + rsv) / m1;
    const dv = ((m2 - 1) * prevD + kv) / m2;
    const jv = 3 * kv - 2 * dv;
    k.push({ time: klines[i].time, value: kv });
    d.push({ time: klines[i].time, value: dv });
    j.push({ time: klines[i].time, value: jv });
    prevK = kv; prevD = dv;
  }
  return { k, d, j };
}

export function stochRsi(klines: Kline[], rsiLen: number, stochLen: number, smoothK: number, smoothD: number) {
  const r = rsi(klines, rsiLen);
  const k: LinePoint[] = [];
  if (r.length < stochLen) return { k: [], d: [] };
  const stoch: LinePoint[] = [];
  for (let i = stochLen - 1; i < r.length; i++) {
    let hh = -Infinity, ll = Infinity;
    for (let n = i - stochLen + 1; n <= i; n++) {
      hh = Math.max(hh, r[n].value);
      ll = Math.min(ll, r[n].value);
    }
    const v = hh === ll ? 50 : ((r[i].value - ll) / (hh - ll)) * 100;
    stoch.push({ time: r[i].time, value: v });
  }
  const smoothedK = movingAvgPoints(stoch, smoothK);
  const smoothedD = movingAvgPoints(smoothedK, smoothD);
  return { k: smoothedK, d: smoothedD };
}

function movingAvgPoints(points: LinePoint[], length: number): LinePoint[] {
  const out: LinePoint[] = [];
  if (length <= 1) return points;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    sum += points[i].value;
    if (i >= length) sum -= points[i - length].value;
    if (i >= length - 1) out.push({ time: points[i].time, value: sum / length });
  }
  return out;
}

export function volumeMa(klines: Kline[], length: number): LinePoint[] {
  return sma(klines, length, 'volume');
}
