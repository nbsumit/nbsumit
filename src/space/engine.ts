/**
 * Canvas space engine: a 3D starfield flying toward the viewer over a seeded
 * deep field with a faint galactic band and a few bright stars, plus shooting
 * stars and pointer stardust. Speed is eased so the page can open at
 * lightspeed, settle into a slow cruise, and jump again on demand.
 *
 * It draws the sky behind the whole page, on three canvases:
 *  - deep: painted once, then only moved with a compositor transform
 *  - sky:  the moving stars, redrawn every frame
 *  - dust: the pointer's stardust, above the content, drawn only while it exists
 * Scrolling pans the stars by depth and stretches them a little.
 */

type Star = {
  x: number;
  y: number;
  z: number;
  size: number;
  tint: number;
  phase: number;
  rate: number;
};

type Hero = {
  x: number;
  y: number;
  sprite: HTMLCanvasElement;
  size: number;
  phase: number;
  rate: number;
};

type Meteor = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  len: number;
};

type Mote = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  tint: number;
  glow: number;
};

export type FrameInfo = {
  /** Smoothed look offset in [-1, 1]. */
  px: number;
  py: number;
  /** 0 at cruise, 1 at lightspeed. */
  warp: number;
  /** 0 to 1 while the mark is held. */
  charge: number;
  /** Smoothed pointer proximity to the mark, 0 far to 1 on it. */
  near: number;
  /** Smoothed scroll position in pixels. */
  scroll: number;
  /** 0 over the opening, 1 once the page content has taken over. */
  calm: number;
  /** 0 at the top of the page, 1 at the end. */
  progress: number;
};

export type SpaceEngine = {
  /** Leave lightspeed and settle into cruise. */
  arrive: () => void;
  /** Jump to lightspeed for a while. Power above 1 goes past lightspeed. */
  jump: (ms?: number, power?: number) => void;
  /** Hold the mark to charge a jump; releasing jumps and returns the charge. */
  hold: (active: boolean) => number;
  /** Throttle: positive amounts accelerate, decaying back to cruise. */
  nudge: (amount: number) => void;
  /** Normalised look target in [-1, 1]. */
  look: (x: number, y: number) => void;
  /** Pointer proximity to the mark, 0 far to 1 on it. */
  focus: (near: number) => void;
  /** Lay stardust along the path from the last trail point to this one. */
  trail: (x: number, y: number) => void;
  /** Forget the last trail point, so the next one starts a new path. */
  lift: () => void;
  /** Scatter sparks at a screen point. Touch sparks are bigger. */
  burst: (x: number, y: number, touch?: boolean) => void;
  /** Stop what moves by itself. Whatever a visitor does (jump, throttle, stardust,
   *  parallax, scroll) still plays, and then the sky comes to rest. */
  pause: (on: boolean) => void;
  /** Longest scroll distance of the page, for placing the deep field. */
  extent: (max: number) => void;
  destroy: () => void;
};

type Layers = {
  sky: HTMLCanvasElement;
  deep: HTMLCanvasElement;
  dust: HTMLCanvasElement;
};

type Options = {
  reducedMotion: boolean;
  /** Start already cruising, when the intro is skipped for a deep link. */
  settled?: boolean;
  onFrame?: (info: FrameInfo) => void;
  /** Called when the engine steps quality down: 0 full, 1 lighter, 2 lightest. */
  onQuality?: (level: number) => void;
};

const CRUISE = 0.03;
const LIGHTSPEED = 1.7;
const SKY_SEED = 0x5eed;
/** The deep sky is generated on a fixed field around the viewport centre, so
 *  the same stars sit in the same places whatever the window size. */
const FIELD = 2400;
const TINTS = [
  [236, 240, 246],
  [176, 198, 255],
  [255, 228, 200],
] as const;
const ICE = TINTS[1];
const EMBER = [255, 196, 160] as const;
const TINT_CSS = TINTS.map((c) => `rgb(${c[0]},${c[1]},${c[2]})`);
/** Overscan around the deep field, and how far it travels over the whole page. */
const PAD = 16;
const TRAVEL = 150;
/** Share of a scroll that the farthest stars follow. Nearer ones follow more. */
const PAN = 0.075;
/** Pixel-ratio ceiling and star density of the moving stars at each quality step. */
const MAX_DPR = [2, 1.5, 1];
const DENSITY = [1, 0.75, 0.5];

/** Small deterministic PRNG so the deep sky is the same on every visit and resize. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rgba = (c: readonly number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;
const rgb = (r: number, g: number, b: number, a: number) =>
  `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a.toFixed(3)})`;

/** A bright star with a soft glow and diffraction spikes, pre-rendered once. */
function makeHeroSprite(size: number, tint: readonly number[], diagonals: boolean, dpr: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(size * dpr);
  c.height = Math.ceil(size * dpr);
  const g = c.getContext('2d');
  if (!g) return c;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const m = size / 2;
  const glow = g.createRadialGradient(m, m, 0, m, m, m);
  glow.addColorStop(0, rgba(tint, 0.95));
  glow.addColorStop(0.08, rgba(tint, 0.42));
  glow.addColorStop(0.3, rgba(tint, 0.08));
  glow.addColorStop(1, rgba(tint, 0));
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);

  const spike = (angle: number, len: number, alpha: number, width: number) => {
    const ex = m + Math.cos(angle) * len;
    const ey = m + Math.sin(angle) * len;
    const grad = g.createLinearGradient(m, m, ex, ey);
    grad.addColorStop(0, rgba(tint, alpha));
    grad.addColorStop(1, rgba(tint, 0));
    g.strokeStyle = grad;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(m, m);
    g.lineTo(ex, ey);
    g.stroke();
  };
  for (let i = 0; i < 4; i++) spike((i * Math.PI) / 2, m * 0.96, 0.6, 0.9);
  if (diagonals) for (let i = 0; i < 4; i++) spike((i * Math.PI) / 2 + Math.PI / 4, m * 0.5, 0.3, 0.7);

  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(m, m, 1.3, 0, Math.PI * 2);
  g.fill();
  return c;
}

/** A soft round grain of light. Drawn scaled, so one per tint is enough. */
function makeGlowSprite(tint: readonly number[]) {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const g = c.getContext('2d');
  if (!g) return c;
  const glow = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  glow.addColorStop(0, 'rgba(255,255,255,1)');
  glow.addColorStop(0.16, rgba(tint, 0.9));
  glow.addColorStop(0.42, rgba(tint, 0.2));
  glow.addColorStop(1, rgba(tint, 0));
  g.fillStyle = glow;
  g.fillRect(0, 0, 48, 48);
  return c;
}

export function createSpace({ sky: canvas, deep, dust }: Layers, opts: Options): SpaceEngine {
  const context = canvas.getContext('2d');
  const dustContext = dust.getContext('2d');
  if (!context || !dustContext) {
    return {
      arrive() {},
      jump() {},
      hold() {
        return 0;
      },
      nudge() {},
      look() {},
      focus() {},
      trail() {},
      lift() {},
      burst() {},
      pause() {},
      extent() {},
      destroy() {},
    };
  }
  const ctx = context;
  const dustCtx = dustContext;
  const deepCtx = deep.getContext('2d');
  const grains = TINTS.map(makeGlowSprite);

  let w = 0;
  let h = 0;
  let dpr = 1;
  let focal = 1;
  let stars: Star[] = [];
  let heroes: Hero[] = [];
  const meteors: Meteor[] = [];
  const motes: Mote[] = [];

  const settled = !!opts.settled;
  let speed = opts.reducedMotion ? 0 : settled ? CRUISE : LIGHTSPEED;
  let target = speed;
  let warpUntil = opts.reducedMotion || settled ? 0 : Number.POSITIVE_INFINITY;
  let arrived = opts.reducedMotion || settled;
  let holding = false;
  let holdStart = 0;
  let charge = 0;
  let boost = 0;
  let nextMeteor = 0;
  let px = 0;
  let py = 0;
  let tx = 0;
  let ty = 0;
  // The pointer is eased twice, so the sky leans into a move instead of jerking.
  let mx = 0;
  let my = 0;
  let cyScreen = 0;
  let maxScroll = 0;
  let maxShown = 0;
  const still = opts.reducedMotion;
  let paused = false;
  // Twinkle and shooting stars keep their own time, so a pause never skips them.
  let clock = performance.now() / 1000;
  let rawScroll = window.scrollY;
  let scroll = rawScroll;
  let scrollV = 0;
  let trailX = -1;
  let trailY = -1;
  let dustDirty = false;
  let deepShown = -1;
  let deepW = 0;
  let deepH = 0;
  let deepDpr = 0;
  let near = 0;
  let nearTarget = 0;
  let last = performance.now();
  let raf = 0;
  let alive = true;
  let dprQuery: MediaQueryList | null = null;

  // Adaptive quality: step down if frames are consistently slow at cruise.
  // The caller drops its expensive layers; we also thin the field a little.
  let baseCount = 0;
  let level = 0;
  let frameEma = 16;
  let probe = 0;
  let quickest = 1000;
  let starCount = 0;
  const applyQuality = () => {
    // A thinner field is reached by retiring stars as they leave the view.
    starCount = Math.max(110, Math.round(baseCount * DENSITY[level]));
    while (stars.length < starCount) {
      const star = {} as Star;
      spawn(star, true);
      stars.push(star);
    }
  };

  const spawn = (star: Star, fresh: boolean) => {
    star.x = (Math.random() * 2 - 1) * 1.25;
    star.y = (Math.random() * 2 - 1) * 1.25;
    star.z = fresh ? 0.05 + Math.random() * 0.95 : 1;
    const roll = Math.random();
    star.tint = roll < 0.12 ? 1 : roll < 0.18 ? 2 : 0;
    star.size = Math.random() < 0.05 ? 1.25 + Math.random() * 0.6 : 0.45 + Math.random() * 0.6;
    star.phase = Math.random() * Math.PI * 2;
    star.rate = 0.6 + Math.random() * 2.2;
  };

  const paintDeep = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DPR[0]);
    if (!deepCtx || (deepW === w && deepH === h && deepDpr === ratio)) return;
    deepW = w;
    deepH = h;
    deepDpr = ratio;
    const rand = mulberry32(SKY_SEED);
    const dw = w + PAD * 2;
    const dh = h + PAD * 2 + TRAVEL;
    // Everything is placed around the centre of the opening view.
    const mid = PAD + h / 2;
    deep.style.width = `${dw}px`;
    deep.style.height = `${dh}px`;
    deep.width = Math.floor(dw * ratio);
    deep.height = Math.floor(dh * ratio);
    deepCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
    deepCtx.clearRect(0, 0, dw, dh);

    // A faint galactic band running diagonally behind everything.
    const diag = Math.hypot(dw, dh);
    const angle = -0.42;
    const sigma = Math.max(dw, h) * 0.14;
    const bandAt = (x: number, y: number) =>
      -(x - dw / 2) * Math.sin(angle) + (y - mid) * Math.cos(angle);
    deepCtx.save();
    deepCtx.translate(dw / 2, mid);
    deepCtx.rotate(angle);
    const band = deepCtx.createLinearGradient(0, -sigma * 2.2, 0, sigma * 2.2);
    band.addColorStop(0, rgba(ICE, 0));
    band.addColorStop(0.5, rgba(ICE, 0.05));
    band.addColorStop(1, rgba(ICE, 0));
    deepCtx.fillStyle = band;
    deepCtx.fillRect(-diag, -sigma * 2.2, diag * 2, sigma * 4.4);
    deepCtx.restore();

    // Dust tier: positions on the fixed field, drawn where they land on screen.
    const field = Math.max(FIELD, dw, dh);
    const count = Math.round((field * field) / 2200);
    const minDot = ratio >= 2 ? 0.6 : 1;
    for (let i = 0; i < count; i++) {
      const x = dw / 2 + (rand() - 0.5) * field;
      const y = mid + (rand() - 0.5) * field;
      const roll = rand();
      const tintRoll = rand();
      const bright = rand();
      const big = rand();
      if (x < 0 || y < 0 || x > dw || y > dh) continue;
      const inBand = Math.exp(-((bandAt(x, y) / sigma) ** 2));
      if (roll > 0.28 + 0.72 * inBand) continue;
      const tint = TINTS[tintRoll < 0.15 ? 1 : tintRoll < 0.23 ? 2 : 0];
      const a = 0.07 + bright ** 3 * (0.45 + inBand * 0.2);
      deepCtx.fillStyle = rgba(tint, a);
      const s = big < 0.96 ? minDot : 1.3;
      deepCtx.fillRect(x, y, s, s);
    }

    // Hero stars: a handful of bright ones, kept clear of the mark. Candidates
    // come in a fixed order so a resize keeps the same stars where they were.
    heroes = [];
    const clear = Math.min(w, h) * 0.46;
    for (let i = 0; i < 160 && heroes.length < 9; i++) {
      const x = dw / 2 + (rand() - 0.5) * field;
      const y = mid + (rand() - 0.5) * field;
      const sizeRoll = rand();
      const roll = rand();
      const phase = rand() * Math.PI * 2;
      const rate = 0.25 + rand() * 0.5;
      if (x < PAD + 20 || y < PAD + 20 || x > dw - PAD - 20 || y > dh - PAD - 20) continue;
      if (Math.hypot(x - dw / 2, y - mid) < clear) continue;
      if (heroes.some((o) => Math.hypot(o.x - x, o.y - y) < Math.min(w, h) * 0.18)) continue;
      const big = heroes.length < 2;
      const size = big ? 46 + sizeRoll * 18 : 22 + sizeRoll * 16;
      const tint = roll < 0.45 ? TINTS[0] : roll < 0.85 ? ICE : TINTS[2];
      heroes.push({ x, y, size, sprite: makeHeroSprite(size, tint, big, ratio), phase, rate });
    }
  };

  const resize = () => {
    // The layers are sized in CSS to the largest viewport, so a phone's address
    // bar sliding away while scrolling never repaints the sky.
    const nextW = canvas.clientWidth || window.innerWidth;
    const nextH = canvas.clientHeight || window.innerHeight;
    const nextDpr = Math.min(window.devicePixelRatio || 1, MAX_DPR[level]);
    if (nextW === w && nextH === h && nextDpr === dpr) return;
    w = nextW;
    h = nextH;
    dpr = nextDpr;
    cyScreen = Math.min(h, window.innerHeight) / 2;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Stardust is all soft edges, so one pixel per pixel is plenty.
    dust.width = Math.floor(w);
    dust.height = Math.floor(h);
    focal = Math.max(w, h) * 0.5;
    baseCount = Math.max(170, Math.min(640, Math.round((w * h) / 3300)));
    applyQuality();
    paintDeep();
    // Catch a move to a screen with a different pixel ratio.
    dprQuery?.removeEventListener('change', resize);
    dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    dprQuery.addEventListener('change', resize);
    wake();
  };

  const launchMeteor = () => {
    const fromLeft = Math.random() < 0.5;
    const angle = (fromLeft ? 0.18 : Math.PI - 0.18) + (Math.random() - 0.5) * 0.35;
    const v = 700 + Math.random() * 500;
    meteors.push({
      x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
      y: Math.random() * h * 0.45,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v * 0.9 + 140,
      life: 0,
      max: 0.7 + Math.random() * 0.5,
      len: 90 + Math.random() * 120,
    });
  };

  const frame = (now: number) => {
    const dtMs = now - last;
    const dt = Math.min(0.05, Math.max(0, dtMs / 1000));
    last = now;
    if (!paused) clock += dt;
    const t = clock;

    // Scroll: read once per frame, eased so wheel steps become one long glide.
    const y = window.scrollY;
    const rawDelta = y - rawScroll;
    rawScroll = y;
    const before = scroll;
    if (still || Math.abs(y - scroll) > h * 4) scroll = y;
    else scroll += (y - scroll) * (1 - Math.exp(-dt * 11));
    const panned = Math.abs(scroll - before) > h * 2 ? 0 : scroll - before;
    scrollV += ((dt > 0 ? panned / dt : 0) - scrollV) * (1 - Math.exp(-dt * 14));
    const c0 = Math.max(0, Math.min(1, (scroll / h - 0.15) / 0.7));
    const calm = c0 * c0 * (3 - 2 * c0);
    // The page can change length, when a filter hides projects. Drift there too.
    if (still) maxShown = maxScroll;
    else maxShown += (maxScroll - maxShown) * (1 - Math.exp(-dt * 3));
    const progress = Math.max(0, Math.min(1, scroll / Math.max(1, maxShown)));

    const rest = paused ? 0 : CRUISE;
    if (!still) {
      if (holding) {
        const k = Math.min(1, (now - holdStart) / 1700);
        charge = 1 - (1 - k) ** 2;
      } else {
        charge *= Math.exp(-dt * 7);
      }
      boost *= Math.exp(-dt * 1.4);
      if (now > warpUntil) target = rest;
      let goal = target;
      if (holding) goal = Math.max(goal, rest + charge * 0.4 * (LIGHTSPEED - CRUISE));
      goal = Math.max(goal, rest + Math.max(0, boost) * 0.85 * (LIGHTSPEED - CRUISE));
      // Moving through the page also moves you forward, a little.
      if (!paused) goal = Math.max(goal, CRUISE + Math.min(0.11, Math.abs(scrollV) / 26000) * (LIGHTSPEED - CRUISE));
      // Coming to rest on a pause is quicker than drifting out of a jump.
      const ease = goal > speed ? 5 : paused && speed < CRUISE * 2 ? 6 : arrived ? 1.6 : 2.4;
      speed += (goal - speed) * (1 - Math.exp(-dt * ease));
    }
    const lean = 1 - Math.exp(-dt * 7.5);
    mx += (tx - mx) * lean;
    my += (ty - my) * lean;
    px += (mx - px) * lean;
    py += (my - py) * lean;
    near += (nearTarget - near) * (1 - Math.exp(-dt * 5));
    const intensity = Math.max(0, (speed - CRUISE) / (LIGHTSPEED - CRUISE));
    const warp = Math.min(1, intensity);
    opts.onFrame?.({ px, py, warp, charge, near, scroll, calm, progress });

    // Measure only while cruising, and only step down.
    if (arrived && !paused && warp < 0.05 && !holding && level < 2 && dtMs < 100) {
      frameEma += (dtMs - frameEma) * 0.04;
      if (dtMs > 4) quickest = Math.min(quickest, dtMs);
      probe += dt;
      // A steady rate, even a low one, is the screen or a power saver, not strain.
      // Strain shows as frames much slower than the quickest, or very slow ones.
      const strained = frameEma > 38 || (frameEma > 23 && frameEma > quickest * 1.35);
      if (probe > 2.5 && !strained) {
        probe = 0;
        quickest = 1000;
      } else if (probe > 2.5) {
        level++;
        probe = 0;
        quickest = 1000;
        frameEma = 16;
        applyQuality();
        resize();
        opts.onQuality?.(level);
      }
    }

    ctx.clearRect(0, 0, w, h);

    // Deep field and hero stars: barely move, give the sky its density.
    const deepAlpha = 1 - warp * 0.7;
    const deepY = -progress * TRAVEL;
    deep.style.transform = `translate3d(${(px * -7 - PAD).toFixed(2)}px, ${(py * -7 - PAD + deepY).toFixed(2)}px, 0)`;
    if (Math.abs(deepAlpha - deepShown) > 0.004) {
      deepShown = deepAlpha;
      deep.style.opacity = deepAlpha.toFixed(3);
    }
    for (const hero of heroes) {
      const s = hero.size;
      ctx.globalAlpha = deepAlpha * (0.7 + 0.3 * Math.sin(t * hero.rate + hero.phase));
      ctx.drawImage(hero.sprite, hero.x - PAD + px * -9 - s / 2, hero.y - PAD + py * -9 + deepY - s / 2, s, s);
    }
    ctx.globalAlpha = 1;

    const cx = w / 2;
    // Glide the vanishing point if the visible height changes under us.
    cyScreen += (Math.min(h, window.innerHeight) / 2 - cyScreen) * (1 - Math.exp(-dt * 3));
    const cy = cyScreen;
    const f = focal * (1 - 0.1 * Math.min(1.4, intensity));
    const trail = 0.012 + warp * 0.05;
    const shift = warp * 0.55;
    const steady = Math.min(1, warp / 0.2);
    const edgeScale = 1 / (0.5 * Math.max(w, h));
    const pan = (panned * PAN) / f;
    const smear = scrollV * PAN * 0.02;
    ctx.lineCap = 'round';

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.z -= speed * dt;
      s.y -= pan;
      let sx = cx + (s.x / s.z) * f;
      let sy = cy + (s.y / s.z) * f;
      // A star panned off one edge comes back on the other, so a long scroll
      // never thins the field.
      if (s.z > 0.12 && sx > -60 && sx < w + 60) {
        if (sy < -60 && scrollV > 40) {
          s.y += ((h + 110) * s.z) / f;
          sy += h + 110;
        } else if (sy > h + 60 && scrollV < -40) {
          s.y -= ((h + 110) * s.z) / f;
          sy -= h + 110;
        }
      }
      if (s.z <= 0.035 || sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) {
        if (stars.length > starCount) {
          stars[i] = stars[stars.length - 1];
          stars.pop();
        } else {
          spawn(s, false);
        }
        continue;
      }
      const depth = 1 - s.z;
      sx -= px * 26 * depth;
      sy -= py * 26 * depth;
      const base = TINTS[s.tint];
      let cr = base[0];
      let cg = base[1];
      let cb = base[2];
      if (shift > 0.02) {
        // Doppler: the centre blue-shifts, the edges warm, as we approach lightspeed.
        const edge = Math.min(1, Math.hypot(sx - cx, sy - cy) * edgeScale);
        const to = edge < 0.4 ? ICE : EMBER;
        cr += (to[0] - cr) * shift;
        cg += (to[1] - cg) * shift;
        cb += (to[2] - cb) * shift;
      }
      // Twinkle fades out smoothly as the streaks take over.
      const twinkle = 0.72 + 0.28 * Math.sin(t * s.rate + s.phase);
      const alpha = Math.min(1, 0.1 + depth * depth * 1.4) * (twinkle + (1 - twinkle) * steady);
      const r = s.size * (0.35 + depth * 1.5);

      const bz = s.z + speed * trail;
      const bx = cx + (s.x / bz) * f - px * 26 * (1 - bz);
      const by = cy + (s.y / bz) * f - py * 26 * (1 - bz) + smear / bz;
      const dx = sx - bx;
      const dy = sy - by;

      if (dx * dx + dy * dy > r * r * 4) {
        const ink = shift > 0.02 ? rgb(cr, cg, cb, 1) : TINT_CSS[s.tint];
        ctx.globalAlpha = alpha * 0.45;
        ctx.strokeStyle = ink;
        ctx.lineWidth = Math.max(0.6, r * 1.3);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(sx, sy);
        ctx.stroke();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.5, r * 0.8), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = alpha;
        ctx.fillStyle = shift > 0.02 ? rgb(cr, cg, cb, 1) : TINT_CSS[s.tint];
        if (r < 0.9) {
          ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.globalAlpha = 1;

    // Shooting stars, only once we are cruising.
    if (!still && !paused && arrived && warp < 0.05) {
      if (nextMeteor === 0) nextMeteor = t + 3 + Math.random() * 3;
      if (t > nextMeteor) {
        launchMeteor();
        nextMeteor = t + 5 + Math.random() * 7;
      }
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const k = m.life / m.max;
      if (k >= 1) {
        meteors.splice(i, 1);
        continue;
      }
      const fade = Math.sin(Math.PI * k);
      const mag = Math.hypot(m.vx, m.vy);
      const ex = m.x - (m.vx / mag) * m.len;
      const ey = m.y - (m.vy / mag) * m.len;
      const grad = ctx.createLinearGradient(ex, ey, m.x, m.y);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(1, `rgba(235,242,255,${(0.75 * fade).toFixed(3)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stardust left by the pointer. It rides along when the page scrolls.
    if (motes.length || dustDirty) {
      dustCtx.clearRect(0, 0, w, h);
      if (dustDirty !== motes.length > 0) {
        dustDirty = motes.length > 0;
        dust.style.display = dustDirty ? 'block' : 'none';
      }
      dustCtx.globalCompositeOperation = 'lighter';
      const drag = Math.exp(-dt * 2.1);
      for (let i = motes.length - 1; i >= 0; i--) {
        const p = motes[i];
        p.life += dt;
        const k = p.life / p.max;
        if (k >= 1) {
          motes[i] = motes[motes.length - 1];
          motes.pop();
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt - rawDelta;
        p.vx *= drag;
        p.vy *= drag;
        const ease = 1 - k;
        const size = p.r * 9 * (0.35 + 0.65 * ease);
        dustCtx.globalAlpha = Math.min(1, k * 9) * ease * ease * p.glow;
        dustCtx.drawImage(grains[p.tint], p.x - size / 2, p.y - size / 2, size, size);
      }
      dustCtx.globalAlpha = 1;
      dustCtx.globalCompositeOperation = 'source-over';
    }

    // While paused, run only until the last thing the visitor did has played out.
    const unsettled = () =>
      holding ||
      now < warpUntil ||
      charge > 0.002 ||
      Math.abs(boost) > 0.004 ||
      speed > CRUISE * 0.01 ||
      Math.abs(tx - px) + Math.abs(ty - py) + Math.abs(nearTarget - near) > 0.004 ||
      Math.abs(rawScroll - scroll) + Math.abs(maxScroll - maxShown) > 0.5 ||
      Math.abs(scrollV) > 4;
    const moving = motes.length || meteors.length || (!still && (!paused || unsettled()));
    raf = alive && !document.hidden && moving ? requestAnimationFrame(frame) : 0;
  };

  const wake = () => {
    if (!raf && alive && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else {
      wake();
    }
  };

  const addMote = (x: number, y: number, spread: number, size: number, offset = 0, glow = 0.9): Mote | null => {
    if (motes.length > 240) return null;
    const a = Math.random() * Math.PI * 2;
    const v = (0.3 + Math.random() * 0.7) * spread;
    const mote: Mote = {
      x: x + Math.cos(a) * offset,
      y: y + Math.sin(a) * offset,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0,
      max: 0.6 + Math.random() * 0.8,
      r: size * (0.6 + Math.random() * 0.8),
      tint: Math.random() < 0.4 ? 1 : 0,
      glow,
    };
    motes.push(mote);
    return mote;
  };

  const jump = (ms = 1100, power = 1) => {
    if (still) return;
    target = LIGHTSPEED * power;
    warpUntil = performance.now() + ms;
    wake();
  };

  resize();
  window.addEventListener('resize', resize);
  // Only matters while at rest: otherwise the loop is already running.
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  wake();

  return {
    arrive() {
      arrived = true;
      warpUntil = performance.now();
    },
    jump,
    hold(active) {
      if (still) return 0;
      if (active) {
        if (!holding) {
          holding = true;
          holdStart = performance.now();
          wake();
        }
        return charge;
      }
      if (!holding) return 0;
      holding = false;
      const c = charge;
      jump(900 + c * 1500, 1 + c * 0.45);
      return c;
    },
    nudge(amount) {
      if (still) return;
      boost = Math.max(-0.2, Math.min(1, boost + amount));
      wake();
    },
    look(x, y) {
      tx = x;
      ty = y;
      if (!still) wake();
    },
    focus(value) {
      nearTarget = Math.max(0, Math.min(1, value));
      if (!still) wake();
    },
    trail(x, y) {
      if (still) return;
      const dx = x - trailX;
      const dy = y - trailY;
      const dist = Math.hypot(dx, dy);
      if (trailX < 0 || dist > 400) {
        trailX = x;
        trailY = y;
        return;
      }
      // Quieter over the content than over the opening, so text stays readable.
      const over = Math.min(1, rawScroll / h);
      const step = 11 + over * 11;
      if (dist < step) return;
      const n = Math.min(9, Math.floor(dist / step));
      for (let i = 1; i <= n; i++) {
        const k = i / n;
        const mote = addMote(trailX + dx * k, trailY + dy * k, 30, 1.25, 2, 0.8 - over * 0.32);
        if (!mote) break;
        mote.vx += dx * 0.9;
        mote.vy += dy * 0.9;
      }
      trailX = x;
      trailY = y;
      wake();
    },
    lift() {
      trailX = -1;
      trailY = -1;
    },
    burst(x, y, touch = false) {
      if (still) return;
      const n = touch ? 28 : 16;
      for (let i = 0; i < n; i++) addMote(x, y, touch ? 220 : 150, touch ? 2 : 1.5, touch ? 14 : 4);
      wake();
    },
    pause(on) {
      paused = on;
      if (on) meteors.length = 0;
      wake();
    },
    extent(max) {
      if (!maxScroll) maxShown = max;
      maxScroll = Math.max(1, max);
      wake();
    },
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', onVisibility);
      dprQuery?.removeEventListener('change', resize);
    },
  };
}
