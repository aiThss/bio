import {
  Mail,
  Globe,
  Code2,
  Coffee,
  Link as LinkIcon,
  Sparkles,
  Smartphone,
  Cpu,
  MessageCircle,
} from 'lucide-react';

export function SocialOrLinkIcon({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const key = (name || '').toLowerCase();
  if (key === 'telegram') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21.5 4.5L2.8 11.7c-.9.35-.88 1.63.04 1.94l4.6 1.54 1.8 5.4c.28.83 1.35 1.04 1.92.37l2.6-3.04 4.74 3.48c.78.57 1.88.14 2.08-.81L22.9 5.9c.18-.94-.54-1.74-1.4-1.4z" />
        <path d="M7.5 15.2l11.2-7.4" />
      </svg>
    );
  }
  if (key === 'github') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    );
  }
  if (key === 'mail' || key === 'email') return <Mail size={size} />;
  if (key === 'coffee' || key === 'donate') return <Coffee size={size} />;
  if (key === 'code') return <Code2 size={size} />;
  if (key === 'globe') return <Globe size={size} />;
  if (key === 'sparkles') return <Sparkles size={size} />;
  if (key === 'phone' || key === 'apk') return <Smartphone size={size} />;
  if (key === 'cpu' || key === 'rust') return <Cpu size={size} />;
  if (key === 'zalo' || key === 'chat') return <MessageCircle size={size} />;
  return <LinkIcon size={size} />;
}
