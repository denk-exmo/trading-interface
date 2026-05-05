export interface LongPressOptions {
  ms?: number;
  movePx?: number;
  onFire?: (x: number, y: number) => void;
  onMove?: (x: number, y: number) => void;
  onEnd?: () => void;
}

export function attachLongPress(target: HTMLElement, opts: LongPressOptions): () => void {
  const ms = opts.ms ?? 350;
  const movePx = opts.movePx ?? 8;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let startX = 0, startY = 0, fired = false;

  function onTouchStart(e: TouchEvent) {
    if (e.touches.length !== 1) return;
    fired = false;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    timer = setTimeout(() => {
      fired = true;
      opts.onFire?.(startX, startY);
    }, ms);
  }
  function onTouchMove(e: TouchEvent) {
    const t = e.touches[0];
    if (!t) return;
    if (!fired) {
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;
      if (dx * dx + dy * dy > movePx * movePx) {
        if (timer) { clearTimeout(timer); timer = null; }
      }
    } else {
      opts.onMove?.(t.clientX, t.clientY);
    }
  }
  function onTouchEnd() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (fired) opts.onEnd?.();
    fired = false;
  }

  target.addEventListener('touchstart', onTouchStart, { passive: true });
  target.addEventListener('touchmove', onTouchMove, { passive: true });
  target.addEventListener('touchend', onTouchEnd);
  target.addEventListener('touchcancel', onTouchEnd);
  return () => {
    target.removeEventListener('touchstart', onTouchStart);
    target.removeEventListener('touchmove', onTouchMove);
    target.removeEventListener('touchend', onTouchEnd);
    target.removeEventListener('touchcancel', onTouchEnd);
    if (timer) clearTimeout(timer);
  };
}
