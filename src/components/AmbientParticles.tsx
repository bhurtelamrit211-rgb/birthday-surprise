import { useEffect, useRef } from 'react';

interface AmbientParticlesProps {
  mode: 'lock' | 'petals';
  className?: string;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  kind: 'glow' | 'heart';
  color: string;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  flip: number;
  flipSpeed: number;
  swayPhase: number;
  swayAmp: number;
  color: string;
  alpha: number;
}

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(0, s * 0.65);
  ctx.bezierCurveTo(-s * 1.35, -s * 0.35, -s * 0.9, -s * 1.5, 0, -s * 0.65);
  ctx.bezierCurveTo(s * 0.9, -s * 1.5, s * 1.35, -s * 0.35, 0, s * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function AmbientParticles({ mode, className = '' }: AmbientParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 640;

    // Lock-screen starfield + dust + floating hearts
    const stars: Star[] = [];
    const starColors = ['#fffdf7', '#fce4ec', '#efe3ff', '#f9e5b4'];
    const starCount = isMobile ? 65 : 115;
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.7,
        baseAlpha: 0.25 + Math.random() * 0.65,
        twinkleSpeed: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        color: starColors[i % starColors.length],
      });
    }

    const particles: FloatingParticle[] = [];
    const glowColors = ['#f5e2b8', '#f7c6d5', '#e5d4f7', '#ffffff'];
    const heartColors = ['#f4aec5', '#f7c6d5', '#e2b8f0', '#f5deb3'];
    const glowCount = isMobile ? 16 : 28;
    const heartCount = isMobile ? 10 : 16;

    for (let i = 0; i < glowCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 14,
        vy: -10 - Math.random() * 16,
        size: 1.5 + Math.random() * 3.5,
        alpha: 0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        kind: 'glow',
        color: glowColors[i % glowColors.length],
      });
    }

    for (let i = 0; i < heartCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 10,
        vy: -12 - Math.random() * 18,
        size: 7 + Math.random() * 9,
        alpha: 0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        kind: 'heart',
        color: heartColors[i % heartColors.length],
      });
    }

    // Falling petals for reveal & letter screens
    const petalColors = ['#f7c6d5', '#f4b0c7', '#fce4ec', '#fff8f2', '#e8d7f5', '#f9d6df'];
    const petals: Petal[] = [];
    const petalCount = isMobile ? 22 : 38;
    for (let i = 0; i < petalCount; i++) {
      petals.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 10 + Math.random() * 18,
        vy: 20 + Math.random() * 32,
        size: 5 + Math.random() * 7.5,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 1.6,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 0.8 + Math.random() * 1.6,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 14 + Math.random() * 24,
        color: petalColors[i % petalColors.length],
        alpha: 0.48 + Math.random() * 0.42,
      });
    }

    const sparkles: Star[] = [];
    const sparkleCount = isMobile ? 16 : 26;
    for (let i = 0; i < sparkleCount; i++) {
      sparkles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1 + Math.random() * 2.2,
        baseAlpha: 0.2 + Math.random() * 0.42,
        twinkleSpeed: 0.7 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? '#e5c27b' : '#f7c6d5',
      });
    }

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      if (mode === 'lock') {
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const alpha = s.baseAlpha * (0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.phase));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();

          if (s.radius > 1.55) {
            ctx.globalAlpha = alpha * 0.35;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.radius * 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReduced) {
            p.y += p.vy * dt;
            p.x += (p.vx + Math.sin(t * 0.8 + p.phase) * 12) * dt;
            if (p.y < -30) {
              p.y = height + 24;
              p.x = Math.random() * width;
            }
            if (p.x < -30) p.x = width + 24;
            if (p.x > width + 30) p.x = -24;
          }

          ctx.save();
          const pulse = 0.72 + 0.28 * Math.sin(t * 1.4 + p.phase);
          ctx.globalAlpha = p.alpha * pulse;
          if (p.kind === 'glow') {
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.2);
            g.addColorStop(0, p.color);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = p.color;
            drawHeart(ctx, p.x, p.y, p.size);
          }
          ctx.restore();
        }
      } else {
        // Golden sparkles drifting in light pastel scenes
        for (let i = 0; i < sparkles.length; i++) {
          const sp = sparkles[i];
          const a = sp.baseAlpha * (0.45 + 0.55 * Math.sin(t * sp.twinkleSpeed + sp.phase));
          ctx.save();
          ctx.globalAlpha = a;
          const grad = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, sp.radius * 3.6);
          grad.addColorStop(0, sp.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.radius * 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Gentle falling petals
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          if (!prefersReduced) {
            pt.y += pt.vy * dt;
            pt.x += (pt.vx + Math.sin(t * 0.75 + pt.swayPhase) * pt.swayAmp) * dt;
            pt.rotation += pt.rotationSpeed * dt;
            pt.flip += pt.flipSpeed * dt;
            if (pt.y > height + 24) {
              pt.y = -24;
              pt.x = Math.random() * width;
            }
            if (pt.x > width + 32) {
              pt.x = -24;
            }
          }

          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(pt.rotation);
          const scaleY = 0.35 + 0.65 * Math.abs(Math.cos(pt.flip));
          ctx.scale(1, scaleY);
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
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
    />
  );
}
