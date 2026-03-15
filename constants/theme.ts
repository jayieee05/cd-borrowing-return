/**
 * Design tokens: colors, spacing, radius, shadows, and fonts.
 * Light theme: warm minimal (slate + teal). Dark: deep slate + teal accent.
 * @module constants/theme
 */

import { Platform } from 'react-native';

const accentLight = '#0d9488';
const accentDark = '#2dd4bf';

/** Semantic colors per theme (light/dark). */
export const Colors = {
  light: {
    text: '#1e293b',
    textSecondary: '#64748b',
    background: '#f1f5f9',
    backgroundElevated: '#ffffff',
    card: '#ffffff',
    cardBorder: 'rgba(0,0,0,0.06)',
    tint: accentLight,
    tintMuted: 'rgba(13, 148, 136, 0.12)',
    icon: '#64748b',
    tabIconDefault: '#94a3b8',
    tabIconSelected: accentLight,
    success: '#059669',
    successMuted: 'rgba(5, 150, 105, 0.15)',
    warning: '#d97706',
    warningMuted: 'rgba(217, 119, 6, 0.15)',
    danger: '#dc2626',
    dangerMuted: 'rgba(220, 38, 38, 0.12)',
    shadow: 'rgba(15, 23, 42, 0.08)',
    shadowStrong: 'rgba(15, 23, 42, 0.12)',
  },
  dark: {
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    background: '#0f172a',
    backgroundElevated: '#1e293b',
    card: '#1e293b',
    cardBorder: 'rgba(255,255,255,0.06)',
    tint: accentDark,
    tintMuted: 'rgba(45, 212, 191, 0.15)',
    icon: '#94a3b8',
    tabIconDefault: '#64748b',
    tabIconSelected: accentDark,
    success: '#34d399',
    successMuted: 'rgba(52, 211, 153, 0.15)',
    warning: '#fbbf24',
    warningMuted: 'rgba(251, 191, 36, 0.15)',
    danger: '#f87171',
    dangerMuted: 'rgba(248, 113, 113, 0.15)',
    shadow: 'rgba(0, 0, 0, 0.3)',
    shadowStrong: 'rgba(0, 0, 0, 0.5)',
  },
};

/** Consistent spacing scale (px). */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Border radius scale (px). */
export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  full: 9999,
} as const;

/** Subtle elevation for cards (iOS shadow / Android elevation). */
export const cardShadow = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  android: { elevation: 3 },
  default: {},
});

/** Stronger elevation for raised surfaces. */
export const cardShadowStrong = Platform.select({
  ios: {
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
  },
  android: { elevation: 6 },
  default: {},
});

/** Font family names by platform (sans, serif, rounded, mono). */
export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', system-ui, sans-serif",
    mono: "ui-monospace, 'Cascadia Code', monospace",
  },
});
