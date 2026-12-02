export type ThemeMode = 'dark' | 'light';

export interface WorkbenchTheme {
  mode: ThemeMode;
  colors: {
    bg: string;
    surface: string;
    elevated: string;
    surfaceHover: string;
    border: string;
    borderStrong: string;
    gridDot: string;

    text: string;
    textSecondary: string;
    textMuted: string;

    accent: string;
    accentHover: string;
    accentSoft: string;
    accentText: string;

    amber: string;
    amberSoft: string;
    emerald: string;
    emeraldSoft: string;
    coral: string;
    coralSoft: string;
    violet: string;
    violetSoft: string;

    codeBg: string;
    codeHeader: string;
    shadowSm: string;
    shadowMd: string;
    shadowLg: string;
  };
  fonts: {
    display: string;
    sans: string;
    mono: string;
  };
  radii: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  breakpoints: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

const shared = {
  fonts: {
    display: '"Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    sans: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
  },
  radii: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
    full: '9999px',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
};

export const darkTheme: WorkbenchTheme = {
  mode: 'dark',
  colors: {
    bg: '#0B0F14',
    surface: '#11161D',
    elevated: '#171E28',
    surfaceHover: '#1D2633',
    border: '#232D3B',
    borderStrong: '#334155',
    gridDot: 'rgba(139, 152, 169, 0.14)',

    text: '#E6EDF3',
    textSecondary: '#94A3B8',
    textMuted: '#64748B',

    accent: '#22D3EE',
    accentHover: '#06B6D4',
    accentSoft: 'rgba(34, 211, 238, 0.12)',
    accentText: '#071318',

    amber: '#F59E0B',
    amberSoft: 'rgba(245, 158, 11, 0.14)',
    emerald: '#10B981',
    emeraldSoft: 'rgba(16, 185, 129, 0.14)',
    coral: '#F43F5E',
    coralSoft: 'rgba(244, 63, 94, 0.14)',
    violet: '#A78BFA',
    violetSoft: 'rgba(167, 139, 250, 0.14)',

    codeBg: '#0D1218',
    codeHeader: '#141B24',
    shadowSm: '0 1px 2px rgba(0, 0, 0, 0.45)',
    shadowMd: '0 8px 24px rgba(0, 0, 0, 0.45)',
    shadowLg: '0 20px 48px rgba(0, 0, 0, 0.6)',
  },
  ...shared,
};

export const lightTheme: WorkbenchTheme = {
  mode: 'light',
  colors: {
    bg: '#FAF9F6',
    surface: '#FFFFFF',
    elevated: '#F3F1EC',
    surfaceHover: '#EAE6DE',
    border: '#E2DFD7',
    borderStrong: '#C8C3B8',
    gridDot: 'rgba(20, 25, 32, 0.09)',

    text: '#141920',
    textSecondary: '#4B5563',
    textMuted: '#6B7280',

    accent: '#0E7490',
    accentHover: '#155E75',
    accentSoft: 'rgba(14, 116, 144, 0.1)',
    accentText: '#FFFFFF',

    amber: '#D97706',
    amberSoft: 'rgba(217, 119, 6, 0.12)',
    emerald: '#059669',
    emeraldSoft: 'rgba(5, 150, 105, 0.12)',
    coral: '#E11D48',
    coralSoft: 'rgba(225, 29, 72, 0.1)',
    violet: '#6D28D9',
    violetSoft: 'rgba(109, 40, 217, 0.1)',

    codeBg: '#11161D',
    codeHeader: '#171E28',
    shadowSm: '0 1px 2px rgba(20, 25, 32, 0.06)',
    shadowMd: '0 8px 24px rgba(20, 25, 32, 0.08)',
    shadowLg: '0 20px 44px rgba(20, 25, 32, 0.12)',
  },
  ...shared,
};
