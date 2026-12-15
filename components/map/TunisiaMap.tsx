/**
 * TunisiaMap — the memory map as a code-drawn graphic.
 *
 * The country outline and every point come from the web register's public
 * data: the outline from public/geo/tunisia.json, the martyr lights from the
 * GeoJSON export (real death coordinates), the memorials from their endpoint.
 *
 * The map is deliberately static: no zoom, no pan. Nearby lights are grouped
 * into counted circles, and tapping a group opens its names as a readable list
 * under the map (handled by the screen), so nothing becomes unreachable.
 */

import React, { useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors, radius, spacing } from '../../lib/design-tokens';
import {
  projectTunisia,
  TUNISIA_HEIGHT,
  TUNISIA_PATH,
  TUNISIA_WIDTH,
} from '../../lib/tunisia-outline';
import { Text } from '../ui';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';

export type RegionPoint = {
  code: string;
  name: string;
  count: number;
  latitude: number;
  longitude: number;
};

export type MartyrPoint = {
  id: string;
  nameAr: string;
  nameFr: string;
  regionCode: string | null;
  deathDate: string | null;
  regionAr: string;
  regionFr: string;
  latitude: number;
  longitude: number;
};

export type MemorialPoint = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
};

export type SelectedRegion = {
  name: string;
  latitude: number;
  longitude: number;
};

const TOUCH = 44;
const CLUSTER_PX = 38;
const CREAM = '#fbf8f1';

/** Longitude/latitude → stage pixels, using the shared Tunisia projection. */
function projectIn(longitude: number, latitude: number, width: number, height: number) {
  const p = projectTunisia(longitude, latitude);
  return { x: (p.x / TUNISIA_WIDTH) * width, y: (p.y / TUNISIA_HEIGHT) * height };
}

export type Cluster =
  | { kind: 'single'; martyr: MartyrPoint; x: number; y: number }
  | { kind: 'group'; members: MartyrPoint[]; x: number; y: number };

/** Groups martyr lights that would sit closer than CLUSTER_PX on screen. */
function clusterMartyrs(
  martyrs: MartyrPoint[],
  width: number,
  height: number,
): Cluster[] {
  const placed = martyrs.map((martyr) => {
    const p = projectTunisia(martyr.longitude, martyr.latitude);
    return { martyr, x: (p.x / TUNISIA_WIDTH) * width, y: (p.y / TUNISIA_HEIGHT) * height };
  });

  const used = new Set<number>();
  const clusters: Cluster[] = [];
  for (let i = 0; i < placed.length; i++) {
    if (used.has(i)) continue;
    used.add(i);
    const members = [placed[i]];
    for (let j = i + 1; j < placed.length; j++) {
      if (used.has(j)) continue;
      if (Math.hypot(placed[j].x - placed[i].x, placed[j].y - placed[i].y) <= CLUSTER_PX) {
        used.add(j);
        members.push(placed[j]);
      }
    }
    const x = members.reduce((sum, m) => sum + m.x, 0) / members.length;
    const y = members.reduce((sum, m) => sum + m.y, 0) / members.length;
    clusters.push(
      members.length === 1
        ? { kind: 'single', martyr: members[0].martyr, x, y }
        : { kind: 'group', members: members.map((m) => m.martyr), x, y },
    );
  }
  // Larger groups are drawn last so they stay on top of small neighbours.
  return clusters.sort((a, b) => {
    const size = (c: Cluster) => (c.kind === 'group' ? c.members.length : 1);
    return size(a) - size(b);
  });
}

const clusterSize = (members: number) => Math.min(38, 24 + Math.sqrt(members) * 3);

/**
 * Memorials keep their coordinates unless they would hide a count: those are
 * set around the edge of the circle they fall on, evenly spaced.
 */
function placeMemorials(memorials: MemorialPoint[], clusters: Cluster[], width: number, height: number) {
  const taken = new Map<Cluster, number>();
  return memorials.map((memorial) => {
    const p = projectIn(memorial.longitude, memorial.latitude, width, height);
    const hidden = clusters.find(
      (c) => c.kind === 'group' && Math.hypot(c.x - p.x, c.y - p.y) < clusterSize(c.members.length) / 2 + 6,
    );
    if (!hidden || hidden.kind !== 'group') return { memorial, ...p };
    const rank = taken.get(hidden) ?? 0;
    taken.set(hidden, rank + 1);
    const angle = -Math.PI / 4 + (rank * Math.PI) / 2;
    const distance = clusterSize(hidden.members.length) / 2 + 12;
    return {
      memorial,
      x: hidden.x + Math.cos(angle) * distance,
      y: hidden.y + Math.sin(angle) * distance,
    };
  });
}

export function TunisiaMap({
  regions,
  martyrs,
  memorials,
  selectedRegion,
  showLabels,
  onOpenMartyr,
  onOpenMemorial,
  onOpenCluster,
}: {
  regions: RegionPoint[];
  martyrs: MartyrPoint[];
  memorials: MemorialPoint[];
  selectedRegion: SelectedRegion | null;
  showLabels: boolean;
  onOpenMartyr: (id: string, name?: string) => void;
  onOpenMemorial: (slug: string, name: string) => void;
  onOpenCluster: (members: MartyrPoint[]) => void;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const { locale } = useLocale();
  const width = Math.min(Math.max(windowWidth - 40, 240), 420);
  const height = width * (TUNISIA_HEIGHT / TUNISIA_WIDTH);

  const project = (longitude: number, latitude: number) =>
    projectIn(longitude, latitude, width, height);

  const clusters = useMemo(
    () => clusterMartyrs(martyrs, width, height),
    [martyrs, width, height],
  );
  const places = useMemo(
    () => placeMemorials(memorials, clusters, width, height),
    [memorials, clusters, width, height],
  );
  const ring = selectedRegion
    ? project(selectedRegion.longitude, selectedRegion.latitude)
    : null;

  // Cartographic labels: placed greedily, most-recorded governorate first,
  // avoiding the lights, the memorials and each other.
  const labels = useMemo(() => {
    if (!showLabels) return [];
    const labelHeight = 12;
    const boxes: { x: number; y: number; w: number; h: number }[] = [];
    for (const cluster of clusters) boxes.push({ x: cluster.x - 13, y: cluster.y - 13, w: 26, h: 26 });
    for (const p of places) boxes.push({ x: p.x - 8, y: p.y - 8, w: 16, h: 16 });
    if (ring) boxes.push({ x: ring.x - 15, y: ring.y - 15, w: 30, h: 30 });

    const overlaps = (
      a: { x: number; y: number; w: number; h: number },
      b: { x: number; y: number; w: number; h: number },
    ) => a.x < b.x + b.w + 5 && a.x + a.w + 5 > b.x && a.y < b.y + b.h + 5 && a.y + a.h + 5 > b.y;

    const placed: {
      name: string;
      x: number;
      y: number;
      w: number;
      anchorX: number;
      anchorY: number;
      major: boolean;
    }[] = [];
    for (const region of [...regions].sort((a, b) => b.count - a.count)) {
      const p = projectIn(region.longitude, region.latitude, width, height);
      // Two tiers: the best-recorded governorates are larger and heavier, the
      // rest smaller and quieter. That hierarchy is what keeps 24 names calm.
      const major = region.count >= 10;
      const fontSize = major ? 10 : 9;
      const w = Math.min(84, Math.max(22, region.name.length * fontSize * 0.54 + 3));
      const side = p.x < width / 2 ? -1 : 1;
      const candidates: { x: number; y: number }[] = [];
      for (const distance of [11, 21, 33, 45, 57]) {
        for (const dy of [0, -12, 12, -24, 24, -36, 36]) {
          candidates.push({ x: p.x + side * distance, y: p.y + dy });
          candidates.push({ x: p.x - side * distance, y: p.y + dy });
        }
      }
      for (const distance of [13, 25, 37, 49]) {
        for (const dx of [0, -16, 16, -28, 28]) {
          candidates.push({ x: p.x + dx, y: p.y - distance });
          candidates.push({ x: p.x + dx, y: p.y + distance });
        }
      }
      for (const candidate of candidates) {
        const box = { x: candidate.x - w / 2, y: candidate.y - labelHeight / 2, w, h: labelHeight };
        if (box.x < 1 || box.y < 1 || box.x + w > width - 1 || box.y + labelHeight > height - 1) continue;
        if (boxes.some((other) => overlaps(other, box))) continue;
        boxes.push(box);
        placed.push({
          name: region.name,
          x: candidate.x,
          y: candidate.y,
          w,
          anchorX: p.x,
          anchorY: p.y,
          major,
        });
        break;
      }
    }
    return placed;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regions, places, clusters, width, height, showLabels, ring?.x, ring?.y]);

  const nameOf = (martyr: MartyrPoint) =>
    locale === 'ar' ? martyr.nameAr : martyr.nameFr || martyr.nameAr;

  const drawCluster = (cluster: Cluster) => {
    if (cluster.kind === 'group') {
      const size = clusterSize(cluster.members.length);
      return (
        <View
          key={`group-${cluster.members[0].id}-${cluster.members.length}`}
          style={[styles.anchor, { left: cluster.x, top: cluster.y }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translate('{n} من الشهداء هنا', locale, {
              n: cluster.members.length,
            })}
            accessibilityHint={translate('اضغط لقراءة الأسماء', locale)}
            onPress={() => onOpenCluster(cluster.members)}
            style={({ pressed }) => [
              styles.touch,
              // No larger than the circle, so a memorial at its edge keeps its own tap.
              { left: -size / 2, top: -size / 2, width: size, height: size },
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.clusterHalo,
                { width: size + 12, height: size + 12, borderRadius: (size + 12) / 2 },
              ]}
            />
            <View
              style={[
                styles.clusterShadow,
                { width: size, height: size, borderRadius: size / 2 },
              ]}
            />
            <View
              style={[
                styles.cluster,
                { width: size, height: size, borderRadius: size / 2 },
              ]}
            >
              <Text style={styles.clusterLabel}>{cluster.members.length}</Text>
            </View>
          </Pressable>
        </View>
      );
    }

    const name = nameOf(cluster.martyr);
    return (
      <View
        key={`martyr-${cluster.martyr.id}`}
        style={[styles.anchor, { left: cluster.x, top: cluster.y }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={name}
          onPress={() => onOpenMartyr(cluster.martyr.id, name)}
          style={({ pressed }) => [styles.touch, pressed && styles.pressed]}
        >
          <View style={styles.lightHalo} />
          <View style={styles.light} />
        </Pressable>
      </View>
    );
  };
  const singles = clusters.filter((cluster) => cluster.kind === 'single');
  const groups = clusters.filter((cluster) => cluster.kind === 'group');

  return (
    <View style={styles.wrap}>
      <View style={[styles.stage, { width, height }]}>
        <Svg
          width={width}
          height={height}
          viewBox={`0 0 ${TUNISIA_WIDTH} ${TUNISIA_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          <Defs>
            <LinearGradient id="athar-land" x1="0" y1="0" x2="0.55" y2="1">
              <Stop offset="0" stopColor={colors.panel} />
              <Stop offset="0.55" stopColor={colors.soft} />
              <Stop offset="1" stopColor={colors.lineSoft} />
            </LinearGradient>
          </Defs>
          {/* cut-paper relief: a soft side/shadow, a rim light, then the face */}
          <Path d={TUNISIA_PATH} fill={colors.line} opacity={0.5} transform="translate(1.6 2.2)" />
          <Path
            d={TUNISIA_PATH}
            fill="url(#athar-land)"
            stroke={colors.flame}
            strokeWidth={0.55}
            strokeLinejoin="round"
          />
        </Svg>

        {/* the governorate chosen in the list, marked at its official position */}
        {ring ? (
          <View
            pointerEvents="none"
            style={[styles.anchor, { left: ring.x, top: ring.y }]}
          >
            <View style={styles.regionRing} />
          </View>
        ) : null}

        {singles.map(drawCluster)}

        {/* memorials, moved only when they would cover a count. Drawn first:
            where the two touch areas meet, the tap goes to the count. */}
        {places.map(({ memorial, x, y }) => {
          return (
            <View
              key={`memorial-${memorial.slug}`}
              style={[styles.anchor, { left: x, top: y }]}
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={memorial.name}
                onPress={() => onOpenMemorial(memorial.slug, memorial.name)}
                style={({ pressed }) => [styles.touch, pressed && styles.pressed]}
              >
                <View style={styles.memorialHalo} />
                <View style={styles.memorialShadow} />
                <View style={styles.memorialDiamond} />
              </Pressable>
            </View>
          );
        })}

        {groups.map(drawCluster)}

        {/* cartographic labels, drawn last and never blocking a tap */}
        {showLabels && labels.length > 0 ? (
          <>
            <Svg
              style={StyleSheet.absoluteFill}
              viewBox={`0 0 ${TUNISIA_WIDTH} ${TUNISIA_HEIGHT}`}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no"
            >
              {labels.map((label) =>
                Math.hypot(label.x - label.anchorX, label.y - label.anchorY) < 15 ? null : (
                  <Line
                    key={`leader-${label.name}`}
                    x1={(label.anchorX / width) * TUNISIA_WIDTH}
                    y1={(label.anchorY / height) * TUNISIA_HEIGHT}
                    x2={(label.x / width) * TUNISIA_WIDTH}
                    y2={(label.y / height) * TUNISIA_HEIGHT}
                    stroke={colors.mute}
                    strokeWidth={0.25}
                    opacity={0.45}
                  />
                ),
              )}
            </Svg>
            <View
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              {labels.map((label) => (
                <Text
                  key={label.name}
                  numberOfLines={1}
                  style={[
                    styles.mapLabel,
                    label.major && styles.mapLabelMajor,
                    selectedRegion?.name === label.name && styles.mapLabelSelected,
                    { left: label.x - label.w / 2, top: label.y - 6, width: label.w },
                  ]}
                >
                  {label.name}
                </Text>
              ))}
            </View>
          </>
        ) : null}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendRow}>
          <View style={styles.legendLight} />
          <View style={styles.legendCluster} />
          <View style={[styles.legendDiamond, { marginHorizontal: spacing.sm }]} />
          <Text variant="caption" style={styles.legendText}>
            نقطة = شهيد · دائرة = مجموعة · ماسة = نصب تذكاري
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  stage: {
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    backgroundColor: colors.panel,
  },
  anchor: { position: 'absolute', width: 0, height: 0 },
  touch: {
    position: 'absolute',
    left: -TOUCH / 2,
    top: -TOUCH / 2,
    width: TOUCH,
    height: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },

  regionRing: {
    position: 'absolute',
    left: -17,
    top: -17,
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.flame,
    opacity: 0.85,
  },

  lightHalo: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.lineSoft,
  },
  light: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: colors.flame,
    borderWidth: 1.5,
    borderColor: CREAM,
  },

  clusterHalo: { position: 'absolute', backgroundColor: colors.lineSoft, opacity: 0.8 },
  clusterShadow: {
    position: 'absolute',
    top: 1.6,
    left: 1.6,
    backgroundColor: '#000',
    opacity: 0.18,
  },
  cluster: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.flame,
    borderWidth: 2,
    borderColor: colors.panel,
  },
  clusterLabel: { color: colors.panel, fontSize: 13, fontWeight: '700', lineHeight: 16 },

  memorialHalo: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.goldSoft,
    opacity: 0.55,
  },
  memorialShadow: {
    position: 'absolute',
    width: 11,
    height: 11,
    backgroundColor: '#000',
    opacity: 0.18,
    transform: [{ rotate: '45deg' }, { translateX: 1.4 }, { translateY: 1.4 }],
  },
  memorialDiamond: {
    width: 11,
    height: 11,
    backgroundColor: colors.gold,
    borderWidth: 1.5,
    borderColor: CREAM,
    transform: [{ rotate: '45deg' }],
  },

  legend: { marginTop: spacing.sm, alignSelf: 'stretch', maxWidth: 320, gap: 2 },  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLight: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.flame },
  legendCluster: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.flame,
    borderWidth: 1.5,
    borderColor: CREAM,
  },
  legendDiamond: {
    width: 9,
    height: 9,
    backgroundColor: colors.gold,
    transform: [{ rotate: '45deg' }],
  },
  legendText: { flex: 1 },
  legendHint: { marginTop: 2 },
  mapLabel: {
    position: 'absolute',
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '500',
    color: colors.mute,
    textAlign: 'center',
    textShadowColor: colors.panel,
    textShadowRadius: 2,
    textShadowOffset: { width: 0, height: 0 },
  },
  mapLabelMajor: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.ink2,
  },
  mapLabelSelected: { color: colors.flame2, fontWeight: '700' },
});
