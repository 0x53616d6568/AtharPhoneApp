/**
 * Map of lights — a code-drawn Tunisia graphic fed by the same public data as
 * the web map: real martyr coordinates from the GeoJSON export, memorials and
 * governorates from their endpoints.
 *
 * The map is static by design. Nearby lights are grouped into counted circles,
 * and opening a group expands its names here, under the map, so no record is
 * reachable only by zooming.
 */

import React, { useMemo, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  ErrorState,
  Icon,
  LoadingState,
  PageHeader,
  Screen,
  SectionTitle,
  StaleBanner,
  Text,
} from '../components/ui';
import { BarRow } from '../components/rows';
import { DateRange, type Period } from '../components/ui/DateRange';
import {
  TunisiaMap,
  type MartyrPoint,
  type MemorialPoint,
} from '../components/map/TunisiaMap';
import { colors, spacing } from '../lib/design-tokens';
import { api, SITE_BASE } from '../lib/api';
import { inRange } from '../lib/date-input';
import { useResource } from '../hooks/useResource';
import { formatNumber } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation } from '../navigation/types';

type RegionPoint = {
  code: string;
  name: string;
  count: number;
  latitude: number;
  longitude: number;
};

export default function MapScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const [selected, setSelected] = useState<string | null>(null);
  const [cluster, setCluster] = useState<MartyrPoint[] | null>(null);
  const [period, setPeriod] = useState<Period>({});
  const [layers, setLayers] = useState({ martyrs: true, memorials: true, labels: true });

  const stats = useResource('stats', () => api.getStats().then((r) => r.data), {
    cacheKey: 'stats',
  });
  const regionsRes = useResource('regions', () => api.listRegions().then((r) => r.data), {
    cacheKey: 'regions',
  });
  const monuments = useResource('monuments', () => api.listMonuments().then((r) => r.data), {
    cacheKey: 'monuments',
  });

  // One GeoJSON request gives every martyr's real coordinates; the register
  // pages add the names the export intentionally omits.
  const martyrs = useResource<MartyrPoint[]>(
    'martyrs-geo-dated',
    async () => {
      const geo = await api.exportMartyrsGeoJson();
      const names = new Map<string, { ar: string; fr: string }>();
      let page = 1;
      let pages = 1;
      do {
        const result = await api.searchMartyrs({ page, page_size: 100 });
        result.data.forEach((item) => names.set(item.id, item.name));
        pages = result.meta.pages;
        page += 1;
      } while (page <= pages);

      return geo.features.map((feature) => {
        const name = names.get(feature.properties.id);
        return {
          id: feature.properties.id,
          nameAr: name?.ar ?? feature.properties.id,
          nameFr: name?.fr ?? '',
          regionCode: feature.properties.region_code,
          deathDate: feature.properties.death_date,
          regionAr: feature.properties.region_ar ?? '',
          regionFr: feature.properties.region_fr ?? '',
          latitude: feature.geometry.coordinates[1],
          longitude: feature.geometry.coordinates[0],
        };
      });
    },
    { cacheKey: 'martyrs-geo-dated' },
  );

  const filtered = Boolean(period.from || period.to);
  const visible = useMemo(
    () => (martyrs.data ?? []).filter((martyr) => inRange(martyr.deathDate, period.from, period.to)),
    [martyrs.data, period],
  );

  // Official governorate coordinates come from the API, never from guesses.
  const regions = useMemo<RegionPoint[]>(() => {
    const counts = new Map<string, number>();
    if (filtered) {
      for (const { regionCode } of visible) {
        if (regionCode) counts.set(regionCode, (counts.get(regionCode) ?? 0) + 1);
      }
    } else {
      for (const region of stats.data?.by_region ?? []) counts.set(region.code, region.count);
    }
    return (regionsRes.data ?? [])
      .map((region) => ({
        code: region.code,
        name: localized(region.name, locale),
        count: counts.get(region.code) ?? 0,
        latitude: region.latitude,
        longitude: region.longitude,
      }))
      .sort((a, b) => b.count - a.count);
  }, [regionsRes.data, stats.data, filtered, visible, locale]);

  const memorials = useMemo<MemorialPoint[]>(
    () =>
      (monuments.data ?? []).map((monument) => ({
        slug: monument.slug,
        name: localized(monument.name, locale),
        latitude: monument.coordinates.latitude,
        longitude: monument.coordinates.longitude,
      })),
    [monuments.data, locale],
  );

  const max = regions[0]?.count || 1;
  const selectedRegion = selected
    ? regions.find((region) => region.code === selected) ?? null
    : null;
  const totalMartyrs = filtered ? visible.length : (stats.data?.totals.martyrs ?? 0);

  const loading = (stats.loading && !stats.data) || (regionsRes.loading && !regionsRes.data);
  const error =
    stats.error && !stats.data
      ? stats.error
      : regionsRes.error && !regionsRes.data
        ? regionsRes.error
        : null;

  return (
    <Screen
      header={<PageHeader title="الخريطة" eyebrow="أنوار الذاكرة" subtitle="الشهداء حسب الجهة" />}
      refreshing={stats.refreshing}
      onRefresh={() => {
        stats.reload();
        regionsRes.reload();
        martyrs.reload();
      }}
    >
      <Text variant="body" style={styles.lede}>
        كلّ نور هو شهيد في موضع استشهاده. اضغط دائرة مرقّمة لقراءة الأسماء في هذا الموضع.
      </Text>

      {stats.fromCache || regionsRes.fromCache || martyrs.fromCache ? <StaleBanner /> : null}

      {loading ? (
        <LoadingState label="جارٍ تحميل الخريطة…" />
      ) : error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            stats.reload();
            regionsRes.reload();
          }}
        />
      ) : (
        <>
          <DateRange
            value={period}
            onChange={(next) => {
              setPeriod(next);
              setCluster(null);
            }}
          />

          <View
            style={styles.layerRow}
            accessibilityRole="group"
            accessibilityLabel={translate('الطبقات', locale)}
          >
            <Chip
              label="الشهداء"
              active={layers.martyrs}
              count={visible.length}
              onPress={() => {
                setLayers((current) => ({ ...current, martyrs: !current.martyrs }));
                setCluster(null);
              }}
            />
            <Chip
              label="النصب التذكارية"
              active={layers.memorials}
              count={memorials.length}
              onPress={() => setLayers((current) => ({ ...current, memorials: !current.memorials }))}
            />
            <Chip
              label="أسماء الجهات"
              active={layers.labels}
              onPress={() => setLayers((current) => ({ ...current, labels: !current.labels }))}
            />
          </View>

          <TunisiaMap
            regions={regions}
            martyrs={layers.martyrs ? visible : []}
            memorials={layers.memorials ? memorials : []}
            selectedRegion={selectedRegion}
            showLabels={layers.labels}
            onOpenMartyr={(id, name) => navigation.navigate('Martyr', { id, name })}
            onOpenMemorial={(slug, name) => navigation.navigate('Monument', { slug, name })}
            onOpenCluster={setCluster}
          />

          {cluster ? (
            <Card style={styles.clusterCard}>
              <View style={styles.clusterHead}>
                <Text variant="h3" style={styles.clusterTitle}>
                  {translate('{n} من الشهداء في هذه المجموعة', locale, { n: cluster.length })}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={translate('إغلاق المجموعة', locale)}
                  onPress={() => setCluster(null)}
                  hitSlop={10}
                  style={styles.clusterClose}
                >
                  <Icon name="close" size={18} color={colors.ink2} />
                </Pressable>
              </View>
              <Text variant="bodySm" style={styles.clusterHint}>
                {translate('أسماء الشهداء في هذا الموضع، بترتيب الملفّ:', locale)}
              </Text>
              {cluster.map((martyr) => {
                const name = locale === 'ar' ? martyr.nameAr : martyr.nameFr || martyr.nameAr;
                const region = locale === 'ar' ? martyr.regionAr : martyr.regionFr || martyr.regionAr;
                return (
                  <Pressable
                    key={martyr.id}
                    accessibilityRole="button"
                    accessibilityLabel={name}
                    onPress={() => navigation.navigate('Martyr', { id: martyr.id, name })}
                    style={({ pressed }) => [styles.clusterRow, pressed && styles.clusterRowPressed]}
                  >
                    <View style={styles.clusterRowText}>
                      <Text variant="title" numberOfLines={1}>
                        {name}
                      </Text>
                      <Text variant="caption" numberOfLines={1}>
                        {region}
                      </Text>
                    </View>
                    <Icon name="forward" size={18} color={colors.mute} />
                  </Pressable>
                );
              })}
            </Card>
          ) : null}


          {selectedRegion ? (
            <Card style={styles.activeCard}>
              <Text variant="h3">{selectedRegion.name}</Text>
              <Text variant="bodySm" style={styles.activeCount}>
                {translate('{n} من الشهداء', locale, { n: formatNumber(selectedRegion.count) })}
              </Text>
              <Button
                label="عرض ملفّات الجهة"
                variant="primary"
                fullWidth
                onPress={() =>
                  navigation.navigate('Tabs', {
                    screen: 'Register',
                    params: { region: selectedRegion.code, ...period },
                  })
                }
                style={styles.activeButton}
              />
              <Button label="إلغاء التحديد" variant="ghost" fullWidth onPress={() => setSelected(null)} />
            </Card>
          ) : null}

          <SectionTitle
            title="قائمة الأسماء حسب الجهة"
            hint={translate('{n} جهة · {m} ملفّاً', locale, {
              n: regions.length,
              m: formatNumber(totalMartyrs),
            })}
          />

          {regions.map((region) => (
            <BarRow
              key={region.code}
              label={region.name}
              count={region.count}
              max={max}
              selected={selected === region.code}
              onPress={() => {
                setSelected(region.code);
                setCluster(null);
              }}
            />
          ))}

          <Button
            label="النصب التذكارية"
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('Monuments')}
            style={styles.monumentsButton}
          />
          <Button
            label="الخريطة التفصيلية على OpenStreetMap"
            variant="ghost"
            icon="external"
            fullWidth
            onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/map`)}
            style={styles.webMap}
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.lg },
  layerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  clusterCard: {
    marginTop: spacing.md,
    backgroundColor: colors.panel,
    gap: spacing.xs,
  },
  clusterHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  clusterTitle: { flex: 1 },
  clusterClose: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
  },
  clusterHint: { marginBottom: spacing.xs },
  clusterRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  clusterRowPressed: { backgroundColor: colors.soft },
  clusterRowText: { flex: 1, gap: 2 },
  activeCard: { marginTop: spacing.md, alignItems: 'center', gap: spacing.xs },
  activeCount: { color: colors.flame2, fontWeight: '700' },
  activeButton: { marginTop: spacing.md },
  monumentsButton: { marginTop: spacing.xl },
  webMap: { marginTop: spacing.sm },
});
