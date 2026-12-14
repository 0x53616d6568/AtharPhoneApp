/**
 * MosaicMark - a small zellige tile used as an index ornament beside names.
 * Two squares, one rotated, form an eight-point star; the centre is punched
 * back to the paper colour so it reads as inlaid tile, not a glyph.
 */

import React from 'react';
import Svg, { Rect } from 'react-native-svg';
import { colors } from '../../lib/design-tokens';

export function MosaicMark({
  size = 26,
  tone = 'olive',
}: {
  size?: number;
  tone?: 'olive' | 'gold';
}) {
  const fill = tone === 'gold' ? colors.gold : colors.flame;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <Rect x={6} y={6} width={20} height={20} fill={fill} opacity={0.9} />
      <Rect
        x={6}
        y={6}
        width={20}
        height={20}
        fill={colors.gold}
        opacity={0.75}
        transform="rotate(45 16 16)"
      />
      <Rect x={13} y={13} width={6} height={6} fill={colors.panel} transform="rotate(45 16 16)" />
    </Svg>
  );
}
