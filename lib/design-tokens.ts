/**
 * Athar — Design tokens
 * "The Living Memory Archive": paper and charcoal first, olive carries action,
 * red and ember are indexing accents, never surfaces.
 *
 * Mirrors the web design system. Token names are kept from earlier versions so
 * every screen follows the same source of truth:
 *   night* = page grounds, panel* = surfaces, ink* = text,
 *   flame* = primary action (olive), gold* = archival accent (ember),
 *   err/danger = correction or demonstration notices.
 */

import type { TextStyle } from 'react-native';

export const lightColors = {
  // Brand red — exact #C8102E (RGB 200-16-46) in every palette and role.
  // Measured: on paper 5.55:1 (AA for text), white on it 5.88:1. The flag
  // graphic itself keeps the official #E70013, unmodified (TunisianFlag).
  flame: '#c8102e',
  flame2: '#c8102e',
  flameDark: '#c8102e',
  onFlame: '#ffffff',
  gold: '#b58a61',
  goldInk: '#6f4c2e',
  goldSoft: '#efe2d2',

  // Neutral
  night: '#f2eee4',
  night2: '#e9e3d5',
  ink: '#252822',
  ink2: '#3d4239',
  mute: '#5c6357',
  panel: '#fbf8f1',
  bg: '#f2eee4',
  line: '#d9d2c6',
  lineSoft: '#e6e0d4',
  soft: '#f0ebdf',

  // Semantic
  ok: '#3f6b4f',
  warn: '#8a5a3b',
  err: '#a2473e',
  bgOk: '#eaf0e6',
  bgWarn: '#f4ead9',
  bgErr: '#f4e4e1',

  // Overlay
  scrim: 'rgba(37, 40, 34, 0.55)',
  white: '#ffffff',
} as const;

export type Palette = { [K in keyof typeof lightColors]: string };

/**
 * Dark palette: warm charcoal grounds (never blue-black). The brand red
 * stays exact #C8102E: white text on it is 5.88:1 (AA), and the red on
 * the dark ground measures 3.12:1 (2.85:1 on panel) for icons/borders.
 * Success stays green; corrections stay a separate brick red.
 */
export const darkColors: Palette = {
  flame: '#c8102e',
  flame2: '#c8102e',
  flameDark: '#c8102e',
  onFlame: '#ffffff',
  gold: '#c9a077',
  goldInk: '#dcb98c',
  goldSoft: '#3a2f23',

  night: '#171410',
  night2: '#1e1a16',
  ink: '#f0ebe2',
  ink2: '#d8d2c4',
  mute: '#a8a294',
  panel: '#211d19',
  bg: '#171410',
  line: '#3d3831',
  lineSoft: '#2f2b25',
  soft: '#2b2721',

  ok: '#9cc3a7',
  warn: '#d8a878',
  err: '#d98d84',
  bgOk: '#1f2b22',
  bgWarn: '#33281c',
  bgErr: '#34211f',

  scrim: 'rgba(0, 0, 0, 0.6)',
  white: '#ffffff',
};

/** The live palette. `applyPalette` rewrites it in place before UI modules load. */
export const colors: Palette = { ...lightColors };

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

/** Soft archival corners: calm and modern without floating pills everywhere. */
export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 13,
  md: 14,
  base: 17,
  lg: 18,
  xl: 21,
  h3: 22,
  h2: 26,
  h1: 31,
  display: 38,
} as const;

export type TextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'title'
  | 'body'
  | 'bodySm'
  | 'label'
  | 'caption'
  | 'mono';

/**
 * Arabic-first typography. Line heights are generous enough for Arabic
 * diacritics and long family names; `textAlign: 'right'` is the RTL default and
 * can be overridden per use. No negative letter-spacing: it breaks Arabic joins.
 */
export const typography: Record<TextVariant, TextStyle> = {
  display: {
    fontSize: fontSize.display,
    lineHeight: 54,
    fontWeight: '700',
    letterSpacing: 0,
    color: colors.ink,
    textAlign: 'right',
  },
  h1: {
    fontSize: fontSize.h1,
    lineHeight: 46,
    fontWeight: '700',
    letterSpacing: 0,
    color: colors.ink,
    textAlign: 'right',
  },
  h2: {
    fontSize: fontSize.h2,
    lineHeight: 40,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
  h3: {
    fontSize: fontSize.h3,
    lineHeight: 34,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'right',
  },
  title: {
    fontSize: fontSize.lg,
    lineHeight: 30,
    fontWeight: '600',
    color: colors.ink,
    textAlign: 'right',
  },
  body: {
    fontSize: fontSize.base,
    lineHeight: 30,
    color: colors.ink2,
    textAlign: 'right',
  },
  bodySm: {
    fontSize: fontSize.md,
    lineHeight: 23,
    color: colors.mute,
    textAlign: 'right',
  },
  label: {
    fontSize: fontSize.sm,
    lineHeight: 20,
    fontWeight: '600',
    color: colors.mute,
    letterSpacing: 0,
    textAlign: 'right',
  },
  caption: {
    fontSize: fontSize.xs,
    lineHeight: 19,
    color: colors.mute,
    textAlign: 'right',
  },
  mono: {
    fontSize: fontSize.sm,
    lineHeight: 21,
    color: colors.ink2,
    fontFamily: 'monospace',
    textAlign: 'left',
  },
};

/**
 * Flat surfaces stay flat, with one exception: red-filled components
 * (primary buttons, red medallions) carry a soft warm shadow. The diffuse
 * edge takes the strain off the eye against pale grounds — like a deep-red
 * pill button resting on paper. Tint is a darkened brand red, never grey.
 */
export const shadows = {
  red: {
    shadowColor: '#8f0a1e',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const layout = {
  /** Horizontal page padding used by every screen. */
  gutter: 20,
  /** Maximum readable content width (tablets). */
  maxWidth: 720,
  tabBarHeight: 62,
} as const;

export const theme = {
  colors,
  spacing,
  radius,
  fontSize,
  typography,
  shadows,
  layout,
};

export type Theme = typeof theme;

/**
 * Switches the live palette in place. It must run before the UI modules are
 * imported, so their StyleSheets capture the chosen values; the app reloads
 * when the preference changes. Typography colours are refreshed here too.
 */
export function applyPalette(scheme: 'light' | 'dark'): void {
  Object.assign(colors, scheme === 'dark' ? darkColors : lightColors);
  const textColors: Record<TextVariant, string> = {
    display: colors.ink,
    h1: colors.ink,
    h2: colors.ink,
    h3: colors.ink,
    title: colors.ink,
    body: colors.ink2,
    bodySm: colors.mute,
    label: colors.mute,
    caption: colors.mute,
    mono: colors.ink2,
  };
  (Object.keys(typography) as TextVariant[]).forEach((variant) => {
    typography[variant] = { ...typography[variant], color: textColors[variant] };
  });
}
