export interface ProfileMetric {
  label: string;
  value: string;
}

export interface BioProfile {
  name: string;
  brand: string;
  handle: string;
  role: string;
  bio: string;
  avatar: string;
  location: string;
  domain: string;
  verified: boolean;
  defaultTheme: 'dark' | 'light';
  seasonalEffects: boolean;
  status: {
    text: string;
    color: string;
    visible: boolean;
  };
  metrics: ProfileMetric[];
}

export interface BioSocial {
  id: string;
  name: string;
  handle?: string;
  url: string;
  icon: string;
  active: boolean;
}

export interface BioDonate {
  enabled: boolean;
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  note: string;
  title: string;
  subtitle: string;
}

export interface BioShowcase {
  id: string;
  slug: string;
  name: string;
  domain: string;
  liveUrl: string;
  repoUrl: string;
  downloadUrl: string;
  badge: string;
  status: string;
  accent: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stack: string[];
  featured: boolean;
  active: boolean;
  clicks: number;
}

export interface BioCategory {
  id: string;
  name: string;
}

export interface BioLink {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  category: string;
  badge: string;
  badgeColor: string;
  icon: string;
  featured: boolean;
  active: boolean;
  clicks: number;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
  audioUrl: string;
  tag: string;
}

export interface MonthlyPlaylist {
  month: number;
  name: string;
  vibe: string;
  accent: string;
  tracks: MusicTrack[];
}

export interface BioMusicConfig {
  enabled: boolean;
  autoDetectMonth: boolean;
  overrideMonth: number | null;
  monthlyPlaylists: Record<string, MonthlyPlaylist>;
}

export interface BioData {
  schemaVersion: number;
  profile: BioProfile;
  socials: BioSocial[];
  donate: BioDonate;
  showcases: BioShowcase[];
  categories: BioCategory[];
  links: BioLink[];
  music: BioMusicConfig;
  stats: {
    totalViews: number;
    lastUpdated: string;
  };
}

export type ThemeMode = 'dark' | 'light';

export interface ToastMessage {
  id: number;
  kind: 'ok' | 'info' | 'warn' | 'err';
  title: string;
  subtitle?: string;
}
