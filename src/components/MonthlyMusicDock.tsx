import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronUp,
  ChevronDown,
  SkipBack,
  SkipForward,
  CalendarDays,
  Disc3,
  ExternalLink,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BioMusicConfig, MusicTrack } from '../types';
import { PlayPauseMorphButton } from './lucian/PlayPauseMorphButton';

interface YTPlayer {
  loadVideoById: (id: string) => void;
  cueVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: () => void;
            onStateChange?: (e: { data: number }) => void;
            onError?: () => void;
          };
        },
      ) => YTPlayer;
      PlayerState: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;
function loadYouTubeApi(): Promise<void> {
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    document.head.appendChild(script);
  });
  return ytApiPromise;
}

interface MonthlyMusicDockProps {
  music: BioMusicConfig;
  activeMonth: number;
  onSelectMonth: (month: number) => void;
  onNotify: (kind: 'ok' | 'info' | 'warn' | 'err', title: string, subtitle?: string) => void;
}

const EQ_BARS = [42, 78, 56, 92, 64];

export function MonthlyMusicDock({
  music,
  activeMonth,
  onSelectMonth,
  onNotify,
}: MonthlyMusicDockProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ytReady, setYtReady] = useState(false);

  const ytHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const shouldAutoPlayRef = useRef(false);

  const playlist = useMemo(() => {
    const found = music.monthlyPlaylists?.[String(activeMonth)];
    if (found && found.tracks?.length) return found;
    return music.monthlyPlaylists?.['12'] || Object.values(music.monthlyPlaylists || {})[0];
  }, [music, activeMonth]);

  const tracks: MusicTrack[] = playlist?.tracks || [];
  const currentTrack = tracks[trackIndex] || tracks[0];

  useEffect(() => {
    setTrackIndex(0);
    setProgress(0);
  }, [activeMonth]);

  const playNext = useCallback(() => {
    if (tracks.length === 0) return;
    shouldAutoPlayRef.current = true;
    setTrackIndex((idx) => (idx + 1) % tracks.length);
  }, [tracks.length]);

  const playPrev = useCallback(() => {
    if (tracks.length === 0) return;
    shouldAutoPlayRef.current = true;
    setTrackIndex((idx) => (idx - 1 + tracks.length) % tracks.length);
  }, [tracks.length]);

  const playNextRef = useRef(playNext);
  playNextRef.current = playNext;

  // Lazy-init YouTube IFrame API when user first triggers play or opens drawer
  const ensureYouTubePlayer = useCallback(
    async (videoId: string, autoplay: boolean) => {
      if (!videoId || !ytHostRef.current) return;
      await loadYouTubeApi();
      if (!window.YT?.Player || !ytHostRef.current) return;

      if (ytPlayerRef.current) {
        if (autoplay) {
          ytPlayerRef.current.loadVideoById(videoId);
        } else {
          ytPlayerRef.current.cueVideoById(videoId);
        }
        return;
      }

      ytPlayerRef.current = new window.YT.Player(ytHostRef.current, {
        height: 180,
        width: 320,
        videoId,
        playerVars: {
          autoplay: autoplay ? 1 : 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            setYtReady(true);
            if (autoplay) {
              ytPlayerRef.current?.playVideo();
            }
          },
          onStateChange: (event) => {
            const S = window.YT?.PlayerState;
            if (!S) return;
            if (event.data === S.PLAYING) {
              setIsPlaying(true);
            } else if (event.data === S.PAUSED) {
              setIsPlaying(false);
            } else if (event.data === S.ENDED) {
              playNextRef.current();
            }
          },
          onError: () => {
            setIsPlaying(false);
            onNotify(
              'warn',
              'Bài hát hiện bị hạn chế nhúng',
              'Chuyển sang bài tiếp theo trong danh sách tháng…',
            );
            playNextRef.current();
          },
        },
      });
    },
    [onNotify],
  );

  // Sync track changes when already playing or queued
  useEffect(() => {
    if (!currentTrack) return;
    setProgress(0);

    if (currentTrack.audioUrl) {
      ytPlayerRef.current?.pauseVideo();
      const audio = audioRef.current;
      if (audio) {
        audio.src = currentTrack.audioUrl;
        audio.muted = muted;
        if (shouldAutoPlayRef.current || isPlaying) {
          shouldAutoPlayRef.current = false;
          audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      }
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    if (currentTrack.youtubeId && (shouldAutoPlayRef.current || ytReady)) {
      const auto = shouldAutoPlayRef.current || isPlaying;
      shouldAutoPlayRef.current = false;
      void ensureYouTubePlayer(currentTrack.youtubeId, auto);
    }
  }, [currentTrack?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track progress bar cleanly every 600ms while playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      if (currentTrack?.audioUrl && audioRef.current) {
        const d = audioRef.current.duration || 0;
        const c = audioRef.current.currentTime || 0;
        if (d > 0) setProgress(c / d);
      } else if (ytPlayerRef.current) {
        try {
          const d = ytPlayerRef.current.getDuration();
          const c = ytPlayerRef.current.getCurrentTime();
          if (d > 0) setProgress(c / d);
        } catch {
          // ignore before ready
        }
      }
    }, 600);
    return () => window.clearInterval(id);
  }, [isPlaying, currentTrack?.audioUrl]);

  // Clean up YT player on unmount
  useEffect(() => {
    return () => {
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
    };
  }, []);

  const togglePlay = async () => {
    if (!currentTrack) return;
    if (currentTrack.audioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (!audioRef.current.src) audioRef.current.src = currentTrack.audioUrl;
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch {
          onNotify('err', 'Không thể phát tệp âm thanh', currentTrack.title);
        }
      }
      return;
    }

    if (!currentTrack.youtubeId) return;
    if (!ytPlayerRef.current) {
      setIsPlaying(true);
      await ensureYouTubePlayer(currentTrack.youtubeId, true);
      return;
    }

    if (isPlaying) {
      ytPlayerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      ytPlayerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) audioRef.current.muted = next;
    if (ytPlayerRef.current) {
      if (next) ytPlayerRef.current.mute();
      else ytPlayerRef.current.unMute();
    }
  };

  const selectTrack = (index: number) => {
    shouldAutoPlayRef.current = true;
    if (index === trackIndex) {
      void togglePlay();
    } else {
      setTrackIndex(index);
    }
  };

  if (!music.enabled || !currentTrack) return null;

  const thumbUrl = currentTrack.youtubeId
    ? `https://i.ytimg.com/vi/${currentTrack.youtubeId}/hqdefault.jpg`
    : '';

  return (
    <>
      {/* Hidden YouTube & MP3 Audio Engines (always mounted for seamless playback) */}
      <div
        aria-hidden="true"
        className="fixed -left-[9999px] -top-[9999px] w-[320px] h-[180px] opacity-0 pointer-events-none"
      >
        <div ref={ytHostRef} />
      </div>
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => playNext()}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      {/* Expanded 12-Month Playlist Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label="Danh sách nhạc 12 tháng"
              initial={{ y: 48, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 48, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="liquid-card w-full max-w-[540px] max-h-[82dvh] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--ux-line)]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider text-[var(--accent)]">
                    <CalendarDays size={13} />
                    <span>Vibe Âm Nhạc 12 Tháng</span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold truncate mt-0.5">
                    {playlist?.name || `Tháng ${activeMonth}`}
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)] truncate">
                    {playlist?.vibe}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Thu gọn trình phát nhạc"
                  className="liquid-pill w-9 h-9 grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] shrink-0"
                >
                  <ChevronDown size={18} />
                </button>
              </div>

              {/* 12 Month Selector Grid (6x2 — all 12 months visible without clipping) */}
              <div className="px-4 py-3 border-b border-[var(--ux-line)]">
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                    const selected = m === activeMonth;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onSelectMonth(m)}
                        className={`py-1.5 rounded-xl text-xs font-mono-num font-semibold transition cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent)] text-[var(--ux-accent-ink)] shadow-sm'
                            : 'bg-[var(--ux-surface-2)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        T{m}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Now Playing Banner */}
              <div className="px-5 py-3.5 flex items-center gap-3.5 bg-[var(--ux-surface-2)]/60 border-b border-[var(--ux-line)]">
                <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-[var(--glass-rim)] bg-black/30">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={currentTrack.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-[var(--accent)]">
                      <Disc3 size={24} className={isPlaying ? 'animate-spin' : ''} />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold truncate text-[var(--ink-primary)]">
                    {currentTrack.title}
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)] truncate">
                    {currentTrack.artist}
                  </div>
                  <div className="mt-2 h-1 rounded-full bg-[var(--ux-line-2)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] transition-all duration-300"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={playPrev}
                    aria-label="Bài trước"
                    className="w-8 h-8 rounded-full grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition"
                  >
                    <SkipBack size={16} />
                  </button>
                  <PlayPauseMorphButton
                    playing={isPlaying}
                    progress={progress}
                    onToggle={togglePlay}
                  />
                  <button
                    type="button"
                    onClick={playNext}
                    aria-label="Bài kế tiếp"
                    className="w-8 h-8 rounded-full grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition"
                  >
                    <SkipForward size={16} />
                  </button>
                </div>
              </div>

              {/* Track List (5 Tracks for Selected Month) */}
              <div className="p-3 overflow-y-auto space-y-1.5">
                {tracks.map((track, idx) => {
                  const active = idx === trackIndex;
                  return (
                    <div
                      key={track.id}
                      onClick={() => selectTrack(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectTrack(idx);
                        }
                      }}
                      className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition cursor-pointer ${
                        active
                          ? 'bg-[var(--ux-accent-soft)] border border-[var(--accent)]/40'
                          : 'hover:bg-[var(--ux-surface-2)] border border-transparent'
                      }`}
                    >
                      <span className="w-6 text-center font-mono-num text-xs text-[var(--ink-muted)] shrink-0">
                        {active && isPlaying ? (
                          <span className="u007-eq-mini is-play justify-center">
                            {[55, 95, 70].map((h, b) => (
                              <i
                                key={b}
                                style={
                                  { '--h': h, '--d': (b * 0.25).toFixed(2) } as React.CSSProperties
                                }
                              />
                            ))}
                          </span>
                        ) : (
                          String(idx + 1).padStart(2, '0')
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-sm font-semibold truncate ${
                            active ? 'text-[var(--accent)]' : 'text-[var(--ink-primary)]'
                          }`}
                        >
                          {track.title}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] truncate">
                          {track.artist}
                        </div>
                      </div>
                      {track.tag && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10.5px] font-mono-num bg-[var(--ux-surface-2)] text-[var(--ink-secondary)] shrink-0">
                          {track.tag}
                        </span>
                      )}
                      {track.youtubeId && (
                        <a
                          href={`https://www.youtube.com/watch?v=${track.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          aria-label={`Mở ${track.title} trên YouTube`}
                          className="w-7 h-7 rounded-full grid place-items-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition shrink-0"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Footer controls */}
              <div className="px-5 py-3 border-t border-[var(--ux-line)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span>
                  Bài {trackIndex + 1}/{tracks.length} · Tháng {activeMonth}
                </span>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full hover:bg-[var(--ux-surface-2)] text-[var(--ink-secondary)] transition cursor-pointer"
                >
                  {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  <span>{muted ? 'Đang tắt tiếng' : 'Âm thanh bật'}</span>
                </button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Liquid Glass Music Pill */}
      <aside
        aria-label="Trình phát nhạc theo tháng"
        className="fixed left-1/2 -translate-x-1/2 bottom-dock-safe z-40 w-[min(460px,calc(100vw-24px))]"
      >
        <div className="liquid-pill px-2.5 py-2 flex items-center gap-2.5">
          <PlayPauseMorphButton
            playing={isPlaying}
            progress={progress}
            onToggle={togglePlay}
          />

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="min-w-0 flex-1 text-left py-0.5 px-1 rounded-xl hover:bg-white/5 transition cursor-pointer"
          >
            <div className="flex items-center gap-1.5">
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold bg-[var(--ux-accent-soft)] text-[var(--accent)] shrink-0">
                T{activeMonth}
              </span>
              <span className="text-[13.5px] font-semibold truncate text-[var(--ink-primary)]">
                {currentTrack.title}
              </span>
            </div>
            <div className="text-[11.5px] text-[var(--ink-muted)] truncate mt-0.5">
              {currentTrack.artist} · {tracks.length} bài tháng {activeMonth}
            </div>
          </button>

          <div
            className={`u007-eq-mini hidden sm:flex mr-1 ${isPlaying ? 'is-play' : ''}`}
            aria-hidden="true"
          >
            {EQ_BARS.map((h, idx) => (
              <i
                key={idx}
                style={{ '--h': h, '--d': (idx * 0.17).toFixed(2) } as React.CSSProperties}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={playNext}
            aria-label="Chuyển bài tiếp theo"
            className="w-9 h-9 rounded-full grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition shrink-0"
          >
            <SkipForward size={16} />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở danh sách nhạc 12 tháng"
            className="w-9 h-9 rounded-full grid place-items-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-white/10 transition shrink-0"
          >
            <ChevronUp size={17} />
          </button>
        </div>
      </aside>
    </>
  );
}
