/**
 * ZAARCHIVE aurora backdrop.
 * Renders a drifting, ASCII-glyph aurora on a fixed canvas.
 * - device-pixel-ratio aware
 * - capped grid resolution for low CPU cost
 * - draws a single static frame when prefers-reduced-motion is set
 * - pauses while the tab is hidden
 */

const RAMP = ' .:-=+*#%@';
const GREEN = [117, 230, 177] as const;
const BLUE = [85, 191, 234] as const;
const ICE = [229, 240, 245] as const;

interface Column {
  c1: number;
  w1: number;
  r1: number;
  c2: number;
  w2: number;
  r2: number;
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function mixRgb(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number,
): [number, number, number] {
  const k = clamp01(t);
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function createAurora(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  let cols = 0;
  let rows = 0;
  let stepX = 12;
  let stepY = 15;
  let fontSize = 12;
  let offsetX = 0;
  let width = 0;
  let height = 0;
  let stars = new Uint8Array(0);
  let columns: Column[] = [];
  let rafId = 0;
  let lastDraw = 0;
  let startedAt = performance.now();
  let styleCache = new Map<string, string>();

  function layout(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Cap resolution so the backdrop stays cheap even on large displays.
    stepX = Math.max(9, width / (width < 700 ? 70 : 150));
    stepY = Math.max(11, height / (width < 700 ? 60 : 78));
    cols = Math.ceil(width / stepX) + 1;
    rows = Math.ceil(height / stepY) + 1;
    fontSize = Math.max(9, Math.min(stepY * 0.96, stepX * 1.55));
    offsetX = 0;

    columns = new Array(cols);
    for (let i = 0; i < cols; i += 1) {
      columns[i] = { c1: 0, w1: 0, r1: 0, c2: 0, w2: 0, r2: 0 };
    }

    // Sparse, deterministic star field.
    stars = new Uint8Array(cols * rows);
    let seed = 0x9e3779b9 ^ (cols * 7919 + rows * 104729);
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < stars.length; i += 1) {
      const iy = Math.floor(i / cols);
      const yN = iy / rows;
      if (yN < 0.72 && rand() > 0.9925) stars[i] = 1 + Math.floor(rand() * 2);
    }

    styleCache = new Map();
  }

  function computeColumns(time: number): void {
    for (let ix = 0; ix < cols; ix += 1) {
      const xN = ix / Math.max(1, cols - 1);
      const col = columns[ix];
      // Lower green curtain.
      col.c1 =
        0.195 +
        Math.sin(xN * 4.3 + time * 0.13) * 0.085 +
        Math.sin(xN * 11.2 + time * 0.21 + 0.7) * 0.032;
      col.w1 = 0.135 + Math.sin(xN * 9.1 + time * 0.11) * 0.028;
      col.r1 = 0.6 + 0.4 * Math.sin(xN * 92 + Math.sin(time * 0.33 + xN * 7.5) * 2.2);
      // Higher blue curtain, drifting at a different speed.
      col.c2 =
        0.105 +
        Math.sin(xN * 3.1 - time * 0.1 + 1.8) * 0.07 +
        Math.sin(xN * 8.6 + time * 0.16 + 2.4) * 0.026;
      col.w2 = 0.12 + Math.sin(xN * 7.4 + time * 0.09 + 1.1) * 0.025;
      col.r2 = 0.58 + 0.42 * Math.sin(xN * 74 - time * 0.28 + Math.sin(xN * 6.2 + time * 0.19) * 2);
    }
  }

  function styleFor(greenShare: number, alpha: number, core: number): string {
    const aStep = Math.max(0.05, Math.round(alpha * 20) / 20);
    const mStep = Math.round(greenShare * 10) / 10;
    const cStep = Math.round(core * 10) / 10;
    const key = `${mStep}|${aStep}|${cStep}`;
    const cached = styleCache.get(key);
    if (cached) return cached;

    const curtain = mixRgb(BLUE, GREEN, mStep);
    const color = mixRgb(curtain, ICE, cStep * 0.55);
    const css = `rgba(${color[0]},${color[1]},${color[2]},${aStep})`;
    styleCache.set(key, css);
    return css;
  }

  function draw(time: number): void {
    if (!cols || !rows) return;
    ctx!.clearRect(0, 0, width, height);
    computeColumns(time);

    ctx!.font = `600 ${fontSize.toFixed(1)}px 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, monospace`;
    ctx!.textBaseline = 'top';

    const horizon = Math.max(0.56, Math.min(0.82, (height * 0.62) / Math.max(1, height) + 0.18));

    for (let iy = 0; iy < rows; iy += 1) {
      const yN = iy / Math.max(1, rows - 1);
      if (yN > horizon + 0.14) continue;
      const fadeStart = horizon - 0.2;
      let fade = 1;
      if (yN > fadeStart) {
        const k = clamp01(1 - (yN - fadeStart) / (horizon + 0.14 - fadeStart));
        fade = k * k;
      }
      const py = iy * stepY;
      const rowOffset = iy * cols;

      for (let ix = 0; ix < cols; ix += 1) {
        const col = columns[ix];
        let value = 0;
        let g = 0;
        let b = 0;

        const d1 = (yN - col.c1) / col.w1;
        if (d1 > -2.7 && d1 < 2.7) {
          g = Math.exp(-d1 * d1 * 1.28) * col.r1;
          value += g;
        }
        const d2 = (yN - col.c2) / col.w2;
        if (d2 > -2.7 && d2 < 2.7) {
          b = Math.exp(-d2 * d2 * 1.32) * col.r2;
          value += b;
        }

        let ch = '';
        let alpha = 0;
        let core = 0;
        if (value * fade > 0.055) {
          const v = clamp01((value * fade) / 1.45);
          const shaped = Math.pow(v, 0.72);
          const index = Math.max(1, Math.min(RAMP.length - 1, Math.round(shaped * (RAMP.length - 1))));
          ch = RAMP[index];
          alpha = Math.min(0.62, 0.08 + shaped * 0.58);
          core = clamp01((v - 0.62) / 0.38);
        }

        if (!ch) {
          const star = stars[rowOffset + ix];
          if (star) {
            const twinkle = 0.55 + 0.45 * Math.sin(time * 0.9 + ix * 1.7 + iy * 2.3);
            ctx!.fillStyle = `rgba(229,240,245,${(0.12 + twinkle * 0.2).toFixed(3)})`;
            ctx!.fillText(star === 2 ? '+' : '.', ix * stepX + offsetX, py);
          }
          continue;
        }

        const total = g + b;
        const greenShare = total > 0 ? g / total : 1;
        ctx!.fillStyle = styleFor(greenShare, alpha, core);
        ctx!.fillText(ch, ix * stepX + offsetX, py);
      }
    }
  }

  function frame(now: number): void {
    if (reduced) {
      draw(11.4);
      return;
    }
    // ~11 fps is enough for a slow, calm sky and keeps the CPU quiet.
    if (now - lastDraw > 88) {
      lastDraw = now;
      draw((now - startedAt) / 1000 + 4);
    }
    if (!document.hidden) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = 0;
    }
  }

  function start(): void {
    cancelAnimationFrame(rafId);
    rafId = 0;
    lastDraw = 0;
    if (reduced) {
      draw(11.4);
    } else {
      startedAt = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function refresh(): void {
    layout();
    start();
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(refresh, 140);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!reduced && !rafId) {
      startedAt = performance.now() - Math.max(0, lastDraw - startedAt);
      lastDraw = 0;
      rafId = requestAnimationFrame(frame);
    }
  });

  const onMotionChange = () => {
    reduced = motionQuery.matches;
    refresh();
  };
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (typeof motionQuery.addListener === 'function') {
    motionQuery.addListener(onMotionChange);
  }

  refresh();
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      styleCache = new Map();
      if (reduced) draw(11.4);
    });
  }
}

export function initAurora(): void {
  document.querySelectorAll<HTMLCanvasElement>('canvas[data-aurora]').forEach((canvas) => {
    if (canvas.dataset.auroraReady === 'true') return;
    canvas.dataset.auroraReady = 'true';
    createAurora(canvas);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAurora, { once: true });
} else {
  initAurora();
}
