export const BINANCE_ALIASES: Record<string, string> = {
  MATICUSDT: 'POLUSDT',
};

export function alias(symbol: string): string {
  return BINANCE_ALIASES[symbol] ?? symbol;
}

export function displaySymbol(symbol: string, quote = 'USDT'): string {
  if (!symbol.endsWith(quote)) return symbol;
  const base = symbol.slice(0, -quote.length);
  return `${base}/${quote}`;
}
