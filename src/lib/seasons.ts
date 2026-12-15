export interface SeasonPalette {
  month: number;
  label: string;
  shortLabel: string;
  particleType: 'snow' | 'petals' | 'sparkle' | 'leaves' | 'bokeh';
  auraA: string;
  auraB: string;
  auraC: string;
  accentHex: string;
}

export const SEASON_PALETTES: Record<number, SeasonPalette> = {
  1: {
    month: 1,
    label: 'Khởi Đầu & Xuân Sang',
    shortLabel: 'T1 · Xuân',
    particleType: 'petals',
    auraA: 'rgba(244, 63, 94, 0.24)',
    auraB: 'rgba(234, 179, 8, 0.2)',
    auraC: 'rgba(251, 146, 60, 0.16)',
    accentHex: '#f43f5e',
  },
  2: {
    month: 2,
    label: 'Mùa Yêu & Sắc Xuân',
    shortLabel: 'T2 · Đào Xuân',
    particleType: 'petals',
    auraA: 'rgba(251, 113, 133, 0.24)',
    auraB: 'rgba(230, 194, 122, 0.2)',
    auraC: 'rgba(138, 199, 255, 0.14)',
    accentHex: '#fb7185',
  },
  3: {
    month: 3,
    label: 'Nắng Nhẹ & Cảm Hứng',
    shortLabel: 'T3 · Nắng Xuân',
    particleType: 'bokeh',
    auraA: 'rgba(52, 211, 153, 0.22)',
    auraB: 'rgba(56, 189, 248, 0.2)',
    auraC: 'rgba(230, 194, 122, 0.14)',
    accentHex: '#34d399',
  },
  4: {
    month: 4,
    label: 'Mưa Rào & Phố Cũ',
    shortLabel: 'T4 · Tháng Tư',
    particleType: 'bokeh',
    auraA: 'rgba(56, 189, 248, 0.24)',
    auraB: 'rgba(99, 102, 241, 0.18)',
    auraC: 'rgba(76, 214, 163, 0.15)',
    accentHex: '#38bdf8',
  },
  5: {
    month: 5,
    label: 'Chớm Hè & Thanh Xuân',
    shortLabel: 'T5 · Chớm Hè',
    particleType: 'sparkle',
    auraA: 'rgba(34, 211, 238, 0.22)',
    auraB: 'rgba(250, 204, 21, 0.16)',
    auraC: 'rgba(52, 211, 153, 0.18)',
    accentHex: '#22d3ee',
  },
  6: {
    month: 6,
    label: 'Nắng Vàng & Biển Xanh',
    shortLabel: 'T6 · Biển Hè',
    particleType: 'sparkle',
    auraA: 'rgba(14, 165, 233, 0.26)',
    auraB: 'rgba(245, 158, 11, 0.18)',
    auraC: 'rgba(45, 212, 191, 0.18)',
    accentHex: '#0ea5e9',
  },
  7: {
    month: 7,
    label: 'Đêm Hè & Chuyến Đi Xa',
    shortLabel: 'T7 · Đêm Hè',
    particleType: 'sparkle',
    auraA: 'rgba(249, 115, 22, 0.22)',
    auraB: 'rgba(56, 189, 248, 0.22)',
    auraC: 'rgba(230, 194, 122, 0.16)',
    accentHex: '#f97316',
  },
  8: {
    month: 8,
    label: 'Giao Mùa & Chiều Hoàng Hôn',
    shortLabel: 'T8 · Giao Mùa',
    particleType: 'bokeh',
    auraA: 'rgba(245, 158, 11, 0.22)',
    auraB: 'rgba(244, 114, 182, 0.16)',
    auraC: 'rgba(56, 189, 248, 0.16)',
    accentHex: '#f59e0b',
  },
  9: {
    month: 9,
    label: 'Thu Hà Nội & Hoài Niệm',
    shortLabel: 'T9 · Thu Hà Nội',
    particleType: 'leaves',
    auraA: 'rgba(234, 179, 8, 0.22)',
    auraB: 'rgba(217, 119, 6, 0.18)',
    auraC: 'rgba(148, 163, 184, 0.16)',
    accentHex: '#eab308',
  },
  10: {
    month: 10,
    label: 'Gió Heo May & Đêm Sâu',
    shortLabel: 'T10 · Heo May',
    particleType: 'leaves',
    auraA: 'rgba(251, 146, 60, 0.22)',
    auraB: 'rgba(129, 140, 248, 0.18)',
    auraC: 'rgba(230, 194, 122, 0.14)',
    accentHex: '#fb923c',
  },
  11: {
    month: 11,
    label: 'Lập Đông & Ấm Áp',
    shortLabel: 'T11 · Đầu Đông',
    particleType: 'bokeh',
    auraA: 'rgba(129, 140, 248, 0.22)',
    auraB: 'rgba(230, 194, 122, 0.18)',
    auraC: 'rgba(138, 199, 255, 0.16)',
    accentHex: '#818cf8',
  },
  12: {
    month: 12,
    label: 'Mùa Giáng Sinh & Khép Năm',
    shortLabel: 'T12 · Giáng Sinh',
    particleType: 'snow',
    auraA: 'rgba(230, 194, 122, 0.24)',
    auraB: 'rgba(138, 199, 255, 0.22)',
    auraC: 'rgba(76, 214, 163, 0.17)',
    accentHex: '#e6c27a',
  },
};

export function getCurrentMonthVN(): number {
  try {
    const str = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ho_Chi_Minh',
      month: 'numeric',
    }).format(new Date());
    const m = Number(str);
    if (m >= 1 && m <= 12) return m;
  } catch {
    // fallback local clock
  }
  return new Date().getMonth() + 1;
}

export function getSeasonPalette(month: number): SeasonPalette {
  return SEASON_PALETTES[month] || SEASON_PALETTES[12];
}
