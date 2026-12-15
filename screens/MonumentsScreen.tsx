/**
 * Memorials — the places of memory, filterable by governorate.
 */

import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Screen,
  StaleBanner,
  Text,
} from '../components/ui';
import { MonumentRow } from '../components/rows';
import { spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { formatNumber } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation } from '../navigation/types';

export default function MonumentsScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const [region, setRegion] = useState<string | undefined>(undefined);

  const regions = useResource('regions', () => api.listRegions().then((r) => r.data), {
    cacheKey: 'regions',
  });

  const monuments = useResource('monuments', () => api.listMonuments().then((r) => r.data), {
    cacheKey: 'monuments',
  });

  const filtered = useMemo(() => {
    const all = monuments.data ?? [];
    const list = region ? all.filter((item) => item.region?.code === region) : all;
    return [...list].sort((a, b) => b.martyr_count - a.martyr_count);
  }, [monuments.data, region]);

  const availableRegions = useMemo(() => {
    const codes = new Set((monuments.data ?? []).map((m) => m.region?.code).filter(Boolean));
    return (regions.data ?? []).filter((r) => codes.has(r.code));
  }, [monuments.data, regions.data]);

  const loading = monuments.loading && !monuments.data;
  const error = monuments.error && !monuments.data;

  return (
    <Screen
      header={
        <PageHeader
          title="النصب التذكارية"
          eyebrow="أماكن الذاكرة"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={monuments.refreshing}
      onRefresh={monuments.reload}
    >
      <Text variant="body" style={styles.lede}>
        {translate(
          monuments.data
            ? 'لكلّ نصب صفحته وحكايته والأسماء التي يحفظها. {n} نصباً في السجل.'
            : 'لكلّ نصب صفحته وحكايته والأسماء التي يحفظها.',
          locale,
          { n: monuments.data ? formatNumber(monuments.data.length) : '' },
        )}
      </Text>

      {monuments.fromCache ? <StaleBanner /> : null}

      <View style={styles.actions}>
        <Button label="السير في الذاكرة" icon="walk" variant="outline" onPress={() => navigation.navigate('Walk')} style={styles.action} />
        <Button label="مسح رمز النصب" icon="scan" variant="outline" onPress={() => navigation.navigate('Scan')} style={styles.action} />
      </View>

      {availableRegions.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          <Chip label="كل الجهات" active={!region} onPress={() => setRegion(undefined)} />
          {availableRegions.map((item) => (
            <Chip
              key={item.code}
              label={localized(item.name, locale)}
              active={region === item.code}
              onPress={() => setRegion(region === item.code ? undefined : item.code)}
            />
          ))}
        </ScrollView>
      ) : null}

      {loading ? (
        <LoadingState label="جارٍ تحميل النصب…" />
      ) : error ? (
        <ErrorState error={monuments.error} onRetry={monuments.reload} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="لا يوجد نصب في هذه الجهة"
          message="جرّب جهة أخرى، أو اعرض كل النصب التذكارية."
          actionLabel={region ? 'كل الجهات' : undefined}
          onAction={region ? () => setRegion(undefined) : undefined}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((monument) => (
            <MonumentRow
              key={monument.slug}
              monument={monument}
              onPress={() =>
                navigation.navigate('Monument', { slug: monument.slug, name: localized(monument.name, locale) })
              }
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  chipScroll: { marginHorizontal: -20, marginBottom: spacing.md },  chipRow: { gap: spacing.sm, paddingHorizontal: 20, paddingVertical: spacing.xs },
  list: { marginTop: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  action: { flexGrow: 1 },
});
