// Lucian UX/UI Prompt #007 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#007
import { useEffect, useRef } from 'react';

interface PlayPauseMorphButtonProps {
  playing: boolean;
  progress?: number; // 0..1
  disabled?: boolean;
  onToggle: () => void;
}

const PLAY: number[][][] = [
  [
    [13, 8],
    [22.5, 13.6],
    [22.5, 26.4],
    [13, 32],
  ],
  [
    [22.5, 13.6],
    [32, 20],
    [32, 20],
    [22.5, 26.4],
  ],
];

const PAUSE: number[][][] = [
  [
    [11, 9],
    [17, 9],
    [17, 31],
    [11, 31],
  ],
  [
    [23, 9],
    [29, 9],
    [29, 31],
    [23, 31],
  ],
];

export function PlayPauseMorphButton({
  playing,
  progress = 0,
  disabled = false,
  onToggle,
}: PlayPauseMorphButtonProps) {
  const leftPolyRef = useRef<SVGPolygonElement>(null);
  const rightPolyRef = useRef<SVGPolygonElement>(null);
  const shapeRef = useRef(playing ? 1 : 0);
  const rafRef = useRef(0);

  useEffect(() => {
    const L = leftPolyRef.current;
    const R = rightPolyRef.current;
    if (!L || !R) return;

    const draw = (t: number) => {
      [L, R].forEach((poly, k) => {
        poly.setAttribute(
          'points',
          PLAY[k]
            .map((p, j) => {
              const q = PAUSE[k][j];
              return `${(p[0] + (q[0] - p[0]) * t).toFixed(2)},${(p[1] + (q[1] - p[1]) * t).toFixed(2)}`;
            })
            .join(' '),
        );
      });
    };

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = playing ? 1 : 0;
    const from = shapeRef.current;
    if (rm || from === target) {
      shapeRef.current = target;
      draw(target);
      return;
    }

    window.cancelAnimationFrame(rafRef.current);
    const t0 = performance.now();
    const duration = 380;
    const step = (now: number) => {
      const x = Math.min(1, (now - t0) / duration);
      const ease = 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
      shapeRef.current = from + (target - from) * ease;
      draw(shapeRef.current);
      if (x < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      }
    };
    rafRef.current = window.requestAnimationFrame(step);

    return () => window.cancelAnimationFrame(rafRef.current);
  }, [playing]);

  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div
      className={`ux u007-compact ${playing ? 'is-play' : ''}`}
      style={{ '--p': clamped.toFixed(4) } as React.CSSProperties}
    >
      <svg className="u007-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle className="u007-track" cx="24" cy="24" r="22" />
        <circle className="u007-arc" cx="24" cy="24" r="22" />
      </svg>
      <span className="u007-pulse" aria-hidden="true" />
      <button
        type="button"
        className="u007-btn"
        disabled={disabled}
        aria-label={playing ? 'Tạm dừng nhạc' : 'Phát nhạc'}
        aria-pressed={playing}
        onClick={onToggle}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <polygon ref={leftPolyRef} points="13,8 22.5,13.6 22.5,26.4 13,32" />
          <polygon ref={rightPolyRef} points="22.5,13.6 32,20 32,20 22.5,26.4" />
        </svg>
      </button>
    </div>
  );
}
