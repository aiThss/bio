import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Globe,
  Layers,
  Share2,
} from 'lucide-react';
import type { BioShowcase } from '../types';
import { LiquidGlassCard } from './LiquidGlassCard';
import { MagneticArrowButton } from './lucian/MagneticArrowButton';
import { CopyCheckButton } from './lucian/CopyCheckButton';
import { GlassShimmerButton, ShinyGlassBadge } from './uiverse/UiverseControls';
import { SocialOrLinkIcon } from './BrandIcons';

interface ProductShowcasePageProps {
  showcase: BioShowcase;
  allShowcases: BioShowcase[];
  onBack: () => void;
  onSelectOther: (slug: string) => void;
  onTrackClick: (id: string) => void;
  onNotify: (kind: 'ok' | 'info' | 'warn' | 'err', title: string, subtitle?: string) => void;
}

export function ProductShowcasePage({
  showcase,
  allShowcases,
  onBack,
  onSelectOther,
  onTrackClick,
  onNotify,
}: ProductShowcasePageProps) {
  const shareUrl = `${window.location.origin}/p/${showcase.slug}`;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${showcase.name} · aiThss Studio`,
          text: showcase.tagline,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      onNotify('ok', 'Đã sao chép liên kết giới thiệu', shareUrl);
    } catch {
      // user cancelled
    }
  };

  const others = allShowcases.filter((s) => s.slug !== showcase.slug);

  return (
    <motion.article
      key={showcase.slug}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
      className="space-y-5"
    >
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="liquid-pill inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-[var(--ink-primary)] cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Quay lại Hồ sơ</span>
        </button>

        <GlassShimmerButton onClick={handleShare} className="px-3.5 py-2 text-xs">
          <Share2 size={14} />
          <span>Chia sẻ trang</span>
        </GlassShimmerButton>
      </div>

      {/* Flagship Product Hero Card */}
      <LiquidGlassCard className="p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 rounded-full blur-3xl opacity-25"
          style={{ background: showcase.accent }}
        />

        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <ShinyGlassBadge accent={showcase.accent}>{showcase.badge || 'Showcase'}</ShinyGlassBadge>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-num bg-[var(--ux-surface-2)] text-[var(--ink-secondary)] border border-[var(--ux-line)]">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: showcase.accent }}
            />
            {showcase.status}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-[var(--ink-primary)]">
          {showcase.name}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
          {showcase.tagline}
        </p>

        {/* Primary CTA Row */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {showcase.liveUrl && (
            <MagneticArrowButton
              label={`Mở ${showcase.domain || showcase.name}`}
              activeLabel="Đang chuyển hướng…"
              href={showcase.liveUrl}
              onClick={() => onTrackClick(showcase.id)}
            />
          )}

          {showcase.downloadUrl && (
            <a
              href={showcase.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onTrackClick(showcase.id)}
              className="ui-glass-shimmer px-5 py-3 text-sm no-underline"
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                <Download size={16} />
                <span>Tải bản phát hành / APK</span>
              </span>
              <span className="ui-glass-shimmer-beam" aria-hidden="true">
                <span />
              </span>
            </a>
          )}

          {showcase.repoUrl && showcase.repoUrl !== showcase.liveUrl && (
            <a
              href={showcase.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-pill inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] no-underline"
            >
              <SocialOrLinkIcon name="github" size={16} />
              <span>Mã nguồn GitHub</span>
            </a>
          )}
        </div>

        {/* Copyable Domain Bar */}
        {showcase.domain && (
          <div className="mt-6 max-w-md">
            <div className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--ink-muted)] mb-1.5 flex items-center gap-1.5">
              <Globe size={12} />
              <span>Địa chỉ truy cập chính thức</span>
            </div>
            <CopyCheckButton
              value={showcase.liveUrl || `https://${showcase.domain}`}
              prefix="URL"
              label="Sao chép đường dẫn dự án"
              onCopied={() =>
                onNotify('ok', `Đã sao chép link ${showcase.name}`, showcase.domain)
              }
            />
          </div>
        )}
      </LiquidGlassCard>

      {/* Overview & Feature Highlights Bento */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <LiquidGlassCard className="p-6 md:col-span-7">
          <h2 className="text-sm font-mono-num uppercase tracking-wider text-[var(--accent)] mb-3">
            Giá trị cốt lõi
          </h2>
          <p className="text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {showcase.summary}
          </p>

          <div className="mt-5 pt-4 border-t border-[var(--ux-line)]">
            <div className="text-xs font-semibold text-[var(--ink-muted)] flex items-center gap-1.5 mb-2.5">
              <Layers size={14} />
              <span>Công nghệ & Nền tảng</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {showcase.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full text-xs font-mono-num bg-[var(--ux-surface-2)] text-[var(--ink-primary)] border border-[var(--ux-line)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard className="p-6 md:col-span-5">
          <h2 className="text-sm font-mono-num uppercase tracking-wider text-[var(--accent-mint)] mb-3">
            Tính năng nổi bật
          </h2>
          <ul className="space-y-3 m-0 p-0 list-none">
            {showcase.highlights.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)] leading-snug"
              >
                <CheckCircle2
                  size={16}
                  className="shrink-0 mt-0.5"
                  style={{ color: showcase.accent }}
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </LiquidGlassCard>
      </div>

      {/* Other Products Strip */}
      {others.length > 0 && (
        <section className="space-y-3 pt-1">
          <h2 className="text-xs font-mono-num uppercase tracking-wider text-[var(--ink-muted)] px-1">
            Khám phá thêm sản phẩm khác
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {others.map((item) => (
              <LiquidGlassCard
                key={item.id}
                interactive
                onClick={() => onSelectOther(item.slug)}
                className="p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.accent }}
                    />
                    <span className="font-bold text-sm truncate text-[var(--ink-primary)]">
                      {item.name}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] truncate mt-1">
                    {item.domain}
                  </div>
                </div>
                <span className="text-xs font-mono-num text-[var(--accent)] shrink-0">
                  Xem →
                </span>
              </LiquidGlassCard>
            ))}
          </div>
        </section>
      )}
    </motion.article>
  );
}
