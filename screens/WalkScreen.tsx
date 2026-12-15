/**
 * Memory walk — a visit route through the memorials nearest to a starting
 * point: the visitor's position, a governorate or a memorial. The route is
 * computed on the phone and can be kept for use without a network.
 */

import React, { useMemo, useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Screen,
  SectionTitle,
  StaleBanner,
  Text,
} from '../components/ui';
import { spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { cache } from '../lib/storage';
import { formatDistance } from '../lib/format';
import { planWalk } from '../lib/walk';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useResource } from '../hooks/useResource';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';
import type { Coordinates } from '../types/api';

type Origin = { at: Coordinates; name: string | null };

const walkTo = (from: Coordinates, to: Coordinates) => {
  const point = ({ latitude, longitude }: Coordinates) => `${latitude.toFixed(5)}%2C${longitude.toFixed(5)}`;
  return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=${point(from)}%3B${point(to)}`;
};

export default function WalkScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const fromSlug = useRoute<RouteProp<RootStackParamList, 'Walk'>>().params?.fromSlug;
  const [chosen, setChosen] = useState<Origin | null>(null);
  const [locating, setLocating] = useState(false);
  const [denied, setDenied] = useState(false);
  const [saved, setSaved] = useState<'idle' | 'saving' | 'done' | 'failed'>('idle');

  const monuments = useResource('monuments', () => api.listMonuments().then((r) => r.data), {
    cacheKey: 'monuments',
  });
  const regionsRes = useResource('regions', () => api.listRegions().then((r) => r.data), {
    cacheKey: 'regions',
  });

  const start = monuments.data?.find((item) => item.slug === fromSlug);
  const origin: Origin | null =
    chosen ?? (start ? { at: start.coordinates, name: localized(start.name, locale) } : null);
  const { latitude, longitude } = origin?.at ?? {};

  const walk = useMemo(
    () =>
      monuments.data && latitude !== undefined && longitude !== undefined
        ? planWalk({ latitude, longitude }, monuments.data)
        : null,
    [monuments.data, latitude, longitude],
  );
  const regions = useMemo(() => {
    const used = new Set((monuments.data ?? []).map((item) => item.region?.code));
    return (regionsRes.data ?? []).filter((item) => used.has(item.code));
  }, [monuments.data, regionsRes.data]);

  const begin = (next: Origin | null) => {
    setChosen(next);
    setSaved('idle');
  };

  const locate = async () => {
    setLocating(true);
    setDenied(false);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) throw Error('denied');
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        // Google's extra accuracy is not needed to find a memorial, and refusing it must not stop the walk.
        mayShowUserSettingsDialog: false,
      });
      begin({ at: { latitude: coords.latitude, longitude: coords.longitude }, name: null });
    } catch {
      setDenied(true);
    } finally {
      setLocating(false);
    }
  };

  const keepOffline = async () => {
    if (!walk) return;
    setSaved('saving');
    try {
      await Promise.all(
        walk.legs.map(async ({ stop }) => {
          const { data } = await api.getMonument(stop.slug);
          await cache.write(`monument:${stop.slug}`, data);
          if (data.photo_url) await Image.prefetch(data.photo_url).catch(() => false);
        }),
      );
      setSaved('done');
    } catch {
      setSaved('failed');
    }
  };

  const duration = (minutes: number) =>
    minutes < 60
      ? translate('{m} دقيقة', locale, { m: minutes })
      : translate('{h} س {m} د', locale, { h: Math.floor(minutes / 60), m: minutes % 60 });

  return (
    <Screen
      header={
        <PageHeader title="السير في الذاكرة" eyebrow="أماكن الذاكرة" onBack={() => navigation.goBack()} />
      }
      refreshing={monuments.refreshing}
      onRefresh={monuments.reload}
    >
      <Text variant="body" style={styles.lede}>
        مسار زيارة ميداني يقترح عليك النصب التذكارية القريبة منك، واحداً بعد آخر.
      </Text>
      {monuments.fromCache ? <StaleBanner /> : null}

      {monuments.loading && !monuments.data ? (
        <LoadingState label="جارٍ تحميل النصب…" />
      ) : monuments.error && !monuments.data ? (
        <ErrorState error={monuments.error} onRetry={monuments.reload} />
      ) : !walk || !origin ? (
        <>
          <Card style={styles.card}>
            <Text variant="bodySm">
              لاقتراح النصب القريبة نحتاج إلى موقعك مرّة واحدة. تُحسب المسافات على هاتفك ولا يُرسل موقعك إلى أيّ جهة.
            </Text>
            <Button label="استعمل موقعي" icon="pin" fullWidth loading={locating} onPress={() => void locate()} />
            {denied ? (
              <Text variant="bodySm" accessibilityRole="alert">
                تعذّر الحصول على الموقع. يمكنك اختيار جهة للانطلاق منها.
              </Text>
            ) : null}
          </Card>
          <SectionTitle title="أو اختر جهة الانطلاق" />
          <View style={styles.chips}>
            {regions.map((region) => (
              <Chip
                key={region.code}
                label={localized(region.name, locale)}
                onPress={() =>
                  begin({
                    at: { latitude: region.latitude, longitude: region.longitude },
                    name: localized(region.name, locale),
                  })
                }
              />
            ))}
          </View>
        </>
      ) : walk.legs.length === 0 ? (
        <EmptyState title="لا توجد نصب تذكارية مسجّلة بعد." />
      ) : (
        <>
          <SectionTitle
            title="المسار المقترح"
            hint={`${translate('عدد المحطات: {n}', locale, { n: walk.legs.length })} · ${formatDistance(walk.km, locale)} · ${translate('نحو {time} سيراً', locale, { time: duration(walk.minutes) })}`}
          />
          <Text variant="bodySm">
            {origin.name
              ? translate('الانطلاق من: {name}', locale, { name: origin.name })
              : translate('الانطلاق من موقعك', locale)}
          </Text>
          {walk.km > 15 ? (
            <Text variant="caption">المحطات متباعدة: هذا المسار يحتاج إلى وسيلة نقل.</Text>
          ) : null}

          {walk.legs.map(({ stop, km }, index) => {
            const before = index === 0 ? origin.at : walk.legs[index - 1].stop.coordinates;
            const name = localized(stop.name, locale);
            return (
              <Card key={stop.slug} style={styles.card}>
                <Text variant="caption">
                  {`${translate('المحطة {n}', locale, { n: index + 1 })} · ${formatDistance(km, locale)}`}
                </Text>
                <Text variant="title">{name}</Text>
                <Text variant="bodySm">{localized(stop.address, locale)}</Text>
                <View style={styles.chips}>
                  <Button
                    label="صفحة النصب"
                    onPress={() => navigation.navigate('Monument', { slug: stop.slug, name })}
                    style={styles.grow}
                  />
                  <Button
                    label="الاتجاهات"
                    icon="external"
                    variant="outline"
                    onPress={() => void Linking.openURL(walkTo(before, stop.coordinates))}
                    style={styles.grow}
                  />
                </View>
              </Card>
            );
          })}

          <View style={styles.actions}>
            <Button
              label="احتفظ بهذا المسار دون شبكة"
              variant="outline"
              fullWidth
              loading={saved === 'saving'}
              onPress={() => void keepOffline()}
            />
            {saved === 'done' || saved === 'failed' ? (
              <Text variant="bodySm" accessibilityRole="alert">
                {saved === 'done'
                  ? 'صفحات المسار محفوظة على هذا الجهاز.'
                  : 'تعذّر حفظ المسار كاملاً. تحقّق من الاتصال ثم أعد المحاولة.'}
              </Text>
            ) : null}
            <Button label="مسح رمز النصب" icon="scan" variant="ghost" fullWidth onPress={() => navigation.navigate('Scan')} />
            <Button
              label="تغيير نقطة الانطلاق"
              variant="ghost"
              fullWidth
              onPress={() => {
                navigation.setParams({ fromSlug: undefined });
                begin(null);
              }}
            />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  card: { gap: spacing.sm, marginTop: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grow: { flexGrow: 1 },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
