import type { IChartApi } from 'lightweight-charts';

export function attachPinchZoom(target: HTMLElement, getChart: () => IChartApi | null): () => void {
  let initialDistance = 0;
  let initialFrom = 0;
  let initialTo = 0;
  let active = false;

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length !== 2) return;
    const chart = getChart();
    if (!chart) return;
    const r = chart.timeScale().getVisibleLogicalRange();
    if (!r) return;
    const [a, b] = e.touches;
    initialDistance = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    initialFrom = r.from;
    initialTo = r.to;
    active = true;
    e.preventDefault();
  }
  function onTouchMove(e: TouchEvent) {
    if (!active || e.touches.length !== 2) return;
    const chart = getChart();
    if (!chart) return;
    const [a, b] = e.touches;
    const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (initialDistance === 0) return;
    const scale = dist / initialDistance;
    const width = initialTo - initialFrom;
    const newWidth = Math.max(10, width / scale);
    const center = (initialFrom + initialTo) / 2;
    chart.timeScale().setVisibleLogicalRange({
      from: center - newWidth / 2,
      to: center + newWidth / 2,
    });
    e.preventDefault();
  }
  function onTouchEnd(e: TouchEvent) {
    if (e.touches.length < 2) active = false;
  }

  target.addEventListener('touchstart', onTouchStart, { passive: false });
  target.addEventListener('touchmove', onTouchMove, { passive: false });
  target.addEventListener('touchend', onTouchEnd);
  target.addEventListener('touchcancel', onTouchEnd);
  return () => {
    target.removeEventListener('touchstart', onTouchStart);
    target.removeEventListener('touchmove', onTouchMove);
    target.removeEventListener('touchend', onTouchEnd);
    target.removeEventListener('touchcancel', onTouchEnd);
  };
}
