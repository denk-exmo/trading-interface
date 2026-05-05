'use client';
import { Drawer } from '@/components/ui/Drawer';
import { Stepper } from '@/components/ui/Stepper';
import { ColorSwatchPicker } from '@/components/ui/ColorSwatchPicker';
import { useIndicatorsStore } from '@/store/indicatorsStore';
import { INDICATOR_META } from './registry';
import type { IndicatorId, MARow } from '@/types/indicators';

const ROW_INDICATORS: IndicatorId[] = ['ma', 'ema', 'volume', 'rsi', 'wr'];
const ROW_LABEL: Record<IndicatorId, string> = {
  ma: 'MA', ema: 'EMA', volume: 'VOLMA', rsi: 'RSI', wr: 'WR',
  boll: '', sar: '', macd: '', kdj: '', stochrsi: '',
};

interface Props { id: IndicatorId; open: boolean; onOpenChange: (b: boolean) => void; }

export function IndicatorConfigSheet({ id, open, onOpenChange }: Props) {
  const params = useIndicatorsStore((s) => s.active[id].params);
  const setParams = useIndicatorsStore((s) => s.setParams);
  const reset = useIndicatorsStore((s) => s.reset);
  const meta = INDICATOR_META[id];

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title={meta.label}
      rightAction={<button className="text-sm text-accent" onClick={() => reset(id)}>Reset</button>}
    >
      {ROW_INDICATORS.includes(id) ? (
        <RowList
          rows={(params as { rows: MARow[] }).rows}
          label={ROW_LABEL[id]}
          onChange={(rows) => setParams(id as any, { rows } as any)}
        />
      ) : id === 'boll' ? (
        <BollEditor />
      ) : id === 'sar' ? (
        <SarEditor />
      ) : id === 'macd' ? (
        <MacdEditor />
      ) : id === 'kdj' ? (
        <KdjEditor />
      ) : id === 'stochrsi' ? (
        <StochRsiEditor />
      ) : null}
    </Drawer>
  );
}

function RowList({ rows, label, onChange }: { rows: MARow[]; label: string; onChange: (rows: MARow[]) => void }) {
  function patch(i: number, p: Partial<MARow>) {
    const next = rows.map((r, idx) => (idx === i ? { ...r, ...p } : r));
    onChange(next);
  }
  return (
    <div>
      {rows.map((r, i) => (
        <div key={i} className="flex items-center justify-between border-b border-border/30 py-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={r.enabled}
              onChange={(e) => patch(i, { enabled: e.target.checked, period: e.target.checked && r.period === 0 ? 14 : r.period })}
              className="h-4 w-4 accent-white"
            />
            <span className="text-sm">{label}</span>
            <ColorSwatchPicker value={r.color} onChange={(c) => patch(i, { color: c })} />
          </div>
          <Stepper value={r.period} onChange={(v) => patch(i, { period: Math.max(0, v) })} min={0} max={500} />
        </div>
      ))}
    </div>
  );
}

function BollEditor() {
  const params = useIndicatorsStore((s) => s.active.boll.params) as import('@/types/indicators').BollParams;
  const setParams = useIndicatorsStore((s) => s.setParams);
  return (
    <div>
      <NumberRow label="Length" value={params.length} onChange={(v) => setParams('boll', { ...params, length: v })} min={2} max={200} />
      <NumberRow label="Multiplier" value={params.mult} onChange={(v) => setParams('boll', { ...params, mult: v })} min={0.1} max={5} step={0.1} />
      <ColorRow label="Mid" color={params.midColor} onChange={(c) => setParams('boll', { ...params, midColor: c })} />
      <ColorRow label="Upper" color={params.upperColor} onChange={(c) => setParams('boll', { ...params, upperColor: c })} />
      <ColorRow label="Lower" color={params.lowerColor} onChange={(c) => setParams('boll', { ...params, lowerColor: c })} />
    </div>
  );
}

function SarEditor() {
  const params = useIndicatorsStore((s) => s.active.sar.params) as import('@/types/indicators').SarParams;
  const setParams = useIndicatorsStore((s) => s.setParams);
  return (
    <div>
      <NumberRow label="Start" value={params.start} onChange={(v) => setParams('sar', { ...params, start: v })} min={0.01} max={1} step={0.01} />
      <NumberRow label="Increment" value={params.increment} onChange={(v) => setParams('sar', { ...params, increment: v })} min={0.01} max={1} step={0.01} />
      <NumberRow label="Max" value={params.max} onChange={(v) => setParams('sar', { ...params, max: v })} min={0.05} max={1} step={0.05} />
      <ColorRow label="Color" color={params.color} onChange={(c) => setParams('sar', { ...params, color: c })} />
    </div>
  );
}

function MacdEditor() {
  const params = useIndicatorsStore((s) => s.active.macd.params) as import('@/types/indicators').MacdParams;
  const setParams = useIndicatorsStore((s) => s.setParams);
  return (
    <div>
      <NumberRow label="Fast" value={params.fast} onChange={(v) => setParams('macd', { ...params, fast: v })} min={2} max={100} />
      <NumberRow label="Slow" value={params.slow} onChange={(v) => setParams('macd', { ...params, slow: v })} min={2} max={200} />
      <NumberRow label="Signal" value={params.signal} onChange={(v) => setParams('macd', { ...params, signal: v })} min={2} max={100} />
      <ColorRow label="DIFF" color={params.diffColor} onChange={(c) => setParams('macd', { ...params, diffColor: c })} />
      <ColorRow label="DEA" color={params.deaColor} onChange={(c) => setParams('macd', { ...params, deaColor: c })} />
      <ColorRow label="Hist+" color={params.histPosColor} onChange={(c) => setParams('macd', { ...params, histPosColor: c })} />
      <ColorRow label="Hist-" color={params.histNegColor} onChange={(c) => setParams('macd', { ...params, histNegColor: c })} />
    </div>
  );
}

function KdjEditor() {
  const params = useIndicatorsStore((s) => s.active.kdj.params) as import('@/types/indicators').KdjParams;
  const setParams = useIndicatorsStore((s) => s.setParams);
  return (
    <div>
      <NumberRow label="Length" value={params.length} onChange={(v) => setParams('kdj', { ...params, length: v })} min={2} max={100} />
      <NumberRow label="MA1" value={params.ma1} onChange={(v) => setParams('kdj', { ...params, ma1: v })} min={1} max={50} />
      <NumberRow label="MA2" value={params.ma2} onChange={(v) => setParams('kdj', { ...params, ma2: v })} min={1} max={50} />
      <ColorRow label="K" color={params.kColor} onChange={(c) => setParams('kdj', { ...params, kColor: c })} />
      <ColorRow label="D" color={params.dColor} onChange={(c) => setParams('kdj', { ...params, dColor: c })} />
      <ColorRow label="J" color={params.jColor} onChange={(c) => setParams('kdj', { ...params, jColor: c })} />
    </div>
  );
}

function StochRsiEditor() {
  const params = useIndicatorsStore((s) => s.active.stochrsi.params) as import('@/types/indicators').StochRsiParams;
  const setParams = useIndicatorsStore((s) => s.setParams);
  return (
    <div>
      <NumberRow label="RSI Length" value={params.rsiLen} onChange={(v) => setParams('stochrsi', { ...params, rsiLen: v })} min={2} max={100} />
      <NumberRow label="Stoch Length" value={params.stochLen} onChange={(v) => setParams('stochrsi', { ...params, stochLen: v })} min={2} max={100} />
      <NumberRow label="Smooth K" value={params.smoothK} onChange={(v) => setParams('stochrsi', { ...params, smoothK: v })} min={1} max={20} />
      <NumberRow label="Smooth D" value={params.smoothD} onChange={(v) => setParams('stochrsi', { ...params, smoothD: v })} min={1} max={20} />
      <ColorRow label="K" color={params.kColor} onChange={(c) => setParams('stochrsi', { ...params, kColor: c })} />
      <ColorRow label="D" color={params.dColor} onChange={(c) => setParams('stochrsi', { ...params, dColor: c })} />
    </div>
  );
}

function NumberRow({ label, value, onChange, min, max, step }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3">
      <span className="text-sm">{label}</span>
      <Stepper value={value} onChange={onChange} min={min} max={max} step={step} />
    </div>
  );
}

function ColorRow({ label, color, onChange }: { label: string; color: string; onChange: (c: string) => void }) {
  return (
    <div className="flex items-center justify-between border-b border-border/30 py-3">
      <span className="text-sm">{label}</span>
      <ColorSwatchPicker value={color} onChange={onChange} />
    </div>
  );
}
