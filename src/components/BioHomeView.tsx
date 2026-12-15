import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeCheck,
  Coffee,
  MapPin,
  MessageSquareHeart,
  QrCode,
  Sparkles,
} from 'lucide-react';
import type { BioData, BioLink } from '../types';
import { getSeasonPalette } from '../lib/seasons';
import { LiquidGlassCard } from './LiquidGlassCard';
import { LiquidGlassButton } from './lucian/LiquidGlassButton';
import { RollingLabelButton } from './lucian/RollingLabelButton';
import { GlassShimmerButton, ShinyGlassBadge } from './uiverse/UiverseControls';
import { SocialOrLinkIcon } from './BrandIcons';

interface BioHomeViewProps {
  data: BioData;
  activeMonth: number;
  onOpenShowcase: (slug: string) => void;
  onOpenDonate: () => void;
  onOpenQr: () => void;
  onOpenContact: () => void;
  onTrackClick: (id: string) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.48,
      ease: [0.2, 0.8, 0.2, 1] as const,
    },
  }),
};

export function BioHomeView({
  data,
  activeMonth,
  onOpenShowcase,
  onOpenDonate,
  onOpenQr,
  onOpenContact,
  onTrackClick,
}: BioHomeViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const season = getSeasonPalette(activeMonth);
  const { profile, socials, showcases, links, categories, donate } = data;

  const filteredLinks = useMemo(() => {
    if (selectedCategory === 'all') return links;
    return links.filter((l) => l.category === selectedCategory);
  }, [links, selectedCategory]);

  const handleLinkClick = (link: BioLink, e: React.MouseEvent) => {
    onTrackClick(link.id);
    if (link.url === '#donate') {
      e.preventDefault();
      onOpenDonate();
    } else if (link.url === '#qr') {
      e.preventDefault();
      onOpenQr();
    } else if (link.url === '#contact') {
      e.preventDefault();
      onOpenContact();
    } else if (link.url.startsWith('/p/')) {
      e.preventDefault();
      onOpenShowcase(link.url.slice(3));
    }
  };

  return (
    <div className="space-y-6">
      {/* BENTO ROW 1: Flagship Identity + Commercial Credentials */}
      <section
        aria-label="Hồ sơ thương hiệu"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Main Identity Liquid Glass Card */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="lg:col-span-8"
        >
          <LiquidGlassCard className="p-5 sm:p-7 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                {/* Avatar with subtle seasonal liquid rim */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-[3px] rounded-[26px] opacity-80"
                    style={{
                      background: `linear-gradient(135deg, ${season.accentHex}, var(--accent-2), var(--accent-mint))`,
                    }}
                  />
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    width={96}
                    height={96}
                    className="relative w-full h-full object-cover rounded-[23px] bg-[var(--bg-elevated)] border-2 border-[var(--bg-canvas)]"
                  />
                  {profile.status?.visible && (
                    <span
                      title={profile.status.text}
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-[3px] border-[var(--bg-canvas)] flex items-center justify-center"
                      style={{ backgroundColor: profile.status.color || '#34d399' }}
                    >
                      <span
                        className="w-full h-full rounded-full animate-ping opacity-50"
                        style={{ backgroundColor: profile.status.color || '#34d399' }}
                      />
                    </span>
                  )}
                </div>

                {/* Identity Typography */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl sm:text-[32px] font-extrabold tracking-tight leading-tight text-[var(--ink-primary)]">
                      {profile.name}
                    </h1>
                    {profile.verified && (
                      <span
                        aria-label="Tài khoản chính chủ"
                        title="Hồ sơ chính chủ đã xác minh"
                        className="inline-flex items-center text-[var(--accent-2)]"
                      >
                        <BadgeCheck size={22} />
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px] font-mono-num text-[var(--ink-muted)]">
                    <span className="text-[var(--accent)] font-semibold">
                      {profile.brand}
                    </span>
                    <span>·</span>
                    <span>{profile.handle}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {profile.location}
                    </span>
                  </div>

                  <p className="mt-2 text-xs sm:text-sm font-medium text-[var(--ink-primary)]/90">
                    {profile.role}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                {profile.bio}
              </p>

              {/* Social Pills */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target={s.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel={s.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                    className="liquid-pill inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline"
                  >
                    <SocialOrLinkIcon name={s.icon} size={15} />
                    <span>{s.name}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Primary CTA Row (Lucian #001 + Uiverse Shimmer + QR) */}
            <div className="mt-6 pt-5 border-t border-[var(--ux-line)] flex flex-wrap items-center gap-3">
              <LiquidGlassButton
                label="Kết nối hợp tác"
                doneLabel="Đã mở liên hệ"
                icon={<MessageSquareHeart size={16} />}
                width={196}
                onClick={onOpenContact}
              />

              {donate.enabled && (
                <GlassShimmerButton onClick={onOpenDonate} className="h-[54px] px-5 text-sm">
                  <Coffee size={16} />
                  <span>Ủng hộ · VietQR</span>
                </GlassShimmerButton>
              )}

              <GlassShimmerButton
                onClick={onOpenQr}
                ariaLabel="Mở mã QR chia sẻ Bio"
                className="h-[54px] w-[54px] !px-0"
              >
                <QrCode size={18} />
              </GlassShimmerButton>
            </div>
          </LiquidGlassCard>
        </motion.div>

        {/* Right Credentials & Seasonal Aura Bento Tile */}
        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4"
        >
          {/* Availability & Metrics Tile */}
          <LiquidGlassCard className="p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                {profile.status?.text || 'Sẵn sàng hợp tác'}
              </span>
              <span className="text-[11px] font-mono-num text-[var(--ink-muted)] whitespace-nowrap">
                {profile.domain || 'danhthai.id.vn'}
              </span>
            </div>

            <div className="space-y-2">
              {(profile.metrics || []).map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-[var(--ux-surface-2)] border border-[var(--ux-line)] px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-[var(--ink-muted)] whitespace-nowrap">
                    {m.label}
                  </span>
                  <span className="text-xs sm:text-sm font-bold font-mono-num text-[var(--ink-primary)] whitespace-nowrap">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          </LiquidGlassCard>

          {/* Seasonal Vibe Card */}
          <LiquidGlassCard className="p-5 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent)] whitespace-nowrap">
                <Sparkles size={13} />
                <span>Vibe Tháng {activeMonth}</span>
              </span>
              <ShinyGlassBadge accent={season.accentHex} className="whitespace-nowrap">
                {season.shortLabel}
              </ShinyGlassBadge>
            </div>
            <div>
              <div className="text-base font-bold text-[var(--ink-primary)] leading-snug">
                {season.label}
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-1 leading-relaxed">
                Giao diện kính lỏng tự điều chỉnh sắc độ theo mùa cùng danh sách 5 bài nhạc hợp tâm trạng ngay ở thanh phát phía dưới.
              </p>
            </div>
          </LiquidGlassCard>
        </motion.div>
      </section>

      {/* BENTO ROW 2: Live Products & Promotional Showcases (/p/:slug) */}
      {showcases.length > 0 && (
        <section aria-label="Hệ sinh thái sản phẩm" className="space-y-3.5">
          <div className="flex items-end justify-between gap-3 px-1">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent)]">
                Sản phẩm & Dự án tiêu biểu
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] mt-0.5">
                Hệ sinh thái đang vận hành
              </h2>
            </div>
            <span className="hidden sm:inline-block text-xs text-[var(--ink-muted)]">
              Chọn từng thẻ để xem trang giới thiệu chi tiết
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {showcases.map((item, idx) => {
              const spanClass =
                idx === 0
                  ? 'md:col-span-7'
                  : idx === 1
                    ? 'md:col-span-5'
                    : idx === 2
                      ? 'md:col-span-5'
                      : idx === 3
                        ? 'md:col-span-7'
                        : 'md:col-span-12';

              return (
                <motion.div
                  key={item.id}
                  custom={idx + 2}
                  initial="hidden"
                  animate="visible"
                  variants={fadeUp}
                  className={spanClass}
                >
                  <LiquidGlassCard
                    interactive
                    onClick={() => {
                      onTrackClick(item.id);
                      onOpenShowcase(item.slug);
                    }}
                    className="p-5 sm:p-6 h-full flex flex-col justify-between gap-4 group"
                  >
                    {/* Subtle Accent Top Glow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-16 -right-12 w-44 h-44 rounded-full blur-3xl opacity-20 group-hover:opacity-35 transition-opacity duration-500"
                      style={{ background: item.accent }}
                    />

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <ShinyGlassBadge accent={item.accent}>
                          {item.badge || 'Product'}
                        </ShinyGlassBadge>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-num text-[var(--ink-muted)]">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: item.accent }}
                          />
                          {item.domain}
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {item.tagline}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {item.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-num bg-[var(--ux-surface-2)] text-[var(--ink-secondary)] border border-[var(--ux-line)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div
                      className="pt-3 border-t border-[var(--ux-line)] flex items-center justify-between gap-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <RollingLabelButton
                        label="Trang giới thiệu"
                        onClick={() => {
                          onTrackClick(item.id);
                          onOpenShowcase(item.slug);
                        }}
                      />

                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onTrackClick(item.id)}
                          aria-label={`Truy cập ${item.name}`}
                          className="liquid-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] no-underline shrink-0"
                        >
                          <span>Mở trực tiếp</span>
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  </LiquidGlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* BENTO ROW 3: Curated Links & Services with Animated Tabs */}
      {links.length > 0 && (
        <section aria-label="Liên kết và dịch vụ" className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <div className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent-2)]">
                Truy cập nhanh
              </div>
              <h2 className="text-xl font-extrabold tracking-tight text-[var(--ink-primary)] mt-0.5">
                Kênh liên hệ & Mã nguồn
              </h2>
            </div>

            {categories.length > 1 && (
              <div
                role="tablist"
                aria-label="Lọc danh mục liên kết"
                className="flex items-center gap-1 p-1 rounded-full bg-[var(--ux-surface-2)] border border-[var(--ux-line)] overflow-x-auto no-scrollbar max-w-full"
              >
                {categories.map((cat) => {
                  const active = cat.id === selectedCategory;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                        active
                          ? 'text-[var(--ux-accent-ink)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="active-cat-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[var(--accent)]"
                        />
                      )}
                      <span className="relative z-10">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredLinks.map((link) => {
              const isExternal = /^https?:\/\//i.test(link.url);
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={isExternal ? '_blank' : undefined}
                  rel={isExternal ? 'noopener noreferrer' : undefined}
                  onClick={(e) => handleLinkClick(link, e)}
                  className="no-underline block group"
                >
                  <LiquidGlassCard
                    interactive
                    className="p-4 sm:p-5 h-full flex items-center gap-3.5"
                  >
                    <span
                      className="w-11 h-11 rounded-2xl grid place-items-center shrink-0 border border-[var(--ux-line)]"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${link.badgeColor || '#38bdf8'} 16%, transparent)`,
                        color: link.badgeColor || 'var(--accent)',
                      }}
                    >
                      <SocialOrLinkIcon name={link.icon} size={20} />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm sm:text-[15px] text-[var(--ink-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                          {link.title}
                        </span>
                        {link.badge && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-semibold shrink-0"
                            style={{
                              backgroundColor: `color-mix(in srgb, ${link.badgeColor || '#38bdf8'} 18%, transparent)`,
                              color: link.badgeColor || 'var(--accent)',
                            }}
                          >
                            {link.badge}
                          </span>
                        )}
                      </div>
                      {link.subtitle && (
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5 line-clamp-2 leading-relaxed">
                          {link.subtitle}
                        </p>
                      )}
                    </div>

                    <span className="w-8 h-8 rounded-full grid place-items-center text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition shrink-0">
                      <ArrowUpRight size={17} />
                    </span>
                  </LiquidGlassCard>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
