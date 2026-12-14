/**
 * VigilGlow - the candle page's ground: a warm paper field with a soft amber
 * halo behind the flame. Layered translucent circles stand in for a radial
 * gradient, so no image and no gradient dependency is needed.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../lib/design-tokens';

export function VigilGlow() {
  return (
    <View style={styles.wrap} pointerEvents="none" accessible={false}>
      <View style={styles.ground} />
      <View style={[styles.halo, styles.haloOuter]} />
      <View style={[styles.halo, styles.haloMiddle]} />
      <View style={[styles.halo, styles.haloInner]} />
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
    opacity: 0.55,
  },
  haloMiddle: {
    width: 300,
    height: 300,
    top: 120,
    backgroundColor: colors.gold,
    opacity: 0.14,
  },
  haloInner: {
    width: 170,
    height: 170,
    top: 200,
    backgroundColor: colors.gold,
    opacity: 0.22,
  },
});
