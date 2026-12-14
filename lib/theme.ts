/**
 * Appearance: light, dark, or the device setting.
 *
 * Every screen's StyleSheet is created at import time from the shared palette,
 * so the theme is chosen before the navigation tree is loaded and the app
 * reloads when the visitor changes it. That keeps one source of truth instead
 * of a parallel set of dark styles.
 */

import { Appearance, DevSettings, Platform } from 'react-native';
import { applyPalette, darkColors, lightColors } from './design-tokens';
import { storage } from './storage';

export type ThemeMode = 'light' | 'dark' | 'system';
export type Scheme = 'light' | 'dark';

const STORAGE_KEY = 'theme-mode';

export async function loadThemeMode(): Promise<ThemeMode> {
  const saved = await storage.get<ThemeMode>(STORAGE_KEY);
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system';
}

export function resolveScheme(mode: ThemeMode): Scheme {
  if (mode === 'system') return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
  return mode;
}

/** Applies the saved preference to the palette and returns the active scheme. */
export async function applySavedTheme(): Promise<Scheme> {
  const scheme = resolveScheme(await loadThemeMode());
  applyPalette(scheme);
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.style.colorScheme = scheme;
    document.documentElement.style.backgroundColor =
      scheme === 'dark' ? darkColors.bg : lightColors.bg;
  }
  return scheme;
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await storage.set(STORAGE_KEY, mode);
  reloadApp();
}

/** Reloads the JS bundle so every screen picks up the new palette. */
export function reloadApp(): void {
  if (Platform.OS === 'web') {
    if (typeof location !== 'undefined') location.reload();
    return;
  }
  try {
    DevSettings.reload();
  } catch {
    // A production build without dev settings applies the choice next launch.
  }
}
