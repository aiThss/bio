// Lucian UX/UI Prompt #070 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#070
import { useState } from 'react';
import { Check, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import type { ToastMessage } from '../../types';

interface StackingToastsProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

const KIND_COLOR: Record<ToastMessage['kind'], string> = {
  ok: 'var(--ux-mint)',
  info: 'var(--ux-accent)',
  warn: 'var(--ux-warn)',
  err: 'var(--ux-danger)',
};

export function StackingToasts({ toasts, onDismiss }: StackingToastsProps) {
  const [expanded, setExpanded] = useState(false);

  if (toasts.length === 0) return null;

  return (
    <div
      className="ux u070-dock"
      role="region"
      aria-label="Thông báo"
      aria-live="polite"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <div className="u070-stack">
        {toasts.slice(0, 4).map((item, idx) => {
          const yOffset = expanded ? idx * 70 : idx * 12;
          const scale = expanded ? 1 : Math.max(0.86, 1 - idx * 0.05);
          const opacity = idx > 2 && !expanded ? 0 : 1 - idx * 0.12;
          const Icon =
            item.kind === 'ok'
              ? Check
              : item.kind === 'warn'
                ? AlertTriangle
                : item.kind === 'err'
                  ? XCircle
                  : Info;

          return (
            <div
              key={item.id}
              className="u070-item"
              role={item.kind === 'err' ? 'alert' : 'status'}
              style={{
                '--c': KIND_COLOR[item.kind],
                transform: `translateY(${yOffset}px) scale(${scale})`,
                opacity,
                zIndex: 40 - idx,
              } as React.CSSProperties}
            >
              <span className="u070-ic" aria-hidden="true">
                <Icon size={17} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-semibold leading-tight text-[var(--ink-primary)] truncate">
                  {item.title}
                </div>
                {item.subtitle && (
                  <div className="text-[12px] text-[var(--ink-muted)] truncate mt-0.5">
                    {item.subtitle}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(item.id)}
                aria-label="Đóng thông báo"
                className="w-7 h-7 rounded-full grid place-items-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
