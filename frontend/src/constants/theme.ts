/**
 * Color palette and design tokens for the app.
 *
 * Chat surfaces lean on a small, semantic set of tokens (surface, border,
 * accent, user/assistant bubbles, danger, success) so themes stay consistent
 * and contrast-safe. The dark palette is the primary look: a warm, grayish
 * near-black with a muted coral accent.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#1F1D1A',
    textSecondary: '#605C54',
    textTertiary: '#8B867B',
    background: '#FAF9F5',
    backgroundElement: '#F0EEE8',
    backgroundSelected: '#E6E3DB',
    surface: '#F5F3EE',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#F0EEE8',
    accent: '#C96442',
    accentText: '#FFFFFF',
    accentSoft: 'rgba(201, 100, 66, 0.12)',
    border: '#E5E1D8',
    borderStrong: '#D6D1C6',
    assistantBubble: 'transparent',
    userBubble: '#E8E5DE',
    userBubbleText: '#1F1D1A',
    codeBackground: '#1F1E1C',
    codeText: '#EDEBE6',
    codeHeader: '#2A2927',
    danger: '#C43D3D',
    dangerSoft: 'rgba(196, 61, 61, 0.08)',
    success: '#2F8F5B',
    shadow: '#1F1D1A',
  },
  dark: {
    text: '#F2F0EA',
    textSecondary: '#B3AFA5',
    textTertiary: '#858177',
    background: '#262624',
    backgroundElement: '#30302E',
    backgroundSelected: '#3D3D39',
    surface: '#2B2B29',
    surfaceRaised: '#30302E',
    surfaceSunken: '#1F1F1D',
    accent: '#D97757',
    accentText: '#FFFFFF',
    accentSoft: 'rgba(217, 119, 87, 0.16)',
    border: 'rgba(255, 255, 255, 0.09)',
    borderStrong: 'rgba(255, 255, 255, 0.18)',
    assistantBubble: 'transparent',
    userBubble: '#30302E',
    userBubbleText: '#F2F0EA',
    codeBackground: '#1B1B19',
    codeText: '#E9E7E2',
    codeHeader: '#242422',
    danger: '#E5817A',
    dangerSoft: 'rgba(229, 129, 122, 0.12)',
    success: '#6FBF8B',
    shadow: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/** Width chat content is laid out at, capped for readable line length. */
export const ChatContentWidth = 720;

/** Wider column used by the landing page composer. */
export const LandingContentWidth = 820;
