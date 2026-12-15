/**
 * VigilGlow - the candle page's ground: a warm paper field with a soft amber
 * halo behind the flame. Layered translucent circles stand in for a radial
 * gradient, so no image and no gradient dependency is needed.
 *
 * The halo is awake only when the candle is lit: unlit, the page rests at a
 * faint third of its warmth; lighting warms it up over a slow breath.
 */

import React, { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { colors } from '../../lib/design-tokens';
import { useA11y } from '../../lib/a11y';

/** react-native-web has no native animated module; the JS driver is used there. */
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function VigilGlow({ lit = false }: { lit?: boolean }) {
  const { reduceMotion } = useA11y();
  const [warm] = useState(() => new Animated.Value(lit ? 1 : 0));

  useEffect(() => {
    if (reduceMotion) {
      warm.setValue(lit ? 1 : 0);
      return;
    }
    const anim = Animated.timing(warm, {
      toValue: lit ? 1 : 0,
      duration: 900,
      easing: Easing.out(Easing.sin),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [lit, reduceMotion, warm]);

  const outer = warm.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.55] });
  const middle = warm.interpolate({ inputRange: [0, 1], outputRange: [0.05, 0.16] });
  const inner = warm.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.26] });

  return (
    <View style={styles.wrap} pointerEvents="none" accessible={false}>
      <View style={styles.ground} />
      <Animated.View style={[styles.halo, styles.haloOuter, { opacity: outer }]} />
      <Animated.View style={[styles.halo, styles.haloMiddle, { opacity: middle }]} />
      <Animated.View style={[styles.halo, styles.haloInner, { opacity: inner }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
  ground: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.bg },
  halo: {
    position: 'absolute',
    alignSelf: 'center',
    borderRadius: 999,
  },
  // Centred on the upper third, where the candle stands.
  haloOuter: {
    width: 460,
    height: 460,
    top: 40,
    backgroundColor: colors.goldSoft,
  },
  haloMiddle: {
    width: 300,
    height: 300,
    top: 120,
    backgroundColor: colors.gold,
  },
  haloInner: {
    width: 170,
    height: 170,
    top: 200,
    backgroundColor: colors.gold,
  },
});
