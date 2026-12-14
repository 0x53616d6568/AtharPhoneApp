/**
 * CandleArt — the vigil scene, drawn for Athar.
 *
 * Art direction (the "arch and flame" system):
 *   shape     one architectural curve (Tunisian horseshoe arch) + one organic
 *             shape (the flame), joined by the straight candle and circled by
 *             a jasmine-and-olive wreath.
 *   palette   paper ground, olive structure and life, ember warmth and brass.
 *             Red is reserved for corrections and never appears here.
 *   edge      uniform vector line; no drop shadows, no texture noise.
 *   light     a single warm source at the flame; everything else is unlit.
 *   detail    concentrated at the flame and the wreath; the arch stays plain.
 *   motion    layered flame flicker, a slow sway, a breathing halo and rising
 *             embers. Every loop stops when reduced motion is requested.
 *
 * Symbols, all factual and non-partisan:
 *   horseshoe arch   Tunisian architecture (Kairouan, Testour)
 *   jasmine wreath   the national flower, circling the remembrance
 *   olive            rootedness and peace, Tunisia's olive heritage
 *   29 ember beads   the 29 days of the revolution, 17 Dec 2010 → 14 Jan 2011
 *
 * No stock imagery and no generated people: the scene is code-drawn vector.
 */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { colors } from '../../lib/design-tokens';
import { useA11y } from '../../lib/a11y';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';

const W = 260;
const H = 320;

const OLIVE = colors.flame;
const OLIVE_SOFT = colors.flame2;
const OLIVE_DARK = colors.flameDark;
const EMBER = colors.gold;
const OCHRE = '#d9a96f';
const LIGHT = '#f3dcb4';
const BRASS_DARK = '#8a5a3b';
const CREAM = '#fbf8f1';

/** react-native-web has no native animated module; the JS driver is used there. */
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/* ------------------------------------------------------------ the wreath */

const WREATH = { cx: 130, cy: 296, rx: 92, ry: 18 };

const point = (theta: number) => {
  const rad = (theta * Math.PI) / 180;
  return {
    x: WREATH.cx + WREATH.rx * Math.cos(rad),
    y: WREATH.cy + WREATH.ry * Math.sin(rad),
  };
};

const tangent = (theta: number) => {
  const rad = (theta * Math.PI) / 180;
  return (Math.atan2(WREATH.ry * Math.cos(rad), -WREATH.rx * Math.sin(rad)) * 180) / Math.PI;
};

const BACK_ARC = `M ${WREATH.cx - WREATH.rx} ${WREATH.cy} A ${WREATH.rx} ${WREATH.ry} 0 0 1 ${WREATH.cx + WREATH.rx} ${WREATH.cy}`;
const FRONT_ARC = `M ${WREATH.cx + WREATH.rx} ${WREATH.cy} A ${WREATH.rx} ${WREATH.ry} 0 0 1 ${WREATH.cx - WREATH.rx} ${WREATH.cy}`;

/** One point on a cubic Bézier. */
const bezier = (
  t: number,
  start: { x: number; y: number },
  c1: { x: number; y: number },
  c2: { x: number; y: number },
  end: { x: number; y: number },
) => {
  const u = 1 - t;
  return {
    x: u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * end.x,
    y: u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * end.y,
  };
};

const ARCH_LEFT = {
  start: { x: 74, y: 168 },
  c1: { x: 74, y: 118 },
  c2: { x: 92, y: 82 },
  end: { x: 130, y: 50 },
};
const ARCH_RIGHT = {
  start: { x: 130, y: 50 },
  c1: { x: 168, y: 82 },
  c2: { x: 186, y: 118 },
  end: { x: 186, y: 168 },
};

/** Push a point away from the centre of the arch, so beads sit just outside the line. */
const outward = (p: { x: number; y: number }, distance = 7) => {
  const dx = p.x - 130;
  const dy = p.y - 230;
  const length = Math.hypot(dx, dy) || 1;
  return { x: p.x + (dx / length) * distance, y: p.y + (dy / length) * distance };
};

/** 29 beads hung along the arch: one per day of the revolution. */
const BEADS = Array.from({ length: 29 }, (_, index) => {
  const onLeft = index <= 14;
  const t = onLeft ? index / 14 : (index - 14) / 14;
  const base = onLeft
    ? bezier(t, ARCH_LEFT.start, ARCH_LEFT.c1, ARCH_LEFT.c2, ARCH_LEFT.end)
    : bezier(t, ARCH_RIGHT.start, ARCH_RIGHT.c1, ARCH_RIGHT.c2, ARCH_RIGHT.end);
  return { ...outward(base), last: index === 28 };
});

/** Almond leaf: one path reused at different positions, angles and tones. */
function Leaf({
  x,
  y,
  angle,
  size = 1,
  fill = OLIVE,
}: {
  x: number;
  y: number;
  angle: number;
  size?: number;
  fill?: string;
}) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <Path d="M0 0 C 5 -3.6 12 -3.6 17 0 C 12 3.6 5 3.6 0 0 Z" fill={fill} />
      <Path d="M1 0 L 15 0" stroke={CREAM} strokeWidth={0.5} opacity={0.45} />
    </G>
  );
}

/** Five-petal jasmine blossom; scale 1 is about 22px across. */
function Jasmine({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <G key={angle} transform={`rotate(${angle})`}>
          <Path
            d="M 0 0 C -5 -6 -4 -15 0 -19 C 4 -15 5 -6 0 0 Z"
            fill={CREAM}
            stroke={colors.line}
            strokeWidth={0.9}
          />
          <Path d="M 0 -2 L 0 -15" stroke={colors.line} strokeWidth={0.4} opacity={0.7} />
        </G>
      ))}
      <Circle cx={0} cy={0} r={3} fill={EMBER} />
      <Circle cx={0} cy={0} r={1.3} fill={CREAM} opacity={0.7} />
    </G>
  );
}

function Bud({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <G transform={`translate(${x} ${y}) rotate(${angle})`}>
      <Path
        d="M 0 0 C -3.5 -2 -3.5 -7 0 -9 C 3.5 -7 3.5 -2 0 0 Z"
        fill={CREAM}
        stroke={colors.line}
        strokeWidth={0.8}
      />
      <Path d="M 0 0 L 0 -7" stroke={colors.line} strokeWidth={0.4} opacity={0.7} />
    </G>
  );
}

export function CandleArt({ lit }: { lit: boolean }) {
  const { reduceMotion } = useA11y();
  const { locale } = useLocale();

  const flicker = useRef(new Animated.Value(0.5)).current;
  const sway = useRef(new Animated.Value(0.5)).current;
  const core = useRef(new Animated.Value(0.5)).current;
  const haloPulse = useRef(new Animated.Value(0.5)).current;
  const sparks = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    if (!lit || reduceMotion) {
      flicker.setValue(0.5);
      sway.setValue(0.5);
      core.setValue(0.5);
      haloPulse.setValue(0.5);
      sparks.forEach((spark) => spark.setValue(0));
      return;
    }

    const loop = (value: Animated.Value, up: number, down: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: up,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: down,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      );

    const flickerLoop = loop(flicker, 820, 1060);
    const swayLoop = loop(sway, 1650, 1980);
    const coreLoop = loop(core, 640, 910);
    const haloLoop = loop(haloPulse, 2300, 2600);
    const sparkLoops = sparks.map((spark, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 850),
          Animated.timing(spark, {
            toValue: 1,
            duration: 2500,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(spark, {
            toValue: 0,
            duration: 0,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.delay((sparks.length - 1 - index) * 850),
        ]),
      ),
    );

    flickerLoop.start();
    swayLoop.start();
    coreLoop.start();
    haloLoop.start();
    sparkLoops.forEach((sparkLoop) => sparkLoop.start());

    return () => {
      flickerLoop.stop();
      swayLoop.stop();
      coreLoop.stop();
      haloLoop.stop();
      sparkLoops.forEach((sparkLoop) => sparkLoop.stop());
    };
  }, [lit, reduceMotion, flicker, sway, core, haloPulse, sparks]);

  const flameScaleY = flicker.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.07] });  const flameScaleX = flicker.interpolate({ inputRange: [0, 1], outputRange: [1.03, 0.96] });
  const flameShift = sway.interpolate({ inputRange: [0, 1], outputRange: [-1.6, 1.6] });
  const flameTilt = sway.interpolate({ inputRange: [0, 1], outputRange: ['-2.5deg', '2.5deg'] });
  const coreScaleY = core.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.12] });
  const coreOpacity = core.interpolate({ inputRange: [0, 1], outputRange: [0.65, 1] });
  const haloOpacity = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.8] });
  const haloScale = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.07] });

  const label = translate(
    lit
      ? 'شمعة ذكرى مضاءة أمام قوس تونسي، مع غصن زيتون وياسمين'
      : 'شمعة ذكرى غير مضاءة أمام قوس تونسي، مع غصن زيتون وياسمين',
    locale,
  );

  return (
    <View style={styles.stage} accessible accessibilityRole="image" accessibilityLabel={label}>
      {/* ---------------------------------------------------------- light */}
      {lit ? (
        <>
          <Animated.View
            style={[styles.haloWide, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]}
            pointerEvents="none"
          >
            <Svg width={220} height={220} viewBox="0 0 220 220">
              <Defs>
                <RadialGradient id="athar-halo-wide" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={LIGHT} stopOpacity={0.55} />
                  <Stop offset="0.5" stopColor={OCHRE} stopOpacity={0.2} />
                  <Stop offset="1" stopColor={OCHRE} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={110} cy={110} r={110} fill="url(#athar-halo-wide)" />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[styles.halo, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]}
            pointerEvents="none"
          >
            <Svg width={150} height={150} viewBox="0 0 150 150">
              <Defs>
                <RadialGradient id="athar-halo" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={LIGHT} stopOpacity={1} />
                  <Stop offset="0.4" stopColor={OCHRE} stopOpacity={0.45} />
                  <Stop offset="1" stopColor={OCHRE} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={75} cy={75} r={75} fill="url(#athar-halo)" />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {/* ----------------------------------------------------- the drawing */}
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id="athar-wax" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#e9e0cf" />
            <Stop offset="0.3" stopColor="#fbf8f1" />
            <Stop offset="0.55" stopColor="#fffdf8" />
            <Stop offset="1" stopColor="#e2d8c6" />
          </LinearGradient>
          <LinearGradient id="athar-brass" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#d2a67a" />
            <Stop offset="0.6" stopColor="#b58a61" />
            <Stop offset="1" stopColor={BRASS_DARK} />
          </LinearGradient>
          <LinearGradient id="athar-niche" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.soft} stopOpacity={0.75} />
            <Stop offset="1" stopColor={colors.panel} stopOpacity={0.3} />
          </LinearGradient>
        </Defs>

        {/* the niche: a horseshoe arch in double line */}
        <Path
          d="M 74 302 L 74 168 C 74 118 92 82 130 50 C 168 82 186 118 186 168 L 186 302 Z"
          fill="url(#athar-niche)"
        />
        <Path
          d="M 74 302 L 74 168 C 74 118 92 82 130 50 C 168 82 186 118 186 168 L 186 302"
          fill="none"
          stroke={OLIVE}
          strokeWidth={1.4}
          strokeLinecap="round"
          opacity={0.85}
        />
        <Path
          d="M 81 302 L 81 170 C 81 124 98 90 130 62 C 162 90 179 124 179 170 L 179 302"
          fill="none"
          stroke={OLIVE_SOFT}
          strokeWidth={0.8}
          strokeLinecap="round"
          opacity={0.45}
        />
        <Path d="M 130 38 l 4 6 l -4 6 l -4 -6 Z" fill={OLIVE} opacity={0.55} />
        <Path d="M 44 302 L 216 302" stroke={colors.line} strokeWidth={1} />

        {/* 29 beads: one for each day of the revolution */}
        <G>
          {BEADS.map((bead, index) => (
            <Circle
              key={index}
              cx={bead.x}
              cy={bead.y}
              r={bead.last ? 2.4 : 1.3}
              fill={bead.last ? EMBER : OLIVE}
              opacity={bead.last ? 0.95 : 0.5 + (index % 3) * 0.08}
            />
          ))}
        </G>

        {/* ------------------------------------------ wreath, back half */}
        <Path d={BACK_ARC} fill="none" stroke={OLIVE_SOFT} strokeWidth={1.2} />
        {[215, 240, 300, 325].map((theta) => (
          <Leaf
            key={theta}
            x={point(theta).x}
            y={point(theta).y}
            angle={tangent(theta) + 38}
            size={0.8}
            fill={OLIVE_SOFT}
          />
        ))}
        <Jasmine x={point(205).x} y={point(205).y} scale={0.45} />
        <Jasmine x={point(335).x} y={point(335).y} scale={0.45} />

        {/* ------------------------------------------------ brass dish */}
        <Ellipse cx={130} cy={299} rx={48} ry={11} fill="url(#athar-brass)" />
        <Ellipse cx={130} cy={295} rx={48} ry={9} fill="#c79a6f" />
        <Ellipse cx={130} cy={295} rx={35} ry={5.4} fill={BRASS_DARK} opacity={0.28} />
        <G opacity={0.55}>
          {[103, 116.5, 130, 143.5, 157].map((x) => (
            <Path key={x} d={`M ${x} 292 l 3 3 l -3 3 l -3 -3 Z`} fill={CREAM} />
          ))}
        </G>

        {/* contact shadow, then the candle standing on the dish */}
        <Ellipse cx={130} cy={290} rx={20} ry={4.2} fill={BRASS_DARK} opacity={0.38} />
        <Path
          d="M 116 289 L 117 205 Q 118 196 130 196 Q 142 196 143 205 L 144 289 Z"
          fill="url(#athar-wax)"
          stroke={colors.line}
          strokeWidth={1}
        />
        <Ellipse cx={130} cy={196} rx={13} ry={3.6} fill={CREAM} stroke={colors.line} strokeWidth={0.8} />
        <Ellipse cx={130} cy={197} rx={8} ry={2.1} fill="#e9e0cf" />
        {lit ? <Ellipse cx={130} cy={198} rx={12} ry={3} fill={OCHRE} opacity={0.35} /> : null}
        <Path d="M 124 208 L 124 285" stroke={CREAM} strokeWidth={2} opacity={0.85} />
        <Path d="M 139 210 L 139 283" stroke={colors.line} strokeWidth={1.4} opacity={0.5} />
        <Path d="M 119 205 C 117 215 118 223 121 227 C 123 221 122 213 123 205 Z" fill={CREAM} stroke={colors.line} strokeWidth={0.7} />
        <Path d="M 141 204 C 143 212 143 218 140 222 C 138 216 139 209 137 204 Z" fill={CREAM} stroke={colors.line} strokeWidth={0.7} />
        <Path d="M 130 196 L 130 183" stroke={colors.ink2} strokeWidth={2.2} strokeLinecap="round" />
        <Path d="M 84 299 Q 130 313 176 299" fill="none" stroke={BRASS_DARK} strokeWidth={1.6} opacity={0.5} />
        {lit ? <Ellipse cx={130} cy={294} rx={26} ry={4} fill={LIGHT} opacity={0.28} /> : null}

        {lit ? null : (
          <Path
            d="M 130 177 C 124 168 136 162 130 152"
            fill="none"
            stroke={colors.mute}
            strokeWidth={1}
            strokeLinecap="round"
            strokeDasharray="2 4"
            opacity={0.6}
          />
        )}

        {/* ----------------------------------------- wreath, front half */}
        <Path d={FRONT_ARC} fill="none" stroke={OLIVE_SOFT} strokeWidth={1.2} />
        {[10, 40, 70, 110, 140, 170].map((theta) => (
          <Leaf
            key={theta}
            x={point(theta).x}
            y={point(theta).y}
            angle={tangent(theta) - 38}
            size={theta === 70 || theta === 110 ? 0.9 : 0.75}
            fill={theta % 80 === 30 ? OLIVE_SOFT : OLIVE}
          />
        ))}
        <Jasmine x={point(25).x} y={point(25).y} scale={0.7} />
        <Jasmine x={point(90).x} y={point(90).y} scale={0.95} />
        <Jasmine x={point(155).x} y={point(155).y} scale={0.7} />
        <Bud x={point(58).x} y={point(58).y} angle={20} />
        <Bud x={point(122).x} y={point(122).y} angle={-20} />

        {/* a few olives tucked into the wreath */}
        <Ellipse cx={point(48).x} cy={point(48).y - 4} rx={4} ry={3.2} fill={OLIVE_DARK} />
        <Ellipse cx={point(132).x} cy={point(132).y - 4} rx={3.6} ry={2.9} fill={OLIVE_DARK} />
        <Ellipse cx={point(310).x} cy={point(310).y + 4} rx={3.4} ry={2.8} fill={OLIVE_DARK} />
      </Svg>

      {/* ------------------------------------------------------- the fire */}
      {lit ? (
        <>
          <Animated.View
            style={[
              styles.flame,
              {
                transform: [
                  { translateX: flameShift },
                  { rotate: flameTilt },
                  { scaleY: flameScaleY },
                  { scaleX: flameScaleX },
                ],
              },
            ]}
            pointerEvents="none"
          >
            <Svg width={44} height={64} viewBox="0 0 44 64">
              <Defs>
                <LinearGradient id="athar-flame-outer" x1="0" y1="1" x2="0" y2="0">
                  <Stop offset="0" stopColor={EMBER} />
                  <Stop offset="0.55" stopColor={OCHRE} />
                  <Stop offset="1" stopColor={LIGHT} />
                </LinearGradient>
                <LinearGradient id="athar-flame-mid" x1="0" y1="1" x2="0" y2="0">
                  <Stop offset="0" stopColor="#c98d58" />
                  <Stop offset="0.6" stopColor={OCHRE} />
                  <Stop offset="1" stopColor="#f7e3c0" />
                </LinearGradient>
              </Defs>
              <Path
                d="M 22 61 C 10 51 7 40 12 30 C 15 23 18 14 22 3 C 26 14 29 23 32 30 C 37 40 34 51 22 61 Z"
                fill="url(#athar-flame-outer)"
              />
              <Path
                d="M 22 55 C 14 47 13 39 16 31 C 18 26 20 19 22 11 C 24 19 26 26 28 31 C 31 39 30 47 22 55 Z"
                fill="url(#athar-flame-mid)"
              />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[styles.core, { opacity: coreOpacity, transform: [{ scaleY: coreScaleY }] }]}
            pointerEvents="none"
          >
            <Svg width={20} height={32} viewBox="0 0 20 32">
              <Defs>
                <LinearGradient id="athar-flame-core" x1="0" y1="1" x2="0" y2="0">
                  <Stop offset="0" stopColor={LIGHT} />
                  <Stop offset="1" stopColor={CREAM} />
                </LinearGradient>
              </Defs>
              <Path
                d="M 10 30 C 4 25 3 19 5 14 C 6.5 10 8.5 6 10 1 C 11.5 6 13.5 10 15 14 C 17 19 16 25 10 30 Z"
                fill="url(#athar-flame-core)"
              />
            </Svg>
          </Animated.View>

          {sparks.map((spark, index) => (
            <Animated.View
              key={index}
              pointerEvents="none"
              style={[
                styles.spark,
                {
                  left: 122 + index * 6,
                  opacity: spark.interpolate({
                    inputRange: [0, 0.15, 0.7, 1],
                    outputRange: [0, 0.55, 0.3, 0],
                  }),
                  transform: [
                    {
                      translateY: spark.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -46 - index * 8],
                      }),
                    },
                    {
                      scale: spark.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.sparkDot} />
            </Animated.View>
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: W,
    height: H,
    alignSelf: 'center',
  },
  haloWide: {
    position: 'absolute',
    left: 20,
    top: 40,
    width: 220,
    height: 220,
  },
  halo: {
    position: 'absolute',
    left: 55,
    top: 75,
    width: 150,
    height: 150,
  },
  flame: {
    position: 'absolute',
    left: 108,
    top: 120,
    width: 44,
    height: 64,
  },
  core: {
    position: 'absolute',
    left: 120,
    top: 146,
    width: 20,
    height: 32,
  },
  spark: {
    position: 'absolute',
    top: 122,
    width: 6,
    height: 6,
  },
  sparkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: OCHRE,
  },
});
