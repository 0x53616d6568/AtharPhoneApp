/**
 * JasmineGarland - a short horizontal strand of jasmine flowers on a gold
 * vine with green leaves, sitting in the middle of a catalogue card in the
 * space between the text (data) and the entry arrow.
 *
 * Placement contract: horizontally centred in the card's middle height,
 * just inside the arrow. The caller positions it absolutely in the gap
 * zone, so it adds no height, the martyr's name stays first on the card,
 * and the text keeps its full width on narrow screens.
 *
 * Floral construction (repeated motif, hand-laid variation):
 *   - five five-petal jasmines sit ON the vine, hero flower in the middle
 *     tapering to both ends, each turned a few degrees so no two flowers
 *     are stamped identically;
 *   - green almond leaves alternate above and below the vine between the
 *     flowers, and a small bud finishes each end of the strand;
 *   - petals are warm white with a gold-ink outline (the candle crown's
 *     language), a fine centre vein, and a gold ring centre.
 *
 * Craft rules: drawn back-to-front (vine, leaves, buds, flowers) so nothing
 * is muddied by overlap, and every petal, leaf and bud tip stays at least
 * 2 units inside the 132x30 viewBox - verified geometrically, never cropped.
 *
 * Purely decorative: hidden from assistive technology, never pressable.
 */

import React from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { colors } from '../../lib/design-tokens';

const VIEW_W = 132;
const VIEW_H = 30;

/** One petal, pointing up: oval-oblong with a soft point, as in the candle crown. */
const PETAL = 'M 0 0 C -4.6 -3.6 -4.9 -9.8 0 -13.5 C 4.9 -9.8 4.6 -3.6 0 0 Z';
const PETAL_VEIN = 'M 0 -2.5 L 0 -10';

function Flower({
  x,
  y,
  scale,
  rot,
}: {
  x: number;
  y: number;
  scale: number;
  rot: number;
}) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <G key={angle} transform={`rotate(${angle})`}>
          <Path d={PETAL} fill={colors.white} stroke={colors.goldInk} strokeWidth={1.35} />
          <Path
            d={PETAL_VEIN}
            fill="none"
            stroke={colors.goldInk}
            strokeWidth={0.8}
            opacity={0.55}
          />
        </G>
      ))}
      {/* gold ring centre */}
      <Circle cx={0} cy={0} r={3} fill={colors.gold} />
      <Circle cx={0} cy={0} r={1.3} fill={colors.goldInk} opacity={0.85} />
    </G>
  );
}

/** Almond leaf with a pale centre vein, pointing up before rotation. */
function Leaf({ x, y, rot, scale = 1 }: { x: number; y: number; rot: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <Path
        d="M 0 0 C -4.5 -4 -3.8 -10.8 0 -14 C 3.8 -10.8 4.5 -4 0 0 Z"
        fill={colors.ok}
        opacity={0.9}
      />
      <Path
        d="M 0 -1.5 L 0 -11.5"
        fill="none"
        stroke={colors.panel}
        strokeWidth={0.9}
        opacity={0.5}
      />
    </G>
  );
}

/** Closed jasmine bud finishing an end of the strand. */
function Bud({ x, y, rot, scale = 1 }: { x: number; y: number; rot: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <Path
        d="M 0 0 C -3.2 -1.8 -3.2 -6.5 0 -9 C 3.2 -6.5 3.2 -1.8 0 0 Z"
        fill={colors.white}
        stroke={colors.goldInk}
        strokeWidth={1}
      />
      <Path d="M 0 -1 L 0 -6.5" fill="none" stroke={colors.goldInk} strokeWidth={0.7} opacity={0.45} />
    </G>
  );
}

/** Flowers on the vine: hero in the middle, tapering to both ends. */
const FLOWERS = [
  { x: 20, y: 13, scale: 0.48, rot: -10 },
  { x: 44, y: 18, scale: 0.68, rot: 12 },
  { x: 66, y: 15, scale: 0.85, rot: -6 },
  { x: 88, y: 18, scale: 0.68, rot: -14 },
  { x: 112, y: 13, scale: 0.48, rot: 14 },
];

/** Leaves alternating above and below the thread between flowers. */
const LEAVES = [
  { x: 32, y: 11, rot: -40, scale: 0.75 },
  { x: 56, y: 19, rot: 140, scale: 0.75 },
  { x: 76, y: 19, rot: -140, scale: 0.75 },
  { x: 100, y: 11, rot: 40, scale: 0.75 },
];

export function JasmineGarland({ width = 58 }: { width?: number }) {
  const height = Math.round((width * VIEW_H) / VIEW_W);
  return (
    <Svg
      width={width}
      height={height}
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {/* the gold vine, passing through every flower centre */}
      <Path
        d="M 10 15 C 32 7 48 22 66 15 C 84 8 100 22 122 15"
        fill="none"
        stroke={colors.gold}
        strokeWidth={1.8}
        strokeLinecap="round"
        opacity={0.9}
      />

      {/* foliage and end buds behind the flowers */}
      {LEAVES.map((leaf) => (
        <Leaf key={`${leaf.x}-${leaf.rot}`} x={leaf.x} y={leaf.y} rot={leaf.rot} scale={leaf.scale} />
      ))}
      <Bud x={10} y={15} rot={-85} scale={0.8} />
      <Bud x={122} y={15} rot={85} scale={0.8} />

      {/* the jasmines themselves, on top */}
      {FLOWERS.map((flower) => (
        <Flower
          key={flower.x}
          x={flower.x}
          y={flower.y}
          scale={flower.scale}
          rot={flower.rot}
        />
      ))}
    </Svg>
  );
}
