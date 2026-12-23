import { useCallback, useRef } from 'react';
import { useScrollProgress } from '../motion/hooks';

const PATH = 'M 96 312 C 100 206, 178 112, 318 94 S 540 104, 612 126';

/** A launch from the ground to orbit, drawn as the reader scrolls past it. */
export function Ascent() {
  const ref = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const craft = useRef<SVGGElement>(null);

  const draw = useCallback((p: number) => {
    const path = line.current;
    if (!path) return;
    path.style.strokeDashoffset = String(1 - p);
    const length = path.getTotalLength();
    const at = path.getPointAtLength(length * p);
    const behind = path.getPointAtLength(Math.max(0, length * p - 2));
    const ahead = path.getPointAtLength(Math.min(length, length * p + 2));
    const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    craft.current?.setAttribute('transform', `translate(${at.x.toFixed(2)} ${at.y.toFixed(2)}) rotate(${angle.toFixed(2)})`);
  }, []);
  useScrollProgress(ref, 0.82, 0.24, draw);

  return (
    <div ref={ref} className="ascent" aria-hidden="true">
      <svg viewBox="0 0 640 380" fill="none">
        <defs>
          <radialGradient id="limb" gradientUnits="userSpaceOnUse" cx="250" cy="1010" r="730">
            <stop offset="0.93" stopColor="#0a1122" />
            <stop offset="0.955" stopColor="#24386b" />
            <stop offset="0.963" stopColor="#8fb0ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#5c70c8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sides" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.18" stopColor="#fff" />
            <stop offset="0.8" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="fade">
            <rect y="262" width="640" height="118" fill="url(#ground)" />
          </mask>
          <mask id="fade-x">
            <rect width="640" height="380" fill="url(#sides)" />
          </mask>
          <linearGradient id="flame" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffc4a0" stopOpacity="0" />
            <stop offset="1" stopColor="#ffe9d6" />
          </linearGradient>
        </defs>
        <g mask="url(#fade-x)">
          <g mask="url(#fade)">
            <circle cx="250" cy="1010" r="730" fill="url(#limb)" />
          </g>
        </g>
        <path d={PATH} className="ascent-plan" pathLength={1} />
        <path ref={line} d={PATH} className="ascent-line" pathLength={1} />
        <g ref={craft} transform="translate(612 126)">
          <rect x="-34" y="-1.4" width="34" height="2.8" rx="1.4" fill="url(#flame)" />
          <circle r="12" fill="#b8ceff" opacity="0.16" />
          <circle r="3.6" fill="#fff" />
        </g>
      </svg>
    </div>
  );
}
