/**
 * Statistics — the register in numbers: totals, governorates, days, age bands.
 */

import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  ErrorState,
  KeyValue,
  LoadingState,
  PageHeader,
  Screen,
  SectionTitle,
  StaleBanner,
  Text,
} from '../components/ui';
import { BarRow } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { formatNumber, formatShortDate, parseDate } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation } from '../navigation/types';

export default function StatsScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const resource = useResource('stats', () => api.getStats().then((r) => r.data), {
    cacheKey: 'stats',
  });

  const stats = resource.data;

  const regions = useMemo(
    () => [...(stats?.by_region ?? [])].sort((a, b) => b.count - a.count),
    [stats],
  );

  const days = useMemo(() => {
    const list = [...(stats?.by_day ?? [])].sort((a, b) => a.date.localeCompare(b.date));
    return list;
  }, [stats]);

  const peak = useMemo(() => {
    if (days.length === 0) return null;
    return days.reduce((best, item) => (item.count > best.count ? item : best), days[0]);
  }, [days]);

  const maxDay = useMemo(
    () => days.reduce((max, item) => Math.max(max, item.count), 0),
    [days],
  );

  return (
    <Screen
      header={
        <PageHeader
          title="إحصائيات"
          eyebrow="السجل بالأرقام"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={resource.refreshing}
      onRefresh={resource.reload}
    >
      <Text variant="body" style={styles.lede}>
        الأرقام كما هي اليوم. وراء كلّ رقم اسم وعائلة.
      </Text>

      {resource.fromCache ? <StaleBanner /> : null}

      {resource.loading && !stats ? (
        <LoadingState label="جارٍ تحميل الإحصائيات…" />
      ) : resource.error && !stats ? (
        <ErrorState error={resource.error} onRetry={resource.reload} />
      ) : stats ? (
        <>
          <View style={styles.totalsGrid}>
            <TotalBox value={stats.totals.martyrs} label="ملفّ شهيد" />
            <TotalBox value={stats.totals.memorials} label="نصب تذكاري" />
            <TotalBox value={stats.totals.testimonies} label="شهادة منشورة" />
            <TotalBox value={stats.totals.candles} label="شمعة أُضيئت" />
          </View>

          <SectionTitle title="التوزيع حسب الجهة" hint={translate('{n} جهة', locale, { n: regions.length })} />
          {regions.map((region) => (
            <BarRow
              key={region.code}
              label={localized(region.name, locale)}
              count={region.count}
              max={regions[0]?.count ?? 1}
              onPress={() =>
                navigation.navigate('Tabs', {
                  screen: 'Register',
                  params: { region: region.code },
                })
              }
            />
          ))}

          <SectionTitle title="التوزيع حسب التاريخ" hint="17 ديسمبر 2010 — 14 جانفي 2011" />
          <Card style={styles.chartCard}>
            {days.length === 0 ? (
              <Text variant="bodySm" style={styles.emptyChart}>
                لا توجد بيانات يومية.
              </Text>
            ) : (
              <>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chartRow}>
                    {days.map((day) => {
                      const height = maxDay > 0 ? Math.max(3, (day.count / maxDay) * 120) : 3;
                      const date = parseDate(day.date);
                      return (
                        <View key={day.date} style={styles.chartColumn}>
                          <Text style={styles.chartValue}>{day.count > 0 ? day.count : ''}</Text>
                          <View style={[styles.chartBar, { height }]} />
                          <Text style={styles.chartLabel}>
                            {date ? date.getDate() : '—'}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </ScrollView>
                {peak ? (
                  <Text variant="caption" style={styles.peakLine}>
                    {translate('اليوم الأعلى: {date} ({n})', locale, {
                      date: formatShortDate(peak.date),
                      n: formatNumber(peak.count),
                    })}
                  </Text>
                ) : null}
              </>
            )}
          </Card>

          <SectionTitle title="التوزيع حسب العمر" hint="تُخفى الفئات الصغيرة حمايةً للخصوصية" />
          <Card>
            {stats.by_age.length === 0 ? (
              <Text variant="bodySm">لا توجد بيانات عمريّة.</Text>
            ) : (
              stats.by_age.map((band) => (
                <KeyValue
                  key={band.band}
                  label={translate('{n} سنة', locale, { n: band.band })}
                  value={band.count === null ? 'محجوب' : formatNumber(band.count)}
                />
              ))
            )}
          </Card>

          <Button
            label="البيانات المفتوحة والـAPI"
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('Developers')}
            style={styles.devButton}
          />
        </>
      ) : null}
    </Screen>
  );
}

function TotalBox({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.totalBox}>
      <Text style={styles.totalValue}>{formatNumber(value)}</Text>
      <Text variant="caption" style={styles.totalLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  totalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  totalBox: {
    flexBasis: 140,
    flexGrow: 1,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  totalValue: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
  },
  totalLabel: { textAlign: 'center', marginTop: 2 },

  chartCard: { paddingVertical: spacing.lg },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, paddingHorizontal: spacing.sm },
  chartColumn: { alignItems: 'center', width: 20 },
  chartValue: { fontSize: 9, color: colors.mute, height: 12 },
  chartBar: {
    width: 12,
    borderRadius: 3,
    backgroundColor: colors.flame,
    opacity: 0.85,
  },
  chartLabel: { fontSize: 9, color: colors.mute, marginTop: 4 },
  peakLine: { marginTop: spacing.md, textAlign: 'center' },
  emptyChart: { textAlign: 'center' },
  devButton: { marginTop: spacing.xl },
});
