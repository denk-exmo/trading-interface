'use client';
import { Drawer, SheetSection } from '@/components/ui/Drawer';
import { Segmented } from '@/components/ui/Segmented';
import { Switch } from '@/components/ui/Switch';
import { ColorSwatchPicker } from '@/components/ui/ColorSwatchPicker';
import { usePrefsStore, type ChartType, type ScalePosition, type InfoMode } from '@/store/chartPrefsStore';

export function ChartStyleSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const chartType = usePrefsStore((s) => s.chartType);
  const setChartType = usePrefsStore((s) => s.setChartType);
  const bull = usePrefsStore((s) => s.bullColor);
  const bear = usePrefsStore((s) => s.bearColor);
  const setBull = usePrefsStore((s) => s.setBullColor);
  const setBear = usePrefsStore((s) => s.setBearColor);
  const scalePosition = usePrefsStore((s) => s.scalePosition);
  const setScalePosition = usePrefsStore((s) => s.setScalePosition);
  const infoMode = usePrefsStore((s) => s.infoMode);
  const setInfoMode = usePrefsStore((s) => s.setInfoMode);
  const vib = usePrefsStore((s) => s.vibration);
  const setVib = usePrefsStore((s) => s.setVibration);
  const fs = usePrefsStore((s) => s.autoFullscreen);
  const setFs = usePrefsStore((s) => s.setAutoFullscreen);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} title="Chart Style">
      <SheetSection title="Type">
        <div className="p-3">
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
      </SheetSection>
      <SheetSection title="Colors">
        <Row label="Bullish" right={<ColorSwatchPicker value={bull} onChange={setBull} size={22} />} />
        <Row label="Bearish" right={<ColorSwatchPicker value={bear} onChange={setBear} size={22} />} />
      </SheetSection>
      <SheetSection title="Scale Position">
        <div className="p-3">
          <Segmented<ScalePosition>
            value={scalePosition}
            onChange={setScalePosition}
            options={[
              { value: 'left', label: 'Left' },
              { value: 'middle', label: 'Middle' },
              { value: 'right', label: 'Right' },
            ]}
          />
        </div>
      </SheetSection>
      <SheetSection title="Candlestick Info">
        <div className="p-3">
          <Segmented<InfoMode>
            value={infoMode}
            onChange={setInfoMode}
            options={[
              { value: 'inline', label: 'Inline' },
              { value: 'popup', label: 'Popup' },
            ]}
          />
        </div>
      </SheetSection>
      <Row label="Vibration" right={<Switch checked={vib} onChange={setVib} />} />
      <Row label="Automatic Fullscreen" right={<Switch checked={fs} onChange={setFs} />} />
    </Drawer>
  );
}

function Row({ label, right }: { label: string; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 px-4 py-3 text-sm last:border-b-0">
      <span>{label}</span>
      {right}
    </div>
  );
}
