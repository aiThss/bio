// Lucian UX/UI Prompt #001 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#001
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface LiquidGlassButtonProps {
  label: string;
  doneLabel?: string;
  icon?: ReactNode;
  width?: number;
  animateConfirm?: boolean;
  className?: string;
  onClick?: () => void | Promise<void>;
}

export function LiquidGlassButton({
  label,
  doneLabel = 'Sẵn sàng',
  icon,
  width = 210,
  animateConfirm = false,
  className = '',
  onClick,
}: LiquidGlassButtonProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const magRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'load' | 'ok'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    const btn = btnRef.current;
    const mag = magRef.current;
    if (!root || !btn || !mag) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const pull = rm ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / 180);
      mag.style.translate = `${(dx * 0.16 * pull).toFixed(1)}px ${(dy * 0.16 * pull).toFixed(1)}px`;
      btn.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      btn.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      mag.style.translate = '0px 0px';
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const handleClick = () => {
    if (state === 'load') return;
    if (!animateConfirm) {
      void onClick?.();
      return;
    }

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setState('load');
    void onClick?.();
    timersRef.current.push(
      window.setTimeout(() => setState('ok'), rm ? 120 : 650),
      window.setTimeout(() => setState('idle'), rm ? 900 : 2100),
    );
  };

  return (
    <div
      ref={rootRef}
      className={`ux u001 ${className}`}
      data-state={state}
      style={{ '--u001-w': `${width}px` } as React.CSSProperties}
    >
      <div ref={magRef} className="u001-mag">
        <button
          ref={btnRef}
          type="button"
          className="u001-btn"
          aria-busy={state === 'load'}
          onClick={handleClick}
        >
          <span className="u001-sheen" aria-hidden="true" />
          <span className="u001-txt">
            {icon}
            <span>{label}</span>
          </span>
          <span className="u001-spin" aria-hidden="true">
            <svg viewBox="0 0 30 30">
              <circle cx="15" cy="15" r="10" />
            </svg>
          </span>
          <span className="u001-done" aria-hidden="true">
            <b>
              <svg viewBox="0 0 16 16">
                <path d="M3.5 8.4l3 3 6-6.4" />
              </svg>
            </b>
            <span>{doneLabel}</span>
          </span>
        </button>
      </div>
    </div>
  );
}
