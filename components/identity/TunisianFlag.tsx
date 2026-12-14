/**
 * TunisianFlag - the national flag, drawn faithfully at the official 2:3 ratio.
 *
 * The field is red, the disc white, the crescent and the five-pointed star red,
 * with the crescent opening to the fly and the star between its horns. Nothing
 * is recoloured or stylised to fit the archive palette: it is the flag as it is.
 */

import React from 'react';
import Svg, { Circle, Polygon, Rect } from 'react-native-svg';

const RED = '#e70013';
const WHITE = '#ffffff';

/** Five-point star as an SVG polygon, computed rather than hand-typed. */
function star(cx: number, cy: number, outer: number, inner: number): string {
  const points: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    points.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return points.join(' ');
}

export function TunisianFlag({ width = 64 }: { width?: number }) {
  const height = Math.round((width * 2) / 3);
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 300 200"
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      {/* red field */}
      <Rect x={0} y={0} width={300} height={200} fill={RED} />
      {/* white disc */}
      <Circle cx={150} cy={100} r={62} fill={WHITE} />
      {/* crescent: a red disc cut by an offset white one */}
      <Circle cx={150} cy={100} r={48} fill={RED} />
      <Circle cx={163} cy={100} r={41} fill={WHITE} />
      {/* the star between the horns */}
      <Polygon points={star(166, 100, 20, 8)} fill={RED} />
    </Svg>
  );
}
