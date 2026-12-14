/**
 * Home — the archive's front page: identity and mission, one obvious search,
 * the register in numbers, the four ways in, the poem, and the first days of
 * the revolution.
 */

import React, { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Card, ErrorState, Field, Icon, LoadingState, StaleBanner, Text } from '../components/ui';
import { ArchMark } from '../components/identity/ArchMark';
import { colors, layout, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { appT } from '../lib/strings';
import { FONTS } from '../lib/fonts';
import { formatDate, formatNumber, revolutionDay } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import flagWallImage from '../assets/demo/flag-wall.jpg';
import flagCrowdImage from '../assets/demo/flag-crowd.jpg';
import { useAppNavigation } from '../navigation/types';
import type { TabParamList } from '../navigation/types';

const ENTRIES: Array<{
  tab?: keyof TabParamList;
  screen?: 'Testify';
  title: string;
  body: string;
  icon: string;
}> = [
  {
    tab: 'Register',
    title: 'ابحث في السجل',
    body: 'بالاسم، بالجهة، بالتاريخ أو بمكان الاستشهاد.',
    icon: 'search',
  },
  {
    tab: 'Map',
    title: 'الخريطة',
    body: 'الشهداء حسب الجهات، ونظرة على النصب التذكارية.',
    icon: 'map',
  },
  {
    tab: 'Candle',
    title: 'أشعل شمعة ذكرى',
    body: 'لحظة وفاء لصاحب اسم في هذا السجل.',
    icon: 'candle',
  },
  {
    screen: 'Testify',
    title: 'شارك شهادة',
    body: 'للعائلات: نصّ أو صورة، بموافقة صريحة ومراجعة قبل النشر.',
    icon: 'testimony',
  },
];

export default function HomeScreen() {
  const navigation = useAppNavigation();
  const insets = useSafeAreaInsets();
  const { locale } = useLocale();
  const app = appT(locale);
  const [query, setQuery] = useState('');

  const stats = useResource('stats', () => api.getStats().then((r) => r.data), {
    cacheKey: 'stats',
  });
  const events = useResource('events', () => api.listEvents().then((r) => r.data), {
    cacheKey: 'events',
  });
  const monuments = useResource('monuments', () => api.listMonuments().then((r) => r.data), {
    cacheKey: 'monuments',
  });

  // The archive's own memorial photographs, one per image, honestly labelled.
  const memoryImages = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ slug: string; name: string; photo: string }> = [];
    for (const monument of monuments.data ?? []) {
      if (!monument.photo_url || seen.has(monument.photo_url)) continue;
      seen.add(monument.photo_url);
      list.push({
        slug: monument.slug,
        name: localized(monument.name, locale),
        photo: monument.photo_url,
      });
    }
    return list;
  }, [monuments.data, locale]);

  const onRefresh = useCallback(() => {
    stats.reload();
    events.reload();
  }, [stats, events]);

  const refreshing = stats.refreshing || events.refreshing;

  const goTab = (tab: keyof TabParamList) => {
    navigation.navigate('Tabs', { screen: tab });
  };

  const search = () => {
    const q = query.trim();
    navigation.navigate('Tabs', {
      screen: 'Register',
      params: q ? { q } : undefined,
    });
  };

  const openEntry = (entry: (typeof ENTRIES)[number]) => {
    if (entry.tab) goTab(entry.tab);
    else if (entry.screen) navigation.navigate(entry.screen);
  };

  const totals = stats.data?.totals;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.flame}
          colors={[colors.flame]}
          progressBackgroundColor={colors.panel}
        />
      }
    >
      {/* ------------------------------------------------------- masthead */}
      <View style={[styles.masthead, { paddingTop: insets.top + spacing.xl }]}>
        <Image
          source={flagWallImage}
          style={styles.mastheadImage}
          resizeMode="cover"
          pointerEvents="none"
          accessible={false}
          accessibilityIgnoresInvertColors
        />
        <View style={styles.brandRow}>
          <ArchMark size={44} />
          <Text style={[styles.wordmark, locale !== 'ar' && styles.wordmarkLatin]}>
            {locale === 'ar' ? app('name') : 'ATHAR'}
          </Text>
        </View>
        <Text style={styles.heroTitle} accessibilityRole="header">{app('tagline')}</Text>
        <Text style={styles.heroBody}>
          ذاكرة رقمية وطنية لشهداء الثورة: ملفّات موثّقة، شهادات العائلات، خريطة ونصب
          تذكارية.
        </Text>
        <View style={styles.demoNote}>
          <Text style={styles.demoText}>بيانات وهميّة لأغراض العرض</Text>
        </View>

        <View style={styles.datesRow}>
          <Text variant="caption" style={styles.datesText}>
            29 يوماً · 17 ديسمبر 2010 — 14 جانفي 2011
          </Text>
        </View>

        {/* one obvious action, before anything else */}
        <View style={styles.searchBlock}>
          <Field
            value={query}
            onChangeText={setQuery}
            placeholder="اسم الشهيد، الجهة، المكان…"
            returnKeyType="search"
            autoCorrect={false}
            accessibilityLabel="البحث في سجل الشهداء"
            onSubmitEditing={search}
            style={styles.searchInput}
          />
          <Button label="ابحث في سجل الشهداء" icon="search" fullWidth onPress={search} />
        </View>

        <View style={styles.secondaryRow}>
          <Button label="الخريطة" variant="ghost" onPress={() => goTab('Map')} style={styles.secondaryButton} />
          <Button label="رحلة الذاكرة" variant="ghost" onPress={() => navigation.navigate('Timeline')} style={styles.secondaryButton} />
        </View>
      </View>

      <View style={styles.page}>
        {/* -------------------------------------------------------- totals */}
        <View style={styles.totalsCard}>
          <Text variant="label" style={styles.totalsLabel}>
            السجل في أرقام
          </Text>
          {stats.loading && !totals ? (
            <LoadingState label="جارٍ تحميل الأرقام…" />
          ) : stats.error && !totals ? (
            <ErrorState error={stats.error} onRetry={stats.reload} />
          ) : (
            <View style={styles.totalsGrid}>
              <Total value={totals?.martyrs} label="ملفّ توثيقي" />
              <Total value={totals?.memorials} label="نصب تذكاري" />
              <Total value={totals?.testimonies} label="شهادة منشورة" />
              <Total value={totals?.candles} label="شمعة أُضيئت" />
            </View>
          )}
          <Text variant="caption" style={styles.totalsNote}>
            أعداد ما هو منشور في السجل اليوم، وليست حصيلة تاريخية نهائية.
          </Text>
        </View>

        {stats.fromCache ? <StaleBanner /> : null}

        {/* -------------------------------------------------------- entries */}
        <View style={styles.entriesGrid}>
          {ENTRIES.map((entry) => (
            <Card
              key={entry.title}
              onPress={() => openEntry(entry)}
              accessibilityLabel={entry.title}
              style={styles.entryCard}
            >
              <View style={styles.entryIcon}>
                <Icon name={entry.icon} size={20} color={colors.flame} />
              </View>
              <Text variant="title" style={styles.entryTitle}>
                {entry.title}
              </Text>
              <Text variant="bodySm" style={styles.entryBody}>
                {entry.body}
              </Text>
            </Card>
          ))}
        </View>

        {/* -------------------------------------------------- memory strip */}
        {memoryImages.length > 0 ? (
          <View style={styles.memorySection}>
            <Text variant="h3">من الذاكرة المصوّرة</Text>
            <Text variant="bodySm" style={styles.memoryHint}>
              صور توضيحية من النصب التذكارية التجريبية.
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.memoryRow}
              style={styles.memoryScroll}
            >
              {memoryImages.map((item) => (
                <Pressable
                  key={item.slug}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  onPress={() => navigation.navigate('Monument', { slug: item.slug, name: item.name })}
                  style={({ pressed }) => [styles.memoryCard, pressed && styles.memoryPressed]}
                >
                  <Image
                    source={{ uri: item.photo }}
                    style={styles.memoryImage}
                    accessible={false}
                    accessibilityIgnoresInvertColors
                  />
                  <Text variant="title" numberOfLines={1} style={styles.memoryName}>
                    {item.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}

        {/* ---------------------------------------------------------- quote */}
        <View style={styles.quoteCard}>
          <Image
            source={flagCrowdImage}
            style={styles.quoteImage}
            resizeMode="cover"
            pointerEvents="none"
            accessible={false}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.quoteLine}>إذا الشعبُ يومًا أرادَ الحياةَ</Text>
          <Text style={[styles.quoteLine, styles.quoteAccent]}>فلا بدّ أن يستجيبَ القدرْ</Text>
          <Text style={styles.quoteLine}>ولا بدّ لليلِ أن ينجلي</Text>
          <Text style={[styles.quoteLine, styles.quoteAccent]}>ولا بدّ للقيدِ أن ينكسرْ</Text>
          <Text style={styles.quoteBy}>أبو القاسم الشابي — «إرادة الحياة»، 1933</Text>
        </View>

        {/* --------------------------------------------------------- events */}
        <View style={styles.sectionHead}>
          <Text variant="h3">أيام الثورة</Text>
          <Button
            label="الخط الزمني"
            variant="ghost"
            onPress={() => navigation.navigate('Timeline')}
          />
        </View>

        {events.loading && !events.data ? (
          <LoadingState label="جارٍ تحميل الأيام…" />
        ) : events.error && !events.data ? (
          <ErrorState error={events.error} onRetry={events.reload} />
        ) : (
          (events.data ?? []).slice(0, 4).map((event) => {
            const day = revolutionDay(event.date);
            return (
              <Card
                key={`${event.date}-${event.title.ar}`}
                onPress={() => navigation.navigate('Timeline')}
                style={styles.eventCard}
                accessibilityLabel={event.title.ar}
              >
                <View style={styles.eventRow}>
                  <View style={styles.dayPill}>
                    <Text style={styles.dayPillText}>{day ? translate('اليوم {n}', locale, { n: day }) : formatDate(event.date, locale)}</Text>
                  </View>
                  <View style={styles.eventBody}>
                    <Text variant="body" style={styles.eventTitle} numberOfLines={3}>
                      {localized(event.title, locale)}
                    </Text>
                    <Text variant="caption">{formatDate(event.date, locale)}</Text>
                  </View>
                </View>
              </Card>
            );
          })
        )}

        <Button
          label="كل الأيام التسعة والعشرين"
          variant="outline"
          fullWidth
          onPress={() => navigation.navigate('Timeline')}
          style={styles.timelineButton}
        />

        {/* --------------------------------------------------------- footer */}
        <View style={styles.footer}>
          <Text style={styles.footerOwner}>{app('owner')}</Text>
          <Text variant="caption" style={styles.footerNote}>
            كل المعطيات صادرة عن مؤسسة فداء أو عن العائلات. لا يُنشر أيّ محتوى مولَّد آلياً.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function Total({ value, label }: { value?: number; label: string }) {
  return (
    <View style={styles.total}>
      <Text style={styles.totalValue}>{formatNumber(value ?? 0)}</Text>
      <Text variant="bodySm" style={styles.totalLabel}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },

  masthead: {
    position: 'relative',
    overflow: 'hidden',
    paddingHorizontal: layout.gutter,
    paddingBottom: spacing.xxl,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  mastheadImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.8,
  },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  datesText: { flexShrink: 1 },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  wordmark: {
    fontSize: 44,
    lineHeight: 64,
    fontWeight: '700',
    fontFamily: FONTS.wordmark,
    color: colors.ink,
    textAlign: 'right',
  },
  wordmarkLatin: {
    fontFamily: FONTS.cinzel,
    fontSize: 28,
    lineHeight: 52,
    letterSpacing: 6,
  },
  heroTitle: {
    marginTop: spacing.sm,
    fontSize: 30,
    lineHeight: 47,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'right',
  },
  heroBody: {
    marginTop: spacing.sm,
    fontSize: 16,
    lineHeight: 29,
    fontWeight: '600',
    color: colors.ink2,
    textAlign: 'right',
    maxWidth: 560,
  },
  demoNote: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    borderStartWidth: 4,
    borderStartColor: colors.err,
    backgroundColor: colors.bgErr,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  demoText: { fontSize: 13, lineHeight: 21, color: colors.err, fontWeight: '600', textAlign: 'right' },

  searchBlock: { marginTop: spacing.xl },
  searchInput: { marginBottom: spacing.sm },
  secondaryRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  secondaryButton: { flex: 1 },

  page: { paddingHorizontal: layout.gutter, paddingTop: spacing.xl, maxWidth: layout.maxWidth, width: '100%', alignSelf: 'center' },

  totalsCard: {
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  totalsLabel: { textAlign: 'right', marginBottom: spacing.sm },
  totalsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  total: { width: '50%', paddingVertical: spacing.md, alignItems: 'center' },
  totalValue: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0,
    textAlign: 'center',
  },
  totalLabel: { textAlign: 'center', marginTop: 2 },
  totalsNote: { textAlign: 'right', marginTop: spacing.sm, lineHeight: 19 },

  entriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  entryCard: {
    flexBasis: 140,
    flexGrow: 1,
    padding: spacing.lg,
  },
  entryIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  entryTitle: { marginBottom: spacing.xs },
  entryBody: { lineHeight: 21 },

  memorySection: { marginTop: spacing.xxl },
  memoryHint: { marginTop: 2, marginBottom: spacing.sm },
  memoryScroll: { marginHorizontal: -layout.gutter },
  memoryRow: { gap: spacing.md, paddingHorizontal: layout.gutter, paddingVertical: spacing.xs },
  memoryCard: { width: 190 },
  memoryPressed: { opacity: 0.75 },
  memoryImage: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.soft,
  },
  memoryName: { marginTop: spacing.xs },

  quoteCard: {
    position: 'relative',
    overflow: 'hidden',
    marginTop: spacing.xxl,
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  quoteImage: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  quoteLine: {
    fontSize: 21,
    lineHeight: 40,
    fontFamily: FONTS.hand,
    color: colors.ink,
    textAlign: 'center',
  },
  quoteAccent: { color: colors.flame2 },
  quoteBy: {
    marginTop: spacing.lg,
    fontSize: 12,
    letterSpacing: 0,
    color: colors.ink2,
    fontWeight: '600',
    textAlign: 'center',
  },

  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xxl,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  eventCard: { padding: spacing.md, marginBottom: spacing.md },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dayPill: {
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    minWidth: 64,
    alignItems: 'center',
  },
  dayPillText: { fontSize: 12, fontWeight: '700', color: colors.flame2, textAlign: 'center' },
  eventBody: { flex: 1, gap: 3 },
  eventTitle: { color: colors.ink, fontWeight: '600', lineHeight: 27 },
  timelineButton: { marginTop: spacing.sm },

  footer: { marginTop: spacing.xxxl, alignItems: 'center', gap: spacing.sm },
  footerOwner: { fontSize: 13, color: colors.ink2, textAlign: 'center', fontWeight: '600' },
  footerNote: { textAlign: 'center', lineHeight: 20 },
});
