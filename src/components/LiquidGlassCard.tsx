import { useRef, type ReactNode } from 'react';

interface LiquidGlassCardProps {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}

export function LiquidGlassCard({
  children,
  className = '',
  interactive = false,
  onClick,
}: LiquidGlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      className={`liquid-card ${interactive ? 'liquid-card-interactive cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
