'use client';
import { useState } from 'react';
import { ChartToolbar } from './ChartToolbar';
import { TradingChart } from './TradingChart';
import { DepthChart } from './DepthChart';
import { IndicatorRibbon } from './IndicatorRibbon';
import { OrderBookPanel } from '@/components/trade/OrderBookPanel';
import { QuickTradeBar } from '@/components/trade/QuickTradeBar';
import { usePrefsStore } from '@/store/chartPrefsStore';
import { useIndicatorsStore } from '@/store/indicatorsStore';
import type { IndicatorId } from '@/types/indicators';

const SUB_PANE_IDS: IndicatorId[] = ['volume', 'macd', 'kdj', 'rsi', 'wr', 'stochrsi'];
// Each active sub-pane indicator adds this many pixels to the chart so the
// price pane stays readable when stacked panes are added.
const SUB_PANE_HEIGHT_PX = 120;

export function TradingChartScreen() {
  const symbol = usePrefsStore((s) => s.symbol);
  const interval = usePrefsStore((s) => s.interval);
  const quickTrade = usePrefsStore((s) => s.quickTrade);
  const depthView = usePrefsStore((s) => s.depthOverlay);
  const active = useIndicatorsStore((s) => s.active);
  const [bottomTab, setBottomTab] = useState<'book' | 'trades'>('book');

  const subPaneCount = SUB_PANE_IDS.filter((id) => active[id]?.enabled).length;
  // Chart fills the visible area (parent height − toolbar − ribbon) and grows
  // per active sub-pane so panes don't crush the price.
  const chartHeight = `calc(100% - 80px + ${subPaneCount * SUB_PANE_HEIGHT_PX}px)`;

  return (
    <div className="relative flex h-full flex-col bg-bg">
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <ChartToolbar />
        <div
          className="relative w-full"
          style={{ height: chartHeight, minHeight: 320 }}
        >
          {depthView ? (
            <DepthChart symbol={symbol} />
          ) : (
            <TradingChart symbol={symbol} interval={interval} />
          )}
        </div>
        {!depthView && <IndicatorRibbon />}
        <div className="h-[380px]">
          <OrderBookPanel symbol={symbol} bottomTab={bottomTab} setBottomTab={setBottomTab} />
        </div>
      </div>
      {quickTrade && <QuickTradeBar />}
    </div>
  );
}
