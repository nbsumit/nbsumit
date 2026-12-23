/**
 * One requestAnimationFrame loop shared by everything that moves below the
 * opening. A subscriber returns true while it still has somewhere to go; when
 * nobody does, the loop stops and costs nothing.
 */
type Tick = (dt: number, now: number) => boolean;

const ticks = new Set<Tick>();
let raf = 0;
let last = 0;

function loop(now: number) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  let busy = false;
  for (const tick of ticks) busy = tick(dt, now) || busy;
  raf = busy ? requestAnimationFrame(loop) : 0;
}

/** Restart the loop after something changed. */
export function wake() {
  if (raf || !ticks.size) return;
  last = performance.now();
  raf = requestAnimationFrame(loop);
}

export function onTick(tick: Tick): () => void {
  ticks.add(tick);
  wake();
  return () => {
    ticks.delete(tick);
  };
}

/** Frame-rate independent easing toward a target. */
export const ease = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-dt * rate));

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
