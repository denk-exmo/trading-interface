'use client';
import { ChevronRight } from 'lucide-react';
import { Switch } from '@/components/ui/Switch';
import { Segmented } from '@/components/ui/Segmented';
import { usePrefsStore, type AvgWindow, type ChartType } from '@/store/chartPrefsStore';

const WINDOWS: AvgWindow[] = [1, 3, 7, 14, 30];

export function OthersTab() {
  const display = usePrefsStore((s) => s.display);
  const setDisplay = usePrefsStore((s) => s.setDisplay);
  const orderDisplay = usePrefsStore((s) => s.orderDisplay);
  const setOrderDisplay = usePrefsStore((s) => s.setOrderDisplay);
  const chartHeight = usePrefsStore((s) => s.chartHeight);
  const setChartHeight = usePrefsStore((s) => s.setChartHeight);
  const tz = usePrefsStore((s) => s.timeZone);
  const setTz = usePrefsStore((s) => s.setTimeZone);
  const quickTrade = usePrefsStore((s) => s.quickTrade);
  const setQuickTrade = usePrefsStore((s) => s.setQuickTrade);
  const chartType = usePrefsStore((s) => s.chartType);
  const setChartType = usePrefsStore((s) => s.setChartType);

  return (
    <div className="space-y-5">
      <Section title="Chart Type">
        <div className="py-3">
          <Segmented<ChartType>
            value={chartType}
            onChange={setChartType}
            options={[
              { value: 'candle', label: 'Candle' },
              { value: 'bar', label: 'Bar' },
              { value: 'line', label: 'Line' },
              { value: 'area', label: 'Area' },
            ]}
          />
        </div>
      </Section>
      <Section title="Chart Display">
        <Check label="Last Traded Price" checked={display.lastTradedPrice} onChange={(b) => setDisplay({ lastTradedPrice: b })} />
        <Check label="Grid" checked={display.grid} onChange={(b) => setDisplay({ grid: b })} />
        <Check label="Max Price" checked={display.maxPrice} onChange={(b) => setDisplay({ maxPrice: b })} />
        <Check label="Min Price" checked={display.minPrice} onChange={(b) => setDisplay({ minPrice: b })} />
        <Check label="Countdown" checked={display.countdown} onChange={(b) => setDisplay({ countdown: b })} />
      </Section>
      <Section title="Order Display">
        <Check label="Trade History" checked={orderDisplay.tradeHistory} onChange={(b) => setOrderDisplay({ tradeHistory: b })} />
        <Check label="Current Orders" checked={orderDisplay.currentOrders} onChange={(b) => setOrderDisplay({ currentOrders: b })} />
        <Check label="Drag to Modify" checked={orderDisplay.dragToModify} onChange={(b) => setOrderDisplay({ dragToModify: b })} />
        <DaysRow label="Avg. Buy" cfg={orderDisplay.avgBuy} onChange={(c) => setOrderDisplay({ avgBuy: c })} />
        <DaysRow label="Avg. Sell" cfg={orderDisplay.avgSell} onChange={(c) => setOrderDisplay({ avgSell: c })} />
      </Section>
      <Section>
        <div className="flex items-center justify-between border-b border-border/30 py-3">
          <span className="text-sm">Chart Height</span>
          <input
            type="range" min={0.4} max={0.9} step={0.05}
            value={chartHeight}
            onChange={(e) => setChartHeight(parseFloat(e.target.value))}
            className="w-40"
          />
        </div>
        <div className="flex items-center justify-between border-b border-border/30 py-3 text-sm">
          <span>Time Zone</span>
          <button className="flex items-center gap-1 text-text-dim" onClick={() => {
            const next = prompt('Time zone (e.g., UTC+2)', tz) ?? tz;
            setTz(next);
          }}>
            {tz} <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex items-center justify-between py-3 text-sm">
          <span>Customize Buy/Sell Mode</span>
          <button onClick={() => setQuickTrade(!quickTrade)} className="flex items-center gap-1 text-text-dim">
            {quickTrade ? 'Quick Trade' : 'Standard'} <ChevronRight size={14} />
          </button>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section>
      {title && <h3 className="mb-1 text-xs uppercase tracking-wider text-text-dim">{title}</h3>}
      <div className="overflow-hidden rounded-xl bg-surface-2/40 px-3">{children}</div>
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (b: boolean) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3 text-sm last:border-b-0">
      <span>{label}</span>
      <Switch checked={checked} onChange={onChange} />
    </div>
  );
}

function DaysRow({ label, cfg, onChange }: { label: string; cfg: { enabled: boolean; days: AvgWindow }; onChange: (c: { enabled: boolean; days: AvgWindow }) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3 text-sm last:border-b-0">
      <div className="flex items-center gap-2">
        <input type="checkbox" checked={cfg.enabled} onChange={(e) => onChange({ ...cfg, enabled: e.target.checked })} className="h-4 w-4 accent-white" />
        <span>{label}</span>
      </div>
      <select
        value={cfg.days}
        onChange={(e) => onChange({ ...cfg, days: parseInt(e.target.value) as AvgWindow })}
        className="bg-transparent text-text-dim"
      >
        {WINDOWS.map((d) => <option key={d} value={d}>{d} day(s)</option>)}
      </select>
    </div>
  );
}
