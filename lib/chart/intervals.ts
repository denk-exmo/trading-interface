import type { Interval } from '@/types/market';

export const INTERVAL_LABEL: Record<Interval, string> = {
  '1s': '1s', '1m': '1m', '3m': '3m', '5m': '5m', '15m': '15m', '30m': '30m',
  '1h': '1h', '2h': '2h', '4h': '4h', '6h': '6h', '12h': '12h',
  '1d': '1D', '1w': '1W', '1M': '1M',
};

export const INTERVAL_SECONDS: Record<Interval, number> = {
  '1s': 1, '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800,
  '1h': 3600, '2h': 7200, '4h': 14400, '6h': 21600, '12h': 43200,
  '1d': 86400, '1w': 604800, '1M': 2592000,
};
