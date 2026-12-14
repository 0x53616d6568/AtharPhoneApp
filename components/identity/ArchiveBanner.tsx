/**
 * ArchiveBanner - the masthead backdrop, drawn instead of photographed.
 *
 * The horseshoe arch is the archive's own threshold mark; it stays faint so
 * the authentic flag (TunisianFlag) is the only national symbol in the header.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../lib/design-tokens';

export function ArchiveBanner() {
  return (
    <View style={styles.wrap} pointerEvents="none" accessible={false}>
      <View style={styles.paper} />
      <Svg width={280} height={280} viewBox="0 0 236 236" style={styles.arch}>
        <Path
          d="M 58 220 L 58 124 C 58 62 91 26 118 12 C 145 26 178 62 178 124 L 178 220"
          fill="none"
          stroke={colors.flame}
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.2}
        />
        <Path
          d="M 40 220 L 196 220"
          stroke={colors.flame}
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.2}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, overflow: 'hidden' },
  paper: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.bg },
  arch: { position: 'absolute', left: -78, top: -54 },
});
