import { useEffect, useLayoutEffect, type RefObject } from 'react';
import { clamp01, ease, onTick, prefersStill, wake } from './ticker';

/**
 * Bring [data-reveal] elements forward as they come into view. The hidden
 * starting state only applies under html.has-motion, which is set here, so the
 * page stays readable if this never runs.
 */
export function useReveal(key: unknown) {
  useLayoutEffect(() => {
    if (prefersStill() || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('has-motion');
    const waiting = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Anything already scrolled past counts as seen.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -9% 0px', threshold: 0 },
    );
    waiting.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key]);
}

/**
 * Report how far an element has travelled through the viewport, eased. 0 when
 * its top reaches `from` (a share of the viewport height), 1 at `to`.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  from: number,
  to: number,
  apply: (progress: number) => void,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersStill()) {
      apply(1);
      return;
    }
    let shown = -1;
    let near = false;
    const target = () => {
      const h = window.innerHeight;
      const root = document.documentElement;
      // The end of the page always counts as arrived.
      if (window.scrollY >= root.scrollHeight - h - 4) return 1;
      return clamp01((h * from - el.getBoundingClientRect().top) / (h * (from - to)));
    };
    const stop = onTick((dt) => {
      if (!near) return false;
      const goal = target();
      if (shown === goal) return false;
      shown = shown < 0 ? goal : ease(shown, goal, 7, dt);
      if (Math.abs(goal - shown) < 0.0008) shown = goal;
      apply(shown);
      return shown !== goal;
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) wake();
      },
      { rootMargin: '20% 0px' },
    );
    observer.observe(el);
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [ref, from, to, apply]);
}

type Tilt = { el: HTMLElement; light: HTMLElement | null; max: number; rx: number; ry: number; x: number; y: number; on: number };

/**
 * Cards inside the container turn a little toward the pointer, and a soft light
 * follows it across them. Mouse only.
 */
export function useCardTilt(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersStill() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const live = new Map<HTMLElement, Tilt>();
    let hot: HTMLElement | null = null;
    let cx = -1;
    let cy = -1;
    let scrolled = false;

    const heat = (card: HTMLElement | null) => {
      hot = card && root.contains(card) ? card : null;
      if (!hot || live.has(hot)) return;
      live.set(hot, {
        el: hot,
        light: hot.querySelector<HTMLElement>('.card-light'),
        max: Number(hot.dataset.tilt) || 2,
        rx: 0,
        ry: 0,
        x: 0,
        y: 0,
        on: 0,
      });
    };

    const stop = onTick((dt) => {
      let busy = false;
      // The page moved under a resting pointer: find the card that is there now.
      if (scrolled) {
        scrolled = false;
        if (cx >= 0) heat(document.elementFromPoint(cx, cy)?.closest<HTMLElement>('[data-tilt]') ?? null);
      }
      for (const [el, t] of live) {
        const active = el === hot;
        let goalX = 0;
        let goalY = 0;
        let drift = 0;
        if (active) {
          const box = el.getBoundingClientRect();
          const x = clamp01((cx - box.left) / box.width) * box.width;
          const y = clamp01((cy - box.top) / box.height) * box.height;
          goalY = (x / box.width - 0.5) * 2 * t.max;
          goalX = (y / box.height - 0.5) * -2 * t.max;
          drift = Math.abs(t.x - x) + Math.abs(t.y - y);
          t.x = t.on < 0.02 ? x : ease(t.x, x, 14, dt);
          t.y = t.on < 0.02 ? y : ease(t.y, y, 14, dt);
        }
        t.rx = ease(t.rx, goalX, 8, dt);
        t.ry = ease(t.ry, goalY, 8, dt);
        t.on = ease(t.on, active ? 1 : 0, 7, dt);
        const resting = Math.abs(t.rx - goalX) + Math.abs(t.ry - goalY) < 0.004;
        if (!active && resting && t.on < 0.01) {
          el.style.transform = '';
          if (t.light) t.light.style.opacity = '0';
          live.delete(el);
          continue;
        }
        el.style.transform = `perspective(1400px) rotateX(${t.rx.toFixed(3)}deg) rotateY(${t.ry.toFixed(3)}deg)`;
        if (t.light) {
          t.light.style.opacity = t.on.toFixed(3);
          t.light.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
        }
        busy ||= !active || !resting || drift > 0.5 || t.on < 0.99;
      }
      return busy;
    });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cx = e.clientX;
      cy = e.clientY;
      heat((e.target as HTMLElement).closest<HTMLElement>('[data-tilt]'));
      wake();
    };
    const onLeave = () => {
      hot = null;
      wake();
    };
    // Follow the pointer everywhere, so scrolling onto a card finds it.
    const onTrack = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cx = e.clientX;
      cy = e.clientY;
    };
    const onScroll = () => {
      scrolled = true;
      wake();
    };
    window.addEventListener('pointermove', onTrack, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    return () => {
      stop();
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointermove', onTrack);
      window.removeEventListener('scroll', onScroll);
      for (const el of live.keys()) el.style.transform = '';
    };
  }, [ref]);
}
