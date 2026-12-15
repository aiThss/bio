// Lucian UX/UI Prompt #008 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#008
import { useEffect, useRef, useState } from 'react';

interface CopyCheckButtonProps {
  value: string;
  label?: string;
  prefix?: string;
  copiedText?: string;
  onCopied?: (value: string) => void;
}

export function CopyCheckButton({
  value,
  label = 'Sao chép',
  prefix,
  copiedText = 'Đã sao chép',
  onCopied,
}: CopyCheckButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current);
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
    } catch {
      // ignore clipboard restrictions
    }

    window.clearTimeout(timerRef.current);
    setCopied(true);
    onCopied?.(value);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={`ux u008-inline ${copied ? 'is-copied' : ''}`}>
      <div className="u008-inline-val">
        {prefix && (
          <span className="mr-2 text-[var(--accent)] font-semibold select-none">
            {prefix}
          </span>
        )}
        <span>{value}</span>
      </div>
      <button
        type="button"
        className="u008-btn"
        aria-label={label}
        onClick={handleCopy}
      >
        <svg className="u008-cp" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
          <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
        </svg>
        <svg className="u008-ok" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5.5 12.5l4.2 4.2L18.5 8" />
        </svg>
      </button>
      <span className="u008-tip" role="status">
        {copied ? copiedText : ''}
      </span>
    </div>
  );
}
