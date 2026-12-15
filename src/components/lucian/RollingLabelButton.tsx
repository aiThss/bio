// Lucian UX/UI Prompt #009 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#009
interface RollingLabelButtonProps {
  label: string;
  onClick?: () => void;
  className?: string;
}

export function RollingLabelButton({
  label,
  onClick,
  className = '',
}: RollingLabelButtonProps) {
  const chars = Array.from(label);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`ux u009-btn ${className}`}
      aria-label={label}
    >
      <span className="u009-word" aria-hidden="true">
        <span className="u009-face">
          {chars.map((ch, idx) => {
            const display = ch === ' ' ? '\u00A0' : ch;
            return (
              <span
                key={`${idx}-${ch}`}
                data-c={display}
                style={{ '--i': idx } as React.CSSProperties}
              >
                {display}
              </span>
            );
          })}
        </span>
      </span>
      <span className="u009-orb" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
        <svg viewBox="0 0 24 24">
          <path d="M7 17L17 7M9 7h8v8" />
        </svg>
      </span>
    </button>
  );
}
