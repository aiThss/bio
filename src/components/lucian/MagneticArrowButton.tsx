// Lucian UX/UI Prompt #002 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#002
import { useEffect, useRef, useState } from 'react';

interface MagneticArrowButtonProps {
  label: string;
  activeLabel?: string;
  href?: string;
  external?: boolean;
  className?: string;
  onClick?: () => void;
}

export function MagneticArrowButton({
  label,
  activeLabel = 'Đang mở…',
  href,
  external = true,
  className = '',
  onClick,
}: MagneticArrowButtonProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const magRef = useRef<HTMLDivElement>(null);
  const txtRef = useRef<HTMLSpanElement>(null);
  const orbRef = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<'idle' | 'go'>('idle');
  const timerRef = useRef<number>(0);

  useEffect(() => {
    const root = rootRef.current;
    const mag = magRef.current;
    const txt = txtRef.current;
    const orb = orbRef.current;
    if (!root || !mag || !txt || !orb) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onMove = (e: PointerEvent) => {
      if (rm || e.pointerType !== 'mouse') return;
      const r = root.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const p = Math.max(0, 1 - Math.hypot(dx, dy) / 220);
      mag.style.translate = `${(dx * 0.1 * p).toFixed(1)}px ${(dy * 0.18 * p).toFixed(1)}px`;
      txt.style.translate = `${(dx * 0.04 * p).toFixed(1)}px ${(dy * 0.07 * p).toFixed(1)}px`;
      orb.style.translate = `${(dx * 0.08 * p).toFixed(1)}px ${(dy * 0.12 * p).toFixed(1)}px`;
    };

    const onLeave = () => {
      mag.style.translate = '0px 0px';
      txt.style.translate = '0px 0px';
      orb.style.translate = '0px 0px';
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const trigger = () => {
    window.clearTimeout(timerRef.current);
    setState('go');
    onClick?.();
    timerRef.current = window.setTimeout(() => setState('idle'), 1400);
  };

  const inner = (
    <>
      <span className="u002-fill" aria-hidden="true" />
      <span ref={txtRef} className="u002-txt">
        <span>{label}</span>
        <span aria-hidden="true">{activeLabel}</span>
      </span>
      <span ref={orbRef} className="u002-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M5 12h13M13 6l6 6-6 6" />
        </svg>
        <svg viewBox="0 0 24 24">
          <path d="M5 12h13M13 6l6 6-6 6" />
        </svg>
      </span>
    </>
  );

  return (
    <div ref={rootRef} className={`ux u002 ${className}`} data-state={state}>
      <div ref={magRef} className="u002-mag">
        {href ? (
          <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className="u002-btn"
            onClick={trigger}
          >
            {inner}
          </a>
        ) : (
          <button type="button" className="u002-btn" onClick={trigger}>
            {inner}
          </button>
        )}
      </div>
    </div>
  );
}
