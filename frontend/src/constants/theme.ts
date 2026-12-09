/**
 * Color palette and design tokens for the app.
 *
 * Colors are defined for light and dark mode. Chat surfaces lean on a small,
 * semantic set of tokens (surface, border, accent, user/assistant bubbles,
 * danger, success) so themes stay consistent and contrast-safe.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0F141A',
    textSecondary: '#5A616D',
    textTertiary: '#878E9B',
    background: '#FFFFFF',
    backgroundElement: '#F3F4F7',
    backgroundSelected: '#E8EAF0',
    surface: '#F5F6F8',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#F7F8FA',
    accent: '#2563EB',
    accentText: '#FFFFFF',
    accentSoft: 'rgba(37, 99, 235, 0.10)',
    border: '#E6E8EE',
    borderStrong: '#D5D9E1',
    assistantBubble: '#F5F6F8',
    userBubble: '#E8EFFF',
    userBubbleText: '#17336B',
    codeBackground: '#0E1015',
    codeText: '#E8EBF1',
    codeHeader: '#181B22',
    danger: '#CE3B41',
    dangerSoft: 'rgba(206, 59, 65, 0.09)',
    success: '#1F9D63',
    shadow: '#0B1220',
  },
  dark: {
    text: '#F2F4F8',
    textSecondary: '#A0A8B5',
    textTertiary: '#6C7482',
    background: '#0B0D11',
    backgroundElement: '#15181F',
    backgroundSelected: '#1F242D',
    surface: '#14171D',
    surfaceRaised: '#1A1E25',
    surfaceSunken: '#0E1015',
    accent: '#6EA1FF',
    accentText: '#0B0D11',
    accentSoft: 'rgba(110, 161, 255, 0.14)',
    border: '#222730',
    borderStrong: '#2E343F',
    assistantBubble: '#14171D',
    userBubble: '#1B2A45',
    userBubbleText: '#DCE6FB',
    codeBackground: '#0A0C10',
    codeText: '#E8EBF1',
    codeHeader: '#14171D',
    danger: '#FF6B70',
    dangerSoft: 'rgba(255, 107, 112, 0.12)',
    success: '#3DD68C',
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
