'use client';
import { useEffect, useState } from 'react';
import { TopTabs } from './TopTabs';
import { PairHeader } from './PairHeader';
import { SubTabs, type SubTab } from './SubTabs';
import { BottomNav } from './BottomNav';
import { TradingChartScreen } from '@/components/chart/TradingChartScreen';
import { OrderPanel } from '@/components/trade/OrderPanel';
import { OpenOrders } from '@/components/trade/OpenOrders';
import { TradesFeed } from '@/components/trade/TradesFeed';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useMarketDataStore } from '@/store/marketDataStore';
import { usePaperTradingStore } from '@/store/paperTradingStore';

export function TradingPage() {
  const [tab, setTab] = useState<SubTab>('chart');
  const symbol = usePrefsStore((s) => s.symbol);
  const lastPrice = useMarketDataStore((s) => s.tickers[symbol]?.lastPrice);
  const onTick = usePaperTradingStore((s) => s.onTick);

  useEffect(() => {
    if (lastPrice) onTick(symbol, lastPrice);
  }, [symbol, lastPrice, onTick]);

  return (
    <main className="flex h-[100dvh] flex-col bg-bg text-text">
      <TopTabs />
      <PairHeader />
      <SubTabs active={tab} onChange={setTab} />
      <div className="flex-1 min-h-0 overflow-hidden">
        {tab === 'chart' && <TradingChartScreen />}
        {tab === 'order' && <OrderPanel />}
        {tab === 'open' && <OpenOrders />}
        {tab === 'trades' && <TradesFeed />}
      </div>
      <BottomNav />
    </main>
  );
}
