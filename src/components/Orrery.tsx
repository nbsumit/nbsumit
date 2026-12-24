import { useEffect, useRef, type CSSProperties } from 'react';
import { GROUPS, PROJECTS, type GroupId } from '../data/projects';
import { ease, onTick, prefersStill, wake } from '../motion/ticker';
import { isPaused } from '../motion/pause';
import { MotionToggle } from './MotionToggle';
import { Mark } from './Nav';

type Shape = { flat: number; rings: Record<GroupId, number> };

/** Ring radii as a share of the width, and how flat the rings lie. Narrower
 *  screens get a wider inner ring, to keep the names clear of the mark, and
 *  phones a rounder system without names. */
const shapeFor = (width: number): Shape => {
  if (width < 640) return { flat: 0.44, rings: { software: 0.2, venture: 0.325, education: 0.45 } };
  if (width < 1000) return { flat: 0.33, rings: { software: 0.215, venture: 0.325, education: 0.43 } };
  return { flat: 0.31, rings: { software: 0.165, venture: 0.295, education: 0.43 } };
};
const LEAN = (-5 * Math.PI) / 180;
/** Every body turns together, so the labels never run into each other. */
const START: Record<string, number> = {
  orbis: 0.35,
  orbis3d: 2.44,
  'orbis-studio': 4.54,
  bittyfy: 1.95,
  applyready: 5.09,
  ekpanna: 0.95,
  'gate-cs-mastery': 2.52,
  'gate-da-mastery': 4.09,
  'gate-ce-mastery': 5.66,
};
const SPEED = 0.05;

/**
 * The projects as a small system around the mark: one ring for each kind of
 * work. Each body is a link to its project below. It turns slowly, faster while
 * the page scrolls, and holds still under the pointer or keyboard focus.
 */
type Props = {
  filter: 'all' | GroupId;
  /** Called for a project the current filter has hidden. */
  onHidden: (id: string) => void;
};

export function Orrery({ filter, onHidden }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    const map = root?.querySelector('svg');
    if (!root || !map) return;
    const bodies = Array.from(root.querySelectorAll<HTMLElement>('.body')).map((el) => ({
      el,
      dot: el.querySelector<HTMLElement>('.body-dot'),
      group: el.dataset.group as GroupId,
      start: START[el.dataset.id ?? ''] ?? 0,
      front: -1,
    }));
    const still = prefersStill();
    let width = 0;
    let shape = shapeFor(1000);
    let turn = 0;
    let rate = SPEED;
    let over = false;
    let focused = false;
    let visible = false;
    let lastScroll = window.scrollY;

    const place = () => {
      for (const b of bodies) {
        const a = b.start + turn;
        const x = Math.cos(a) * shape.rings[b.group] * width;
        const y = Math.sin(a) * shape.rings[b.group] * width * shape.flat;
        const depth = (Math.sin(a) + 1) / 2;
        const sx = x * Math.cos(LEAN) - y * Math.sin(LEAN);
        const sy = x * Math.sin(LEAN) + y * Math.cos(LEAN);
        b.el.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0)`;
        if (b.dot) b.dot.style.transform = `scale(${(0.72 + depth * 0.5).toFixed(3)})`;
        const front = depth > 0.5 ? 1 : 0;
        if (front !== b.front) {
          b.front = front;
          b.el.style.zIndex = front ? '3' : '1';
        }
      }
    };
    const measure = () => {
      if (root.clientWidth === width || !root.clientWidth) return;
      width = root.clientWidth;
      shape = shapeFor(width);
      map.setAttribute('viewBox', `${-width / 2} ${-width / 4} ${width} ${width / 2}`);
      map.querySelectorAll<SVGEllipseElement>('ellipse').forEach((ring) => {
        const rx = shape.rings[ring.dataset.group as GroupId] * width;
        ring.setAttribute('rx', rx.toFixed(1));
        ring.setAttribute('ry', (rx * shape.flat).toFixed(1));
      });
      place();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(root);
    if (still) return () => resize.disconnect();

    const stop = onTick((dt) => {
      if (!visible) return false;
      const paused = isPaused();
      const held = over || focused;
      const y = window.scrollY;
      const push = Math.min(0.6, Math.abs(y - lastScroll) * 0.012);
      lastScroll = y;
      rate = ease(rate, held ? 0 : (paused ? 0 : SPEED) + push, held || paused ? 9 : 3, dt);
      turn += rate * dt;
      place();
      return !paused || rate > 0.001;
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastScroll = window.scrollY;
      if (visible) wake();
    });
    observer.observe(root);
    // Hold still under a mouse on any project, and for keyboard focus.
    // A tap must not hold it: touch never says when the finger's hover ended.
    const onOver = (e: PointerEvent) => {
      over = e.pointerType === 'mouse' && !!(e.target as HTMLElement).closest('.body');
    };
    const onLeave = () => {
      over = false;
    };
    const onFocus = () => {
      focused = !!root.querySelector('.body:focus-visible');
    };
    const onBlur = () => {
      focused = false;
    };
    root.addEventListener('pointerover', onOver);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocus);
    root.addEventListener('focusout', onBlur);
    // Scrolling still turns a paused system by hand, so it has to wake the loop.
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      stop();
      resize.disconnect();
      observer.disconnect();
      root.removeEventListener('pointerover', onOver);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusout', onBlur);
      window.removeEventListener('scroll', wake);
    };
  }, []);

  return (
    <nav ref={ref} className="orrery" aria-label="Projects at a glance" data-reveal="">
      <svg className="orrery-rings" aria-hidden="true">
        <g transform="rotate(-5)">
          {GROUPS.map((group) => (
            <ellipse
              key={group.id}
              data-group={group.id}
              className={filter === 'all' || filter === group.id ? 'orrery-ring is-lit' : 'orrery-ring'}
            />
          ))}
        </g>
      </svg>
      <span className="orrery-sun" aria-hidden="true">
        <Mark />
      </span>
      <ul>
        {PROJECTS.map((project) => {
          const shown = filter === 'all' || filter === project.group;
          return (
          <li key={project.id}>
            <a
              className={shown ? 'body' : 'body is-dim'}
              href={`#${project.id}`}
              onClick={(e) => {
                if (shown) return;
                e.preventDefault();
                onHidden(project.id);
              }}
              data-id={project.id}
              data-group={project.group}
              style={{ '--glow': project.accent } as CSSProperties}
            >
              <span className="body-dot" aria-hidden="true" />
              <span className="body-name">{project.name}</span>
            </a>
          </li>
          );
        })}
      </ul>
      <MotionToggle />
    </nav>
  );
}
