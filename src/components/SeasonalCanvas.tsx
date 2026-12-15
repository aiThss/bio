import { useEffect, useRef } from 'react';
import { getSeasonPalette } from '../lib/seasons';
import type { ThemeMode } from '../types';

interface SeasonalCanvasProps {
  month: number;
  enabled: boolean;
  theme: ThemeMode;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  warm: boolean;
}

export function SeasonalCanvas({ month, enabled, theme }: SeasonalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) return;

    const palette = getSeasonPalette(month);
    const isMobile = window.innerWidth < 768;
    const count = palette.particleType === 'snow' ? (isMobile ? 28 : 48) : isMobile ? 18 : 30;

    let width = 0;
    let height = 0;
    let raf = 0;
    let particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      particles = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          palette.particleType === 'snow'
            ? 1.1 + Math.random() * 2.4
            : 1.8 + Math.random() * 3.2,
        vy:
          palette.particleType === 'snow'
            ? 0.35 + Math.random() * 0.65
            : 0.22 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.16 + Math.random() * 0.42,
        phase: Math.random() * Math.PI * 2,
        warm: idx % 4 === 0,
      }));
    };

    resize();
    seed();

    let last = performance.now();
    const render = (now: number) => {
      raf = window.requestAnimationFrame(render);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(40, now - last) / 16.666;
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.phase += 0.015 * dt;
        p.y += p.vy * dt;
        p.x += (p.vx + Math.sin(p.phase) * 0.28) * dt;

        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.save();
        if (palette.particleType === 'snow') {
          const fill =
            theme === 'dark'
              ? p.warm
                ? `rgba(230, 194, 122, ${(p.alpha * 0.8).toFixed(2)})`
                : `rgba(226, 240, 255, ${p.alpha.toFixed(2)})`
              : p.warm
                ? `rgba(217, 119, 6, ${(p.alpha * 0.42).toFixed(2)})`
                : `rgba(56, 130, 214, ${(p.alpha * 0.45).toFixed(2)})`;
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (palette.particleType === 'petals') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase);
          ctx.fillStyle =
            theme === 'dark'
              ? `rgba(251, 146, 168, ${(p.alpha * 0.65).toFixed(2)})`
              : `rgba(244, 63, 94, ${(p.alpha * 0.35).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (palette.particleType === 'leaves') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase * 0.8);
          ctx.fillStyle =
            theme === 'dark'
              ? `rgba(245, 178, 72, ${(p.alpha * 0.58).toFixed(2)})`
              : `rgba(217, 119, 6, ${(p.alpha * 0.34).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle =
            theme === 'dark'
              ? `rgba(210, 232, 255, ${(p.alpha * 0.45).toFixed(2)})`
              : `rgba(29, 78, 216, ${(p.alpha * 0.22).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    };

    window.addEventListener('resize', resize);
    raf = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(raf);
    };
  }, [month, enabled, theme]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
