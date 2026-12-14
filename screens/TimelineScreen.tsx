/**
 * Timeline — the twenty-nine days, from 17 December 2010 to 14 January 2011.
 */

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  Screen,
  StaleBanner,
  Text,
} from '../components/ui';
import { DemoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { formatDate, revolutionDay } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation } from '../navigation/types';

export default function TimelineScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();

  const resource = useResource('events', () => api.listEvents().then((r) => r.data), {
    cacheKey: 'events',
  });

  const events = useMemo(
    () => [...(resource.data ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
    [resource.data],
  );

  return (
    <Screen
      header={
        <PageHeader
          title="الخط الزمني"
          eyebrow="29 يوماً"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={resource.refreshing}
      onRefresh={resource.reload}
    >
      <Text variant="body" style={styles.lede}>
        من 17 ديسمبر 2010 إلى 14 جانفي 2011: الأحداث كما وثّقتها المؤسسة، ولكلّ يوم
        شهداؤه في السجل.
      </Text>

      <DemoNote text="محتوى تجريبي: نصوص الأحداث تُراجعها مؤسسة فداء قبل النشر." />

      {resource.fromCache ? <StaleBanner /> : null}

      {resource.loading && !resource.data ? (
        <LoadingState label="جارٍ تحميل الأيام…" />
      ) : resource.error && !resource.data ? (
        <ErrorState error={resource.error} onRetry={resource.reload} />
      ) : events.length === 0 ? (
        <EmptyState
          title="لا توجد أحداث"
          message="لم تُنشر أحداث الخط الزمني بعد."
          actionLabel="إعادة المحاولة"
          onAction={resource.reload}
        />
      ) : (
        <View style={styles.list}>
          {events.map((event, index) => {
            const day = revolutionDay(event.date);
            const isFirst = index === 0;

            return (
              <Card
                key={`${event.date}-${index}`}
                onPress={() =>
                  navigation.navigate('Tabs', {
                    screen: 'Register',
                    params: { from: event.date, to: event.date },
                  })
                }
                style={styles.eventCard}
                accessibilityLabel={`${formatDate(event.date, locale)} — ${localized(event.title, locale)}`}
              >
                <View style={styles.eventRow}>
                  <View style={styles.rail}>
                    <View style={[styles.node, isFirst && styles.nodeFirst]} />
                    {index < events.length - 1 ? <View style={styles.railLine} /> : null}
                  </View>

                  <View style={styles.eventContent}>
                    <View style={styles.eventMeta}>
                      {day ? <Badge label={translate('اليوم {n}', locale, { n: day })} tone="gold" /> : null}
                      <Text variant="caption" style={styles.eventDate}>
                        {formatDate(event.date, locale)}
                      </Text>
                    </View>
                    <Text variant="body" style={styles.eventTitle}>
                      {localized(event.title, locale)}
                    </Text>
                    <Text style={styles.eventLink}>شهداء هذا اليوم في السجل ←</Text>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  list: { marginTop: spacing.xs },
  eventCard: { padding: spacing.md, marginBottom: spacing.sm },
  eventRow: { flexDirection: 'row', gap: spacing.md },
  rail: { width: 16, alignItems: 'center', paddingTop: 4 },
  node: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.line,
    borderWidth: 2,
    borderColor: colors.panel,
  },
  nodeFirst: { backgroundColor: colors.flame },
  railLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.line,
    marginTop: 2,
    borderRadius: radius.pill,
  },
  eventContent: { flex: 1, gap: spacing.xs },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eventDate: { color: colors.mute },
  eventTitle: { color: colors.ink, lineHeight: 24 },
  eventLink: { color: colors.flame, fontSize: 12, fontWeight: '700', textAlign: 'right' },
});
