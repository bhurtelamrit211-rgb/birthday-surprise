import { useEffect, useRef } from 'react';

interface BloomingTreeSceneProps {
  onComplete: () => void;
}

interface Branch {
  x0: number;
  y0: number;
  cx: number;
  cy: number;
  x1: number;
  y1: number;
  startWidth: number;
  endWidth: number;
  depth: number;
}

interface LeafItem {
  x: number;
  y: number;
  angle: number;
  size: number;
  spriteIdx: number;
  delay: number;
  swayPhase: number;
}

interface FlowerItem {
  x: number;
  y: number;
  size: number;
  rotation: number;
  spriteIdx: number;
  delay: number;
  layer: 'back' | 'front';
  swayPhase: number;
}

interface FallingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  flip: number;
  flipSpeed: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  alpha: number;
}

function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuint(t: number) {
  return 1 - Math.pow(1 - t, 5);
}

function easeInOutSine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeSoftBloom(t: number) {
  // Smooth organic unfurl with a whisper of springy lift (no harsh pop)
  const k = clamp(t);
  return 1 - Math.pow(1 - k, 3) * Math.cos(k * Math.PI * 0.45);
}

function lerpRgb(c1: [number, number, number], c2: [number, number, number], t: number) {
  const k = clamp(t);
  return `rgb(${Math.round(lerp(c1[0], c2[0], k))}, ${Math.round(
    lerp(c1[1], c2[1], k),
  )}, ${Math.round(lerp(c1[2], c2[2], k))})`;
}

/** Pre-render crisp sakura blossom sprites once to offscreen canvases for buttery 60fps rendering */
function createFlowerSprite(petalColor: string, petalAlt: string): HTMLCanvasElement {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const sctx = c.getContext('2d');
  if (!sctx) return c;

  sctx.translate(size / 2, size / 2);
  const r = 22;
  for (let i = 0; i < 5; i++) {
    sctx.save();
    sctx.rotate((i * Math.PI * 2) / 5);
    sctx.fillStyle = i % 2 === 0 ? petalColor : petalAlt;
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.bezierCurveTo(-r * 0.56, -r * 0.42, -r * 0.5, -r * 1.06, 0, -r * 1.15);
    sctx.bezierCurveTo(r * 0.5, -r * 1.06, r * 0.56, -r * 0.42, 0, 0);
    sctx.closePath();
    sctx.fill();
    sctx.restore();
  }

  sctx.fillStyle = '#e8c476';
  sctx.beginPath();
  sctx.arc(0, 0, r * 0.27, 0, Math.PI * 2);
  sctx.fill();
  sctx.fillStyle = '#fff8dc';
  sctx.beginPath();
  sctx.arc(-r * 0.06, -r * 0.06, r * 0.12, 0, Math.PI * 2);
  sctx.fill();

  return c;
}

/** Pre-render organic leaf sprites once for zero per-frame bezier overhead */
function createLeafSprite(color: string): HTMLCanvasElement {
  const w = 48;
  const h = 32;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const sctx = c.getContext('2d');
  if (!sctx) return c;

  sctx.translate(6, h / 2);
  const s = 26;
  sctx.fillStyle = color;
  sctx.beginPath();
  sctx.moveTo(0, 0);
  sctx.quadraticCurveTo(s * 0.65, -s * 0.46, s * 1.32, 0);
  sctx.quadraticCurveTo(s * 0.65, s * 0.46, 0, 0);
  sctx.closePath();
  sctx.fill();

  sctx.strokeStyle = 'rgba(255, 250, 232, 0.36)';
  sctx.lineWidth = 1.2;
  sctx.beginPath();
  sctx.moveTo(2, 0);
  sctx.lineTo(s * 1.05, 0);
  sctx.stroke();

  return c;
}

export function BloomingTreeScene({ onComplete }: BloomingTreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);

  const triggerComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Bake reusable sprites once
    const leafColors = ['#89b081', '#a0c492', '#b8d39f', '#789e72', '#c8dba7'];
    const pinkPalette: [string, string][] = [
      ['#f9c5d5', '#fde2ea'],
      ['#f3a9c2', '#f9d4e0'],
      ['#fff8f4', '#f7dfe6'],
      ['#fbd4e1', '#fff5f8'],
      ['#ebd8f6', '#fcf3ff'],
    ];

    const leafSprites = leafColors.map(createLeafSprite);
    const flowerSprites = pinkPalette.map(([a, b]) => createFlowerSprite(a, b));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Cached offscreen tree canvases (cool twilight bark + warm spring sunlit bark)
    let treeCanvasDark: HTMLCanvasElement | null = null;
    let treeCanvasWarm: HTMLCanvasElement | null = null;

    let leaves: LeafItem[] = [];
    let flowers: FlowerItem[] = [];
    let grassBlades: { x: number; h: number; lean: number; phase: number }[] = [];
    let groundY = height * 0.8;
    let treeX = width * 0.54;
    let impactX = treeX;
    let impactY = height * 0.43;
    let archerX = width * 0.16;
    let archerGroundY = height * 0.81;

    const fallingPetals: FallingPetal[] = [];
    const sparks: Spark[] = [];
    const arrowTrail: { x: number; y: number; alpha: number; size: number }[] = [];
    const dustMotes: DustMote[] = [];

    const hillOffset = (x: number, base: number) =>
      base +
      Math.sin((x / width) * Math.PI * 1.4 + 0.5) * (height * 0.024) -
      Math.exp(-Math.pow((x - treeX) / (width * 0.25), 2)) * (height * 0.018);

    const renderTreeCache = (branches: Branch[], barkColor: string, rimAlpha: number) => {
      const off = document.createElement('canvas');
      off.width = Math.floor(width * dpr);
      off.height = Math.floor(height * dpr);
      const octx = off.getContext('2d');
      if (!octx) return off;

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.lineCap = 'round';

      for (let bIdx = 0; bIdx < branches.length; bIdx++) {
        const b = branches[bIdx];
        const steps = b.depth <= 1 ? 8 : 5;
        octx.strokeStyle = barkColor;
        for (let i = 0; i < steps; i++) {
          const t0 = i / steps;
          const t1 = (i + 1) / steps;
          const mt0 = 1 - t0;
          const mt1 = 1 - t1;
          const xA = mt0 * mt0 * b.x0 + 2 * mt0 * t0 * b.cx + t0 * t0 * b.x1;
          const yA = mt0 * mt0 * b.y0 + 2 * mt0 * t0 * b.cy + t0 * t0 * b.y1;
          const xB = mt1 * mt1 * b.x0 + 2 * mt1 * t1 * b.cx + t1 * t1 * b.x1;
          const yB = mt1 * mt1 * b.y0 + 2 * mt1 * t1 * b.cy + t1 * t1 * b.y1;
          octx.lineWidth = lerp(b.startWidth, b.endWidth, (t0 + t1) * 0.5);
          octx.beginPath();
          octx.moveTo(xA, yA);
          octx.lineTo(xB, yB);
          octx.stroke();
        }

        if (b.depth <= 2) {
          octx.strokeStyle = `rgba(248, 214, 170, ${rimAlpha})`;
          octx.lineWidth = Math.max(1, b.endWidth * 0.25);
          octx.beginPath();
          octx.moveTo(b.x0 - b.startWidth * 0.18, b.y0);
          octx.quadraticCurveTo(b.cx - b.startWidth * 0.12, b.cy, b.x1 - b.endWidth * 0.1, b.y1);
          octx.stroke();
        }
      }

      return off;
    };

    const buildScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 640;
      const scaleRef = Math.min(width / (isMobile ? 430 : 1200), height / (isMobile ? 760 : 780));
      groundY = height * (isMobile ? 0.78 : 0.81);
      treeX = width * (isMobile ? 0.56 : 0.55);
      archerX = width * (isMobile ? 0.14 : 0.17);
      archerGroundY = hillOffset(archerX, groundY);

      const trunkLen = Math.min(height * (isMobile ? 0.21 : 0.23), 185 * Math.max(scaleRef, 0.72));
      const baseWidth = Math.max(18, Math.min(34, 28 * Math.max(scaleRef, 0.7)));
      const treeRootY = hillOffset(treeX, groundY) + 12;

      impactX = treeX - trunkLen * 0.08;
      impactY = treeRootY - trunkLen * 1.56;

      const branches: Branch[] = [];
      leaves = [];
      flowers = [];
      const rng = createRng(922026);
      const maxSpread = isMobile ? 165 : 285;

      const addBranch = (
        x0: number,
        y0: number,
        angle: number,
        len: number,
        widthStart: number,
        depth: number,
      ) => {
        const curve = (rng() - 0.5) * 0.34;
        const midAngle = angle + curve * 0.6;
        const endAngle = angle + curve;
        const cx = x0 + Math.cos(midAngle) * (len * 0.52);
        const cy = y0 + Math.sin(midAngle) * (len * 0.52);
        const x1 = x0 + Math.cos(endAngle) * len;
        const y1 = y0 + Math.sin(endAngle) * len;
        const widthEnd = widthStart * (depth <= 1 ? 0.68 : 0.62);

        branches.push({ x0, y0, cx, cy, x1, y1, startWidth: widthStart, endWidth: widthEnd, depth });

        if (depth >= 2) {
          const leafCount = depth === 2 ? 2 : depth === 3 ? 4 : depth === 4 ? 6 : 7;
          for (let i = 0; i < leafCount; i++) {
            const t = 0.25 + rng() * 0.75;
            const mt = 1 - t;
            const bx = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
            const by = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
            const dist = Math.hypot(bx - impactX, by - impactY);
            leaves.push({
              x: bx + (rng() - 0.5) * 18,
              y: by + (rng() - 0.5) * 16,
              angle: endAngle + (rng() - 0.5) * 1.8,
              size: (isMobile ? 6 : 8) + rng() * (isMobile ? 5.5 : 7.5),
              spriteIdx: Math.floor(rng() * leafSprites.length),
              delay: clamp(dist / maxSpread) * 1.35 + rng() * 0.48,
              swayPhase: rng() * Math.PI * 2,
            });
          }
        }

        if (depth >= 3) {
          const flowerCount = depth === 3 ? 2 : depth === 4 ? 4 : 5;
          for (let i = 0; i < flowerCount; i++) {
            const t = 0.35 + rng() * 0.65;
            const mt = 1 - t;
            const bx = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
            const by = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
            const dist = Math.hypot(bx - impactX, by - impactY);
            flowers.push({
              x: bx + (rng() - 0.5) * (isMobile ? 22 : 30),
              y: by + (rng() - 0.5) * (isMobile ? 18 : 24),
              size: (isMobile ? 6.5 : 8.5) + rng() * (isMobile ? 6.5 : 9),
              rotation: rng() * Math.PI * 2,
              spriteIdx: Math.floor(rng() * flowerSprites.length),
              delay: 0.35 + clamp(dist / maxSpread) * 1.55 + rng() * 0.62,
              layer: rng() > 0.38 ? 'front' : 'back',
              swayPhase: rng() * Math.PI * 2,
            });
          }
        }

        if (depth >= 5) return;

        if (depth === 0) {
          const mainAngles = [-0.72, -0.32, 0.24, 0.68];
          mainAngles.forEach((off, i) => {
            addBranch(
              x1,
              y1,
              angle + off + (rng() - 0.5) * 0.14,
              len * (0.72 + rng() * 0.18 + (i === 1 || i === 2 ? 0.08 : 0)),
              widthEnd * (0.85 + rng() * 0.14),
              depth + 1,
            );
          });
          const tBough = 0.72;
          const mtBough = 1 - tBough;
          const bx = mtBough * mtBough * x0 + 2 * mtBough * tBough * cx + tBough * tBough * x1;
          const by = mtBough * mtBough * y0 + 2 * mtBough * tBough * cy + tBough * tBough * y1;
          addBranch(bx, by, angle - 0.92, len * 0.62, widthStart * 0.46, depth + 2);
          return;
        }

        const subCount = depth === 1 ? 3 : 2;
        for (let i = 0; i < subCount; i++) {
          const spread = subCount === 3 ? (i - 1) * 0.55 : i === 0 ? -0.45 : 0.45;
          const childAngle = endAngle + spread + (rng() - 0.5) * 0.26;
          const childLen = len * (0.68 + rng() * 0.16);
          addBranch(x1, y1, childAngle, childLen, Math.max(widthEnd, 1.4), depth + 1);
        }
      };

      addBranch(treeX, treeRootY, -Math.PI / 2 + 0.04, trunkLen, baseWidth, 0);

      // Bake the two bark tones to offscreen canvases once per resize
      treeCanvasDark = renderTreeCache(branches, 'rgb(66, 48, 64)', 0.18);
      treeCanvasWarm = renderTreeCache(branches, 'rgb(88, 62, 68)', 0.34);

      grassBlades = [];
      const bladeCount = isMobile ? 48 : 88;
      for (let i = 0; i < bladeCount; i++) {
        grassBlades.push({
          x: rng() * width,
          h: 8 + rng() * 14,
          lean: (rng() - 0.5) * 0.45,
          phase: rng() * Math.PI * 2,
        });
      }

      dustMotes.length = 0;
      const moteCount = isMobile ? 20 : 34;
      for (let i = 0; i < moteCount; i++) {
        dustMotes.push({
          x: rng() * width,
          y: rng() * height * 0.85,
          vx: (rng() - 0.5) * 12,
          vy: -6 - rng() * 10,
          radius: 1.2 + rng() * 2.2,
          phase: rng() * Math.PI * 2,
          alpha: 0.2 + rng() * 0.42,
        });
      }
    };

    buildScene();
    window.addEventListener('resize', buildScene);

    // Fluid cinematic timeline (seconds)
    const T_ARCHER_IN = 1.05;
    const T_ARCHER_READY = 2.25;
    const T_DRAW_DONE = 3.65;
    const T_ARROW_FLIGHT = 0.96;
    const T_IMPACT = T_DRAW_DONE + T_ARROW_FLIGHT; // ~4.61s
    const T_BLOOM_DONE = T_IMPACT + 3.1; // silky flowing bloom wave
    const T_AUTO_ADVANCE = T_BLOOM_DONE + 3.0; // advance 3 seconds after bloom completes

    let startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;
    let impactTriggered = false;
    let reducedTimer: number | undefined;

    if (prefersReduced) {
      reducedTimer = window.setTimeout(() => {
        triggerComplete();
      }, 3000);
    }

    const spawnBurstSparks = (x: number, y: number, count: number) => {
      const palette = ['#fff5d6', '#f7c6d5', '#f5d48a', '#ffffff', '#e8d0f7'];
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 50 + Math.random() * 175;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 18,
          life: 0,
          maxLife: 0.95 + Math.random() * 1.05,
          size: 1.8 + Math.random() * 3.2,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    };

    const drawFlowerSprite = (f: FlowerItem, scale: number, elapsed: number) => {
      if (scale <= 0.015) return;
      const sway = Math.sin(elapsed * 1.35 + f.swayPhase) * 0.085;
      const sprite = flowerSprites[f.spriteIdx];
      const drawSize = f.size * 2.9 * scale;
      ctx.save();
      ctx.translate(f.x + sway * 13, f.y);
      ctx.rotate(f.rotation + sway);
      ctx.globalAlpha = clamp(scale * 1.25);
      ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    };

    const drawLeafSprite = (l: LeafItem, scale: number, elapsed: number) => {
      if (scale <= 0.015) return;
      const sway = Math.sin(elapsed * 1.55 + l.swayPhase) * 0.11;
      const sprite = leafSprites[l.spriteIdx];
      const drawW = l.size * 1.95 * scale;
      const drawH = drawW * (32 / 48);
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle + sway);
      ctx.globalAlpha = clamp(scale * 1.3);
      ctx.drawImage(sprite, -drawW * 0.12, -drawH * 0.5, drawW, drawH);
      ctx.restore();
    };

    const getArrowPoint = (t: number, startX: number, startY: number) => {
      const ctrlX = lerp(startX, impactX, 0.46);
      const ctrlY = Math.min(startY, impactY) - Math.min(height * 0.22, 165);
      const mt = 1 - t;
      const x = mt * mt * startX + 2 * mt * t * ctrlX + t * t * impactX;
      const y = mt * mt * startY + 2 * mt * t * ctrlY + t * t * impactY;
      const dx = 2 * mt * (ctrlX - startX) + 2 * t * (impactX - ctrlX);
      const dy = 2 * mt * (ctrlY - startY) + 2 * t * (impactY - ctrlY);
      return { x, y, angle: Math.atan2(dy, dx) };
    };

    const drawArcher = (
      elapsed: number,
      alpha: number,
      drawPull: number,
      aimAngle: number,
      hasArrow: boolean,
      bowVibrating: number,
    ) => {
      if (alpha <= 0.01) return;
      const isMobile = width < 640;
      const s = isMobile ? 0.78 : 1.02;
      const walkBob =
        elapsed < T_ARCHER_READY
          ? Math.abs(Math.sin(elapsed * 7.8)) * 3.5
          : Math.sin(elapsed * 1.9) * 1.1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(archerX, archerGroundY - walkBob);
      ctx.scale(s, s);

      ctx.fillStyle = 'rgba(48, 30, 56, 0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 24, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const wave1 = Math.sin(elapsed * 3.5) * 6;
      const wave2 = Math.cos(elapsed * 4.1) * 7.5;
      ctx.fillStyle = '#5a3a5e';
      ctx.beginPath();
      ctx.moveTo(-4, -56);
      ctx.bezierCurveTo(-24, -48 + wave1 * 0.4, -44, -34 + wave1, -56, -24 + wave2);
      ctx.bezierCurveTo(-40, -16 + wave2 * 0.6, -26, -20, -8, -28);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(247, 198, 213, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-8, -28);
      ctx.bezierCurveTo(-26, -20, -40, -16 + wave2 * 0.6, -56, -24 + wave2);
      ctx.stroke();

      ctx.fillStyle = '#3b2844';
      ctx.beginPath();
      ctx.moveTo(-4, -30);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-7, 0);
      ctx.lineTo(2, -26);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(4, -30);
      ctx.lineTo(13, 0);
      ctx.lineTo(6, 0);
      ctx.lineTo(-2, -26);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-9, -30);
      ctx.quadraticCurveTo(-8, -48, -3, -58);
      ctx.lineTo(7, -58);
      ctx.quadraticCurveTo(11, -46, 8, -30);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#e5b887';
      ctx.fillRect(-7, -36, 14, 3);

      ctx.fillStyle = '#3b2844';
      ctx.beginPath();
      ctx.arc(3, -67, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-3, -69);
      ctx.quadraticCurveTo(-17, -68 + wave1 * 0.4, -22, -55 + wave2 * 0.6);
      ctx.quadraticCurveTo(-12, -56, -2, -62);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 224, 185, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(3, -67, 8.5, -Math.PI * 0.65, Math.PI * 0.25);
      ctx.stroke();

      ctx.save();
      ctx.translate(4, -52);
      ctx.rotate(aimAngle);

      const bowDist = 26;
      const flex = drawPull * 6;
      const stringX = bowDist - 5 - drawPull * 20 + bowVibrating;

      ctx.strokeStyle = '#3b2844';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(bowDist - 2, 0);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-2, -1);
      ctx.lineTo(stringX * 0.55 - 8, 6);
      ctx.lineTo(stringX, 0);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 240, 200, 0.9)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(bowDist - 5 - flex * 0.5, -28 + flex * 0.35);
      ctx.lineTo(stringX, 0);
      ctx.lineTo(bowDist - 5 - flex * 0.5, 28 - flex * 0.35);
      ctx.stroke();

      ctx.strokeStyle = '#d4a36a';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(bowDist - 5 - flex * 0.5, -28 + flex * 0.35);
      ctx.quadraticCurveTo(bowDist + 10 - flex * 0.3, 0, bowDist - 5 - flex * 0.5, 28 - flex * 0.35);
      ctx.stroke();

      ctx.strokeStyle = '#f9e3b4';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bowDist + 2.5, 0, 5, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();

      if (hasArrow) {
        const shaftLen = 40;
        ctx.strokeStyle = '#fff5df';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(stringX, 0);
        ctx.lineTo(stringX + shaftLen, 0);
        ctx.stroke();

        ctx.fillStyle = '#f7c6d5';
        ctx.beginPath();
        ctx.moveTo(stringX + 2, 0);
        ctx.lineTo(stringX - 5, -4);
        ctx.lineTo(stringX + 7, 0);
        ctx.lineTo(stringX - 5, 4);
        ctx.closePath();
        ctx.fill();

        const tipX = stringX + shaftLen;
        const glowRadius = 8 + drawPull * 18;
        const g = ctx.createRadialGradient(tipX, 0, 0, tipX, 0, glowRadius);
        g.addColorStop(0, 'rgba(255, 248, 215, 0.95)');
        g.addColorStop(0.4, `rgba(247, 198, 213, ${0.4 + drawPull * 0.45})`);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(tipX, 0, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff7db';
        ctx.beginPath();
        ctx.moveTo(tipX + 7, 0);
        ctx.lineTo(tipX - 2, -4);
        ctx.lineTo(tipX - 2, 4);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
      ctx.restore();
    };

    const drawFlyingArrow = (x: number, y: number, angle: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const aura = ctx.createRadialGradient(14, 0, 0, 14, 0, 28);
      aura.addColorStop(0, 'rgba(255, 246, 210, 0.92)');
      aura.addColorStop(0.45, 'rgba(247, 198, 213, 0.45)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(14, 0, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fff7e5';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();

      ctx.fillStyle = '#f7c6d5';
      ctx.beginPath();
      ctx.moveTo(-18, 0);
      ctx.lineTo(-27, -4.5);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-27, 4.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(14, -4.5);
      ctx.lineTo(14, 4.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.033);
      lastTime = now;
      const elapsed = prefersReduced ? T_BLOOM_DONE + 0.5 : (now - startTime) * 0.001;

      const bloomEase = easeInOutSine(clamp((elapsed - T_IMPACT) / 3.1));

      if (elapsed >= T_IMPACT && !impactTriggered) {
        impactTriggered = true;
        spawnBurstSparks(impactX, impactY, 42);
      }

      if (!prefersReduced && elapsed >= T_AUTO_ADVANCE && !completedRef.current) {
        triggerComplete();
        return;
      }

      // 1. Silky pastel sunset → luminous spring sky transition
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, lerpRgb([72, 54, 102], [186, 170, 224], bloomEase));
      skyGrad.addColorStop(0.38, lerpRgb([164, 114, 152], [242, 198, 214], bloomEase));
      skyGrad.addColorStop(0.72, lerpRgb([236, 178, 182], [252, 226, 207], bloomEase));
      skyGrad.addColorStop(1, lerpRgb([249, 220, 192], [255, 245, 226], bloomEase));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm horizon glow
      const orbX = width * 0.52;
      const orbY = height * (0.64 - bloomEase * 0.14);
      const orbR = Math.min(width, height) * (0.28 + bloomEase * 0.18);
      const sunGlow = ctx.createRadialGradient(orbX, orbY, orbR * 0.06, orbX, orbY, orbR);
      sunGlow.addColorStop(0, `rgba(255, 248, 226, ${0.72 + bloomEase * 0.22})`);
      sunGlow.addColorStop(0.35, `rgba(252, 215, 202, ${0.42 + bloomEase * 0.14})`);
      sunGlow.addColorStop(1, 'rgba(255, 220, 205, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 250, 238, ${0.52 + bloomEase * 0.35})`;
      ctx.beginPath();
      ctx.arc(orbX, orbY, Math.min(width, height) * 0.068, 0, Math.PI * 2);
      ctx.fill();

      // Fading twilight stars
      if (bloomEase < 0.85) {
        const starFade = (1 - bloomEase / 0.85) * 0.65;
        for (let i = 0; i < 28; i++) {
          const sx = ((i * 197.3) % 100) * 0.01 * width;
          const sy = ((i * 83.7) % 44) * 0.01 * height;
          const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 1.9 + i * 2.1);
          ctx.fillStyle = `rgba(255, 250, 242, ${starFade * twinkle})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 0.9 + (i % 3) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. Layered pastel hills
      ctx.fillStyle = lerpRgb([130, 98, 138], [218, 198, 224], bloomEase);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 48) {
        ctx.lineTo(
          x,
          groundY - height * 0.095 + Math.sin((x / width) * Math.PI * 2.1 + 1.2) * (height * 0.036),
        );
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = lerpRgb([106, 80, 114], [190, 206, 192], bloomEase);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 42) {
        ctx.lineTo(
          x,
          groundY - height * 0.04 + Math.sin((x / width) * Math.PI * 1.7 + 2.6) * (height * 0.025),
        );
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // 3. Soft floating ambient motes
      for (let i = 0; i < dustMotes.length; i++) {
        const m = dustMotes[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 0) {
          m.y = groundY;
          m.x = Math.random() * width;
        }
        if (m.x < 0) m.x = width;
        if (m.x > width) m.x = 0;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2 + m.phase);
        const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.radius * 3.2);
        mg.addColorStop(0, `rgba(255, 244, 206, ${m.alpha * pulse * (0.65 + bloomEase * 0.35)})`);
        mg.addColorStop(1, 'rgba(255, 244, 206, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Back layer of pre-baked blossoms
      if (elapsed >= T_IMPACT) {
        const sinceImpact = elapsed - T_IMPACT;
        for (let i = 0; i < flowers.length; i++) {
          const f = flowers[i];
          if (f.layer !== 'back') continue;
          const p = clamp((sinceImpact - f.delay) / 0.92);
          if (p > 0) drawFlowerSprite(f, easeSoftBloom(p), elapsed);
        }
      }

      // 5. Ultra-fast cached tree bark crossfade (zero per-frame branch geometry!)
      if (treeCanvasDark) {
        ctx.save();
        ctx.globalAlpha = 1 - bloomEase;
        ctx.drawImage(treeCanvasDark, 0, 0, width, height);
        ctx.restore();
      }
      if (treeCanvasWarm && bloomEase > 0.01) {
        ctx.save();
        ctx.globalAlpha = bloomEase;
        ctx.drawImage(treeCanvasWarm, 0, 0, width, height);
        ctx.restore();
      }

      // 6. Smoothly unfurling pre-baked leaves
      if (elapsed >= T_IMPACT) {
        const sinceImpact = elapsed - T_IMPACT;
        for (let i = 0; i < leaves.length; i++) {
          const l = leaves[i];
          const p = clamp((sinceImpact - l.delay) / 0.85);
          if (p > 0) drawLeafSprite(l, easeSoftBloom(p), elapsed);
        }
      }

      // 7. Front layer of pre-baked blossoms
      if (elapsed >= T_IMPACT) {
        const sinceImpact = elapsed - T_IMPACT;
        for (let i = 0; i < flowers.length; i++) {
          const f = flowers[i];
          if (f.layer !== 'front') continue;
          const p = clamp((sinceImpact - f.delay) / 0.96);
          if (p > 0) drawFlowerSprite(f, easeSoftBloom(p), elapsed);
        }
      }

      // 8. Foreground rolling meadow hill + gently swaying grass
      const meadowGrad = ctx.createLinearGradient(0, groundY - 20, 0, height);
      meadowGrad.addColorStop(0, lerpRgb([74, 54, 78], [134, 168, 128], bloomEase));
      meadowGrad.addColorStop(1, lerpRgb([46, 33, 52], [96, 130, 98], bloomEase));
      ctx.fillStyle = meadowGrad;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 32) {
        ctx.lineTo(x, hillOffset(x, groundY));
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = lerpRgb([94, 70, 98], [156, 192, 142], bloomEase);
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < grassBlades.length; i++) {
        const g = grassBlades[i];
        const gy = hillOffset(g.x, groundY) + 4;
        const sway = Math.sin(elapsed * 2.1 + g.phase) * 3.2;
        ctx.moveTo(g.x, gy);
        ctx.quadraticCurveTo(g.x + g.lean * 6, gy - g.h * 0.5, g.x + sway + g.lean * 10, gy - g.h);
      }
      ctx.stroke();

      // 9. Archer character
      const archerAlpha = easeInOutSine(clamp((elapsed - T_ARCHER_IN) / 0.95));
      const isMobile = width < 640;
      const archerScale = isMobile ? 0.78 : 1.02;
      const bowOriginX = archerX + 4 * archerScale;
      const bowOriginY = archerGroundY - 52 * archerScale;

      const startPt = getArrowPoint(0, bowOriginX, bowOriginY);
      const aimTargetAngle = Math.atan2(
        impactY - bowOriginY - Math.min(height * 0.24, 175),
        impactX - bowOriginX,
      );
      const aimAngle = lerp(-0.18, aimTargetAngle, easeInOutSine(clamp((elapsed - T_ARCHER_READY) / 0.85)));
      const drawPull =
        elapsed < T_DRAW_DONE
          ? easeInOutSine(clamp((elapsed - T_ARCHER_READY) / (T_DRAW_DONE - T_ARCHER_READY)))
          : 0;
      const hasArrow = elapsed < T_DRAW_DONE;
      const bowVib =
        elapsed >= T_DRAW_DONE && elapsed < T_DRAW_DONE + 0.35
          ? Math.sin((elapsed - T_DRAW_DONE) * 60) * (1 - (elapsed - T_DRAW_DONE) / 0.35) * 4.2
          : 0;

      if (elapsed > T_ARCHER_READY + 0.7 && elapsed < T_DRAW_DONE) {
        const hintAlpha = clamp((elapsed - (T_ARCHER_READY + 0.7)) / 0.5) * 0.25;
        ctx.save();
        ctx.setLineDash([4, 9]);
        ctx.strokeStyle = `rgba(255, 236, 196, ${hintAlpha})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let k = 0; k <= 14; k++) {
          const pt = getArrowPoint(k / 14, bowOriginX, bowOriginY);
          if (k === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      drawArcher(elapsed, archerAlpha, drawPull, aimAngle, hasArrow, bowVib);

      // 10. Arrow flight & golden stardust trail
      if (elapsed >= T_DRAW_DONE && elapsed < T_IMPACT) {
        const flightT = clamp((elapsed - T_DRAW_DONE) / T_ARROW_FLIGHT);
        const arrowPos = getArrowPoint(
          flightT,
          startPt.x + Math.cos(aimAngle) * 20,
          startPt.y + Math.sin(aimAngle) * 20,
        );

        arrowTrail.push({
          x: arrowPos.x,
          y: arrowPos.y,
          alpha: 0.9,
          size: 3 + Math.random() * 2.2,
        });
        if (Math.random() > 0.35) {
          sparks.push({
            x: arrowPos.x + (Math.random() - 0.5) * 6,
            y: arrowPos.y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 28,
            vy: (Math.random() - 0.5) * 28,
            life: 0,
            maxLife: 0.6 + Math.random() * 0.35,
            size: 1.4 + Math.random() * 2.2,
            color: Math.random() > 0.4 ? '#fff4cf' : '#f7c6d5',
          });
        }

        drawFlyingArrow(arrowPos.x, arrowPos.y, arrowPos.angle);
      }

      for (let i = arrowTrail.length - 1; i >= 0; i--) {
        const tr = arrowTrail[i];
        tr.alpha -= dt * 1.25;
        if (tr.alpha <= 0) {
          arrowTrail.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = tr.alpha * 0.72;
        const tg = ctx.createRadialGradient(tr.x, tr.y, 0, tr.x, tr.y, tr.size * 3.5);
        tg.addColorStop(0, '#fff4cf');
        tg.addColorStop(0.5, 'rgba(247, 198, 213, 0.45)');
        tg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.size * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 11. Silky expanding shockwave ring & golden glow bloom
      if (elapsed >= T_IMPACT) {
        const since = elapsed - T_IMPACT;
        if (since < 2.1) {
          const ringT = clamp(since / 1.85);
          const ringRadius = easeOutQuint(ringT) * (isMobile ? 245 : 360);
          ctx.strokeStyle = `rgba(255, 238, 200, ${(1 - ringT) * 0.72})`;
          ctx.lineWidth = Math.max(1, (1 - ringT) * 4.2);
          ctx.beginPath();
          ctx.arc(impactX, impactY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();

          if (since > 0.14) {
            const r2T = clamp((since - 0.14) / 1.9);
            ctx.strokeStyle = `rgba(247, 198, 213, ${(1 - r2T) * 0.56})`;
            ctx.lineWidth = Math.max(1, (1 - r2T) * 2.8);
            ctx.beginPath();
            ctx.arc(impactX, impactY, easeOutQuint(r2T) * (isMobile ? 290 : 420), 0, Math.PI * 2);
            ctx.stroke();
          }

          const burstGlow = ctx.createRadialGradient(
            impactX,
            impactY,
            0,
            impactX,
            impactY,
            easeOutCubic(ringT) * 250,
          );
          burstGlow.addColorStop(0, `rgba(255, 248, 224, ${(1 - ringT) * 0.52})`);
          burstGlow.addColorStop(0.5, `rgba(247, 198, 213, ${(1 - ringT) * 0.24})`);
          burstGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = burstGlow;
          ctx.beginPath();
          ctx.arc(impactX, impactY, easeOutCubic(ringT) * 250, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 12. Burst sparkles
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 36 * dt;
        sp.vx *= 0.985;
        ctx.globalAlpha = 1 - sp.life / sp.maxLife;
        const sg = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sp.size * 3.1);
        sg.addColorStop(0, sp.color);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * 3.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 13. Gently drifting falling flower petals
      if (elapsed >= T_IMPACT + 0.95 && flowers.length > 0) {
        const maxPetals = isMobile ? 32 : 56;
        if (fallingPetals.length < maxPetals && Math.random() < 0.55) {
          const src = flowers[Math.floor(Math.random() * flowers.length)];
          fallingPetals.push({
            x: src.x + (Math.random() - 0.5) * 30,
            y: src.y + (Math.random() - 0.5) * 20,
            vx: 14 + Math.random() * 22,
            vy: 26 + Math.random() * 38,
            size: 4.5 + Math.random() * 6,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 1.9,
            flip: Math.random() * Math.PI * 2,
            flipSpeed: 1.1 + Math.random() * 1.6,
            swayPhase: Math.random() * Math.PI * 2,
            color: pinkPalette[src.spriteIdx][0],
            alpha: 0.72 + Math.random() * 0.24,
          });
        }
      }

      for (let i = fallingPetals.length - 1; i >= 0; i--) {
        const pt = fallingPetals[i];
        pt.x += (pt.vx + Math.sin(elapsed * 1.15 + pt.swayPhase) * 20) * dt;
        pt.y += pt.vy * dt;
        pt.rotation += pt.rotSpeed * dt;
        pt.flip += pt.flipSpeed * dt;
        if (pt.y > height + 20 || pt.x > width + 30) {
          fallingPetals.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rotation);
        ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(pt.flip)));
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.bezierCurveTo(pt.size * 0.85, -pt.size * 0.65, pt.size * 0.75, pt.size * 0.7, 0, pt.size);
        ctx.bezierCurveTo(-pt.size * 0.75, pt.size * 0.7, -pt.size * 0.85, -pt.size * 0.65, 0, -pt.size);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      if (reducedTimer) window.clearTimeout(reducedTimer);
      window.removeEventListener('resize', buildScene);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" aria-label="Animated blooming tree scene" />
    </div>
  );
}
