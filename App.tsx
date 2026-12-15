/**
 * Athar — mobile entry point.
 *
 * The saved palette is applied before the navigation tree is imported, so every
 * screen's StyleSheet is created with the chosen theme (the app reloads when the
 * visitor changes it). Locale and reading preferences wrap the same tree.
 */

import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { LocaleProvider, useLocale } from './lib/locale';
import { A11yProvider } from './lib/a11y';
import { FONT_ASSETS } from './lib/fonts';
import { applySavedTheme, type Scheme } from './lib/theme';
import { linking } from './navigation/linking';
import { FamilyProvider } from './features/family-community/FamilyProvider';

type NavModule = typeof import('./navigation/RootNavigator');

function Shell({ nav }: { nav: NavModule }) {
  const { rtl } = useLocale();
  const { RootNavigator, appTheme, navigationRef } = nav;
  // On the web the document's dir attribute carries the layout direction; on
  // native an explicit direction on the root view flips rows without a reload.
  const direction: { direction?: 'rtl' | 'ltr' } =
    Platform.OS === 'web' ? {} : { direction: rtl ? 'rtl' : 'ltr' };

  return (
    <View style={[{ flex: 1 }, direction]}>
      <NavigationContainer
        ref={navigationRef}
        theme={appTheme}
        // In a browser the address bar belongs to the website.
        linking={Platform.OS === 'web' ? undefined : linking}
      >
        <RootNavigator />
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts(FONT_ASSETS);
  const [ready, setReady] = useState<{ scheme: Scheme; nav: NavModule } | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const scheme = await applySavedTheme();
      // Imported only after the palette is applied: style modules read it once.
      const nav = await import('./navigation/RootNavigator');
      if (alive) setReady({ scheme, nav });
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!fontsLoaded || !ready) return null;

  return (
    <SafeAreaProvider>
      <LocaleProvider>
        <A11yProvider>
          <FamilyProvider>
            <StatusBar style={ready.scheme === 'dark' ? 'light' : 'dark'} />
            <Shell nav={ready.nav} />
          </FamilyProvider>
        </A11yProvider>
      </LocaleProvider>
    </SafeAreaProvider>
  );
}
