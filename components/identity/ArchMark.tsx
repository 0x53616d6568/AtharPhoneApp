/**
 * ArchMark — the identity mark of Athar: a horseshoe arch with a single flame.
 * It is used wherever the product signs itself (home masthead, about block,
 * launcher icon, splash), so the same silhouette appears at every scale.
 */

import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../../lib/design-tokens';

export function ArchMark({
  size = 40,
  color = colors.flame,
  flameColor = colors.gold,
}: {
  size?: number;
  color?: string;
  flameColor?: string;
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Path
        d="M 16 56 L 16 30 C 16 18 23 10 32 6 C 41 10 48 18 48 30 L 48 56"
        fill="none"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <Path d="M 10 56 L 54 56" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
      <Path
        d="M 32 47 C 27 41 26 35 29 30 C 30.4 27 31.4 23 32 19 C 32.6 23 33.6 27 35 30 C 38 35 37 41 32 47 Z"
        fill={flameColor}
      />
    </Svg>
  );
}
