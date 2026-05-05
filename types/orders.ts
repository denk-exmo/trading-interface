export type OrderSide = 'buy' | 'sell';
export type OrderKind = 'market' | 'limit' | 'stop';
export type OrderStatus = 'open' | 'filled' | 'cancelled';

export interface Order {
  id: string;
  symbol: string;
  side: OrderSide;
  kind: OrderKind;
  price: number;     // limit/stop trigger
  qty: number;
  status: OrderStatus;
  createdAt: number; // unix ms
  filledAt?: number;
  filledPrice?: number;
}

export interface Trade {
  id: string;
  symbol: string;
  side: OrderSide;
  price: number;
  qty: number;
  time: number;      // unix ms
}

export interface Position {
  qty: number;
  avgEntry: number;
}
