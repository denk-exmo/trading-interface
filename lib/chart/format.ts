export function formatPrice(p: number, decimals?: number): string {
  if (!Number.isFinite(p)) return '—';
  const d = decimals ?? (p >= 1000 ? 1 : p >= 1 ? 2 : 6);
  return p.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}

export function formatVolume(v: number): string {
  if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(2)}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(2)}K`;
  return v.toFixed(2);
}

export function formatPct(p: number): string {
  const sign = p >= 0 ? '+' : '';
  return `${sign}${p.toFixed(2)}%`;
}

export function formatQty(q: number, dp = 4): string {
  return q.toFixed(dp);
}
