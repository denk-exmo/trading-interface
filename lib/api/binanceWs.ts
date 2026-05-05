import type { Interval, Kline, Ticker24h, AggTrade } from '@/types/market';
import { alias } from './aliases';
import { toBinanceInterval as toBI } from './binance';

type Listener<T> = (msg: T) => void;
type Unsub = () => void;

interface Sub {
  stream: string;
  listeners: Set<Listener<any>>;
}

class BinanceWsManager {
  private ws: WebSocket | null = null;
  private subs = new Map<string, Sub>();
  private reconnectAttempts = 0;
  private heartbeatTimer: ReturnType<typeof setTimeout> | null = null;
  private connecting = false;
  private lastMessageAt = 0;

  private get url() {
    return 'wss://stream.binance.com:9443/stream';
  }

  private connect() {
    if (this.connecting) return;
    if (typeof window === 'undefined') return;
    this.connecting = true;
    const ws = new WebSocket(this.url);
    this.ws = ws;
    ws.addEventListener('open', () => {
      this.connecting = false;
      this.reconnectAttempts = 0;
      this.lastMessageAt = Date.now();
      this.armHeartbeat();
      const streams = [...this.subs.keys()];
      if (streams.length) {
        ws.send(JSON.stringify({ method: 'SUBSCRIBE', params: streams, id: 1 }));
      }
    });
    ws.addEventListener('message', (ev) => {
      this.lastMessageAt = Date.now();
      try {
        const data = JSON.parse(ev.data);
        const stream: string | undefined = data.stream;
        if (!stream) return;
        const sub = this.subs.get(stream);
        if (!sub) return;
        sub.listeners.forEach((cb) => cb(data.data));
      } catch {}
    });
    ws.addEventListener('close', () => {
      this.connecting = false;
      this.ws = null;
      this.scheduleReconnect();
    });
    ws.addEventListener('error', () => {
      try { ws.close(); } catch {}
    });
  }

  private armHeartbeat() {
    if (this.heartbeatTimer) clearTimeout(this.heartbeatTimer);
    this.heartbeatTimer = setTimeout(() => {
      if (Date.now() - this.lastMessageAt > 60_000 && this.ws) {
        try { this.ws.close(); } catch {}
      } else {
        this.armHeartbeat();
      }
    }, 30_000);
  }

  private scheduleReconnect() {
    if (this.subs.size === 0) return;
    const delay = Math.min(30_000, 1000 * 2 ** this.reconnectAttempts);
    this.reconnectAttempts++;
    setTimeout(() => this.connect(), delay);
  }

  private subscribeStream<T>(stream: string, cb: Listener<T>): Unsub {
    let sub = this.subs.get(stream);
    const fresh = !sub;
    if (!sub) {
      sub = { stream, listeners: new Set() };
      this.subs.set(stream, sub);
    }
    sub.listeners.add(cb);
    if (fresh && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ method: 'SUBSCRIBE', params: [stream], id: Date.now() }));
    }
    if (!this.ws) this.connect();
    return () => {
      const s = this.subs.get(stream);
      if (!s) return;
      s.listeners.delete(cb);
      if (s.listeners.size === 0) {
        this.subs.delete(stream);
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
          this.ws.send(JSON.stringify({ method: 'UNSUBSCRIBE', params: [stream], id: Date.now() }));
        }
      }
    };
  }

  subscribeKline(symbol: string, interval: Interval, cb: Listener<Kline>): Unsub {
    const stream = `${alias(symbol).toLowerCase()}@kline_${toBI(interval)}`;
    return this.subscribeStream<any>(stream, (data) => {
      const k = data.k;
      cb({
        time: Math.floor((k.t as number) / 1000),
        open: parseFloat(k.o),
        high: parseFloat(k.h),
        low: parseFloat(k.l),
        close: parseFloat(k.c),
        volume: parseFloat(k.v),
      });
    });
  }

  subscribeTicker(symbol: string, cb: Listener<Ticker24h>): Unsub {
    const stream = `${alias(symbol).toLowerCase()}@ticker`;
    return this.subscribeStream<any>(stream, (data) => {
      cb({
        symbol: data.s,
        lastPrice: parseFloat(data.c),
        priceChangePercent: parseFloat(data.P),
        highPrice: parseFloat(data.h),
        lowPrice: parseFloat(data.l),
        quoteVolume: parseFloat(data.q),
        openPrice: parseFloat(data.o),
      });
    });
  }

  subscribeAllTickers(cb: Listener<Ticker24h[]>): Unsub {
    return this.subscribeStream<any>('!ticker@arr', (arr: any[]) => {
      cb(
        arr.map((t) => ({
          symbol: t.s,
          lastPrice: parseFloat(t.c),
          priceChangePercent: parseFloat(t.P),
          highPrice: parseFloat(t.h),
          lowPrice: parseFloat(t.l),
          quoteVolume: parseFloat(t.q),
          openPrice: parseFloat(t.o),
        })),
      );
    });
  }

  subscribeDepth(symbol: string, cb: Listener<{ bids: [string, string][]; asks: [string, string][] }>): Unsub {
    const stream = `${alias(symbol).toLowerCase()}@depth20@100ms`;
    return this.subscribeStream<any>(stream, (data) => cb({ bids: data.bids, asks: data.asks }));
  }

  subscribeAggTrade(symbol: string, cb: Listener<AggTrade>): Unsub {
    const stream = `${alias(symbol).toLowerCase()}@aggTrade`;
    return this.subscribeStream<any>(stream, (d) => {
      cb({
        id: d.a,
        price: parseFloat(d.p),
        qty: parseFloat(d.q),
        time: d.T,
        isBuyerMaker: d.m,
      });
    });
  }
}

let _instance: BinanceWsManager | null = null;
export function getWs(): BinanceWsManager {
  if (!_instance) _instance = new BinanceWsManager();
  return _instance;
}
