import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Share2, Snowflake, Sparkles } from 'lucide-react';
import type { BioData, ThemeMode, ToastMessage } from './types';
import { getCurrentMonthVN, getSeasonPalette } from './lib/seasons';
import { SeasonalCanvas } from './components/SeasonalCanvas';
import { BioHomeView } from './components/BioHomeView';
import { ProductShowcasePage } from './components/ProductShowcasePage';
import { MonthlyMusicDock } from './components/MonthlyMusicDock';
import { ContactModal, DonateModal, QrBioModal } from './components/Modals';
import { StackingToasts } from './components/lucian/StackingToasts';
import { ThemeGlassSwitch } from './components/uiverse/UiverseControls';

function getShowcaseSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/p\/([a-z0-9-]+)\/?$/i);
  return match ? match[1].toLowerCase() : null;
}

function formatHanoiTime(): string {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '';
  }
}

export function App() {
  const [data, setData] = useState<BioData | null>(null);
  const [error, setError] = useState('');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('aithss-bio-theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });
  const [seasonalEnabled, setSeasonalEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('aithss-bio-seasonal');
    return saved === null ? true : saved === '1';
  });
  const [activeMonth, setActiveMonth] = useState<number>(() => getCurrentMonthVN());
  const [showcaseSlug, setShowcaseSlug] = useState<string | null>(() =>
    getShowcaseSlugFromPath(window.location.pathname),
  );
  const [clock, setClock] = useState<string>(() => formatHanoiTime());

  const [donateOpen, setDonateOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastSeqRef = useRef(0);

  const notify = useCallback(
    (kind: ToastMessage['kind'], title: string, subtitle?: string) => {
      const id = ++toastSeqRef.current;
      setToasts((prev) => [{ id, kind, title, subtitle }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load clean Bio Data v2 from backend
  useEffect(() => {
    let active = true;
    fetch('/api/bio', { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<BioData>;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
        if (!localStorage.getItem('aithss-bio-theme') && payload.profile?.defaultTheme) {
          setTheme(payload.profile.defaultTheme);
        }
        if (localStorage.getItem('aithss-bio-seasonal') === null && payload.profile) {
          setSeasonalEnabled(payload.profile.seasonalEffects !== false);
        }
        if (payload.music?.overrideMonth && !payload.music.autoDetectMonth) {
          setActiveMonth(payload.music.overrideMonth);
        } else if (payload.music?.overrideMonth) {
          setActiveMonth(payload.music.overrideMonth);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(`Không thể tải dữ liệu hồ sơ (${err.message}).`);
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync theme & seasonal aurora tokens to document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    localStorage.setItem('aithss-bio-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#07080c' : '#eef1f6');
    }
  }, [theme]);

  useEffect(() => {
    const season = getSeasonPalette(activeMonth);
    const root = document.documentElement;
    root.style.setProperty('--aura-a', season.auraA);
    root.style.setProperty('--aura-b', season.auraB);
    root.style.setProperty('--aura-c', season.auraC);
    if (theme === 'dark') {
      root.style.setProperty('--accent', season.accentHex);
    } else {
      root.style.setProperty('--accent', '#1d4ed8');
    }
  }, [activeMonth, theme]);

  // Live Hanoi clock
  useEffect(() => {
    const id = window.setInterval(() => setClock(formatHanoiTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  // Browser back/forward SPA history sync
  useEffect(() => {
    const onPop = () => {
      setShowcaseSlug(getShowcaseSlugFromPath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateShowcase = useCallback((slug: string | null) => {
    setShowcaseSlug(slug);
    const target = slug ? `/p/${slug}` : '/';
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeShowcase = useMemo(() => {
    if (!showcaseSlug || !data) return null;
    return data.showcases.find((s) => s.slug === showcaseSlug) || null;
  }, [showcaseSlug, data]);

  // Update dynamic document title
  useEffect(() => {
    if (!data) return;
    if (activeShowcase) {
      document.title = `${activeShowcase.name} · ${data.profile.brand} Studio`;
    } else {
      document.title = `${data.profile.name} · ${data.profile.brand} Studio`;
    }
  }, [data, activeShowcase]);

  const trackClick = useCallback((id: string) => {
    fetch(`/api/click/${encodeURIComponent(id)}`, { method: 'POST' }).catch(() => {});
  }, []);

  const handleShareBio = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: data ? `${data.profile.name} · ${data.profile.brand}` : 'aiThss Bio',
          text: data?.profile.bio || '',
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      notify('ok', 'Đã sao chép liên kết trang', url);
    } catch {
      // ignore user cancel
    }
  };

  const toggleSeasonal = () => {
    setSeasonalEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('aithss-bio-seasonal', next ? '1' : '0');
      notify(
        'info',
        next ? 'Đã bật hiệu ứng theo mùa' : 'Đã tắt hiệu ứng hạt nền',
        `Tháng ${activeMonth} · ${getSeasonPalette(activeMonth).label}`,
      );
      return next;
    });
  };

  const bioUrl = data?.profile?.domain
    ? `https://${data.profile.domain}`
    : window.location.origin;

  return (
    <div className="relative min-h-dvh">
      {/* Global SVG Liquid Glass Refractive Filter (used selectively on desktop) */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute pointer-events-none"
      >
        <defs>
          <filter id="liquid-glass-refract" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014 0.02"
              numOctaves="2"
              seed="4"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.2"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Atmospheric Layered Aurora & Subtle Architectural Grid */}
      <div className="ambient-stage" aria-hidden="true">
        <div className="ambient-orb ambient-orb-a" />
        <div className="ambient-orb ambient-orb-b" />
        <div className="ambient-orb ambient-orb-c" />
      </div>
      <div className="ambient-grid" aria-hidden="true" />

      {/* Seasonal GPU-friendly Particle Canvas */}
      <SeasonalCanvas month={activeMonth} enabled={seasonalEnabled} theme={theme} />

      {/* Stacking Liquid Toasts (Lucian #070) */}
      <StackingToasts toasts={toasts} onDismiss={dismissToast} />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-[1040px] mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-dock-safe">
        {/* Top Floating Glass Bar */}
        <header className="flex items-center justify-between gap-3 mb-5 sm:mb-7">
          <button
            type="button"
            onClick={() => navigateShowcase(null)}
            className="liquid-pill inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono-num text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer min-w-0"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            <span className="truncate">
              Hà Nội · {clock || 'GMT+7'}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSeasonal}
              aria-label={seasonalEnabled ? 'Tắt hiệu ứng theo mùa' : 'Bật hiệu ứng theo mùa'}
              title={seasonalEnabled ? 'Tắt hiệu ứng mùa' : 'Bật hiệu ứng mùa'}
              className={`liquid-pill w-9 h-9 grid place-items-center transition cursor-pointer ${
                seasonalEnabled ? 'text-[var(--accent)]' : 'text-[var(--ink-muted)]'
              }`}
            >
              {activeMonth === 12 ? <Snowflake size={16} /> : <Sparkles size={16} />}
            </button>

            <button
              type="button"
              onClick={handleShareBio}
              aria-label="Chia sẻ trang Bio"
              title="Chia sẻ liên kết"
              className="liquid-pill w-9 h-9 grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <Share2 size={15} />
            </button>

            <ThemeGlassSwitch
              theme={theme}
              onToggle={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            />
          </div>
        </header>

        {/* Main Viewport */}
        <main>
          {error ? (
            <div className="liquid-card p-8 text-center space-y-3">
              <div className="text-base font-bold text-rose-400">{error}</div>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="liquid-pill px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                Tải lại trang
              </button>
            </div>
          ) : !data ? (
            <div className="space-y-4" aria-busy="true" aria-label="Đang tải hồ sơ">
              <div className="liquid-card h-64 animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="liquid-card h-48 animate-pulse" />
                <div className="liquid-card h-48 animate-pulse" />
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeShowcase ? (
                <ProductShowcasePage
                  key={activeShowcase.slug}
                  showcase={activeShowcase}
                  allShowcases={data.showcases}
                  onBack={() => navigateShowcase(null)}
                  onSelectOther={(slug) => navigateShowcase(slug)}
                  onTrackClick={trackClick}
                  onNotify={notify}
                />
              ) : (
                <BioHomeView
                  key="home"
                  data={data}
                  activeMonth={activeMonth}
                  onOpenShowcase={(slug) => navigateShowcase(slug)}
                  onOpenDonate={() => setDonateOpen(true)}
                  onOpenQr={() => setQrOpen(true)}
                  onOpenContact={() => setContactOpen(true)}
                  onTrackClick={trackClick}
                />
              )}
            </AnimatePresence>
          )}
        </main>

        {/* Clean Commercial Footer */}
        <footer className="mt-10 pt-5 border-t border-[var(--ux-line)] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <div>
            © {new Date().getFullYear()} {data?.profile.name || 'Nguyễn Danh Thái'} ·{' '}
            <span className="font-mono-num text-[var(--ink-secondary)]">
              {data?.profile.brand || 'aiThss'}
            </span>
          </div>
          <div className="font-mono-num">
            {data?.profile.domain || 'danhthai.id.vn'}
          </div>
        </footer>
      </div>

      {/* Persistent Floating Monthly Music Dock (12 Months × 5 Tracks) */}
      {data?.music && (
        <MonthlyMusicDock
          music={data.music}
          activeMonth={activeMonth}
          onSelectMonth={(m) => {
            setActiveMonth(m);
            notify(
              'info',
              `Đã chuyển sang nhạc Tháng ${m}`,
              data.music.monthlyPlaylists?.[String(m)]?.name || `Tháng ${m}`,
            );
          }}
          onNotify={notify}
        />
      )}

      {/* Liquid Glass Modals */}
      {data && (
        <>
          <DonateModal
            open={donateOpen}
            donate={data.donate}
            onClose={() => setDonateOpen(false)}
            onNotify={notify}
          />
          <QrBioModal
            open={qrOpen}
            url={bioUrl}
            brandName={data.profile.brand || 'aiThss'}
            onClose={() => setQrOpen(false)}
            onNotify={notify}
          />
          <ContactModal
            open={contactOpen}
            socials={data.socials}
            onClose={() => setContactOpen(false)}
            onNotify={notify}
          />
        </>
      )}
    </div>
  );
}
