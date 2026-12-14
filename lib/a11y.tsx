/**
 * Reading preferences that can be applied to the whole app: text size, line
 * spacing, always-underlined links and reduced motion.
 *
 * These settings complement the operating system's own font-size, contrast and
 * reduced-motion settings; they never replace them. Everything is stored on
 * this device only and can be reset in one action.
 */

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { storage } from './storage';

export type TextSize = 'normal' | 'large' | 'larger' | 'largest';
export type MotionSetting = 'system' | 'reduce';

export type A11ySettings = {
  textSize: TextSize;
  spacing: 'normal' | 'comfortable';
  links: 'normal' | 'always';
  motion: MotionSetting;
};

export const A11Y_DEFAULTS: A11ySettings = {
  textSize: 'normal',
  spacing: 'normal',
  links: 'normal',
  motion: 'system',
};

export const TEXT_SCALE: Record<TextSize, number> = {
  normal: 1,
  large: 1.12,
  larger: 1.25,
  largest: 1.4,
};

type A11yValue = {
  settings: A11ySettings;
  scale: number;
  reduceMotion: boolean;
  set: <K extends keyof A11ySettings>(key: K, value: A11ySettings[K]) => void;
  reset: () => void;
};

const A11yContext = createContext<A11yValue>({
  settings: A11Y_DEFAULTS,
  scale: 1,
  reduceMotion: false,
  set: () => {},
  reset: () => {},
});

const STORAGE_KEY = 'a11y-settings';

function normalize(raw: unknown): A11ySettings {
  const value = (raw ?? {}) as Partial<A11ySettings>;
  return {
    textSize: value.textSize && value.textSize in TEXT_SCALE ? value.textSize : 'normal',
    spacing: value.spacing === 'comfortable' ? 'comfortable' : 'normal',
    links: value.links === 'always' ? 'always' : 'normal',
    motion: value.motion === 'reduce' ? 'reduce' : 'system',
  };
}

export function A11yProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<A11ySettings>(A11Y_DEFAULTS);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  useEffect(() => {
    void storage.get<A11ySettings>(STORAGE_KEY).then((saved) => {
      if (saved) setSettings(normalize(saved));
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(setSystemReduceMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setSystemReduceMotion,
    );
    return () => subscription.remove();
  }, []);

  const value = useMemo<A11yValue>(
    () => ({
      settings,
      scale: TEXT_SCALE[settings.textSize],
      reduceMotion: settings.motion === 'reduce' || systemReduceMotion,
      set: (key, next) => {
        setSettings((current) => {
          const merged = normalize({ ...current, [key]: next });
          void storage.set(STORAGE_KEY, merged);
          return merged;
        });
      },
      reset: () => {
        setSettings(A11Y_DEFAULTS);
        void storage.set(STORAGE_KEY, A11Y_DEFAULTS);
      },
    }),
    [settings, systemReduceMotion],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}

export function useA11y(): A11yValue {
  return useContext(A11yContext);
}
