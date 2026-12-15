// Adapted from Uiverse.io open-source catalog:
// - elijahgummer_angry-quail-96 (Glassmorphism Shimmer Button)
// - elijahgummer_kind-pig-24 (Shiny Glass Badge)
// - JkHuger_itchy-turtle-45 (Sun/Moon Theme Switch)
import type { ReactNode } from 'react';

interface GlassShimmerButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function GlassShimmerButton({
  children,
  onClick,
  className = '',
  ariaLabel,
}: GlassShimmerButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`ui-glass-shimmer px-4 py-3 text-[13.5px] ${className}`}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      <span className="ui-glass-shimmer-beam" aria-hidden="true">
        <span />
      </span>
    </button>
  );
}

interface ShinyGlassBadgeProps {
  children: ReactNode;
  accent?: string;
  className?: string;
}

export function ShinyGlassBadge({
  children,
  accent,
  className = '',
}: ShinyGlassBadgeProps) {
  return (
    <span
      className={`ui-shiny-badge ${className}`}
      style={accent ? ({ '--accent': accent } as React.CSSProperties) : undefined}
    >
      {children}
      <span className="ui-star" aria-hidden="true" />
    </span>
  );
}

interface ThemeGlassSwitchProps {
  theme: 'dark' | 'light';
  onToggle: () => void;
}

export function ThemeGlassSwitch({ theme, onToggle }: ThemeGlassSwitchProps) {
  return (
    <label className="inline-flex items-center cursor-pointer" title="Chuyển chế độ Sáng / Tối">
      <input
        type="checkbox"
        className="ui-theme-switch"
        checked={theme === 'light'}
        onChange={onToggle}
        aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
      />
    </label>
  );
}
