/**
 * Memorial page — photograph, story, location, directions and the names it
 * honours.
 */

import React, { useState } from 'react';
import { Image, Linking, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Icon,
  KeyValue,
  LoadingState,
  PageHeader,
  Screen,
  SectionTitle,
  StaleBanner,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { formatDate, formatNumber } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';

type MonumentRoute = RouteProp<RootStackParamList, 'Monument'>;

export default function MonumentScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<MonumentRoute>();
  const { locale } = useLocale();
  const { slug } = route.params;

  const resource = useResource(`monument:${slug}`, () => api.getMonument(slug).then((r) => r.data), {
    cacheKey: `monument:${slug}`,
  });

  const [imageFailed, setImageFailed] = useState(false);
  const monument = resource.data;
  const displayName = monument ? localized(monument.name, locale) : route.params.name ?? 'نصب تذكاري';

  const openDirections = () => {
    if (!monument) return;
    const { latitude, longitude } = monument.coordinates;
    const label = encodeURIComponent(localized(monument.name, locale));
    void Linking.openURL(
      `https://www.openstreetmap.org/directions?to=${latitude}%2C${longitude}#map=17/${latitude}/${longitude}`,
    ).catch(() => {
      void Linking.openURL(`geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`);
    });
  };

  const showPhoto = Boolean(monument?.photo_url) && !imageFailed;

  return (
    <Screen
      header={
        <PageHeader
          title={displayName}
          eyebrow="نصب تذكاري"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={resource.refreshing}
      onRefresh={resource.reload}
    >
      {resource.loading && !monument ? (
        <LoadingState label="جارٍ تحميل النصب…" />
      ) : resource.error && !monument ? (
        <ErrorState error={resource.error} onRetry={resource.reload} />
      ) : monument ? (
        <>
          {resource.fromCache ? <StaleBanner /> : null}

          {showPhoto ? (
            <Image
              source={{ uri: monument.photo_url as string }}
              style={styles.hero}
              onError={() => setImageFailed(true)}
              accessibilityLabel={`${translate('صورة', locale)} ${localized(monument.name, locale)}`}
              accessibilityIgnoresInvertColors
            />
          ) : (
            <View style={[styles.hero, styles.heroFallback]}>
              <Text style={styles.heroGlyph}>✦</Text>
            </View>
          )}

          <Card style={styles.titleCard}>
            <Text variant="h2">{localized(monument.name, locale)}</Text>
            {monument.name.fr ? (
              <Text variant="bodySm" style={styles.latin}>
                {locale === 'ar' ? monument.name.fr : monument.name.ar}
              </Text>
            ) : null}
            <View style={styles.badgeRow}>
              <Badge label={translate('{n} من الشهداء', locale, { n: formatNumber(monument.martyrs.length) })} tone="flame" />
              {monument.region ? <Badge label={localized(monument.region.name, locale)} tone="neutral" /> : null}
            </View>
          </Card>

          {localized(monument.story, locale) ? (
            <>
              <SectionTitle title="حكاية النصب" />
              <Card>
                <Text variant="body" style={styles.story}>
                  {localized(monument.story, locale)}
                </Text>
              </Card>
            </>
          ) : null}

          <SectionTitle title="الموقع" />
          <Card>
            {monument.address?.ar ? (
              <KeyValue label="العنوان" value={localized(monument.address, locale)} />
            ) : null}
            <KeyValue
              label="الإحداثيات"
              value={`${monument.coordinates.latitude.toFixed(5)}, ${monument.coordinates.longitude.toFixed(5)}`}
            />
            <Button
              label="الاتجاهات على OpenStreetMap"
              variant="outline"
              fullWidth
              icon="external"
              onPress={openDirections}
              style={styles.directions}
            />
            <Button
              label="السير في الذاكرة من هنا"
              variant="ghost"
              fullWidth
              icon="walk"
              onPress={() => navigation.navigate('Walk', { fromSlug: monument.slug })}
              style={styles.directions}
            />
          </Card>

          <SectionTitle
            title="الأسماء التي يحفظها"
            hint={translate('{n} اسماً', locale, {
              n: formatNumber(monument.martyrs.length),
            })}
          />
          {monument.martyrs.length === 0 ? (
            <InfoNote>
              <Text variant="caption">لم تُربط أسماء بهذا النصب بعد.</Text>
            </InfoNote>
          ) : (
            monument.martyrs.map((martyr) => (
              <Card
                key={martyr.id}
                onPress={() =>
                  navigation.navigate('Martyr', { id: martyr.id, name: localized(martyr.name, locale) })
                }
                style={styles.martyrCard}
                accessibilityLabel={localized(martyr.name, locale)}
              >
                <View style={styles.martyrRow}>
                  <View style={styles.martyrIcon}>
                    <Icon name="flame" size={14} color={colors.flame} />
                  </View>
                  <View style={styles.martyrText}>
                    <Text variant="body" style={styles.martyrName} numberOfLines={1}>
                      {localized(martyr.name, locale)}
                    </Text>
                    <Text variant="caption">{formatDate(martyr.death_date, locale)}</Text>
                  </View>
                  <Icon name="forward" size={18} color={colors.mute} />
                </View>
              </Card>
            ))
          )}

          <Button
            label="فتح النصب على الموقع"
            variant="ghost"
            fullWidth
            onPress={() => void Linking.openURL(monument.page)}
            style={styles.webButton}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: radius.lg,
    backgroundColor: colors.soft,
    marginBottom: spacing.md,
  },
  heroFallback: { alignItems: 'center', justifyContent: 'center' },
  heroGlyph: { fontSize: 40, color: colors.flame2 },

  titleCard: { gap: spacing.xs },
  latin: { color: colors.mute, textAlign: 'right' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  story: { lineHeight: 27 },
  directions: { marginTop: spacing.md },

  martyrCard: { padding: spacing.md, marginBottom: spacing.sm },
  martyrRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  martyrIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  martyrText: { flex: 1 },
  martyrName: { color: colors.ink, fontWeight: '600' },
  webButton: { marginTop: spacing.xl },
});
