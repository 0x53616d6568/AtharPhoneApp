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
import { ArchiveBanner } from '../components/identity/ArchiveBanner';
import { MosaicMark } from '../components/identity/MosaicMark';
import { TunisianFlag } from '../components/identity/TunisianFlag';
import { colors, shadows, layout, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { appT } from '../lib/strings';
import { FONTS } from '../lib/fonts';
import { formatDate, formatNumber, revolutionDay } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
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
      <View style={[styles.masthead, { paddingTop: insets.top + spacing.lg }]}>
        <ArchiveBanner />
        <View style={styles.mastheadContent}>
          <View style={styles.brandRow}>
            <ArchMark size={40} />
            <Text style={[styles.wordmark, locale !== 'ar' && styles.wordmarkLatin]}>
              {locale === 'ar' ? app('name') : 'ATHAR'}
            </Text>
            <View style={styles.brandRule} />
            <TunisianFlag width={64} />
          </View>

          <Text style={styles.heroTitle} accessibilityRole="header">
            {app('tagline')}
          </Text>

          <View style={styles.ornament}>
            <View style={styles.ornamentRule} />
            <MosaicMark size={18} />
            <View style={styles.ornamentRule} />
          </View>

          <Text style={styles.heroBody}>
            ذاكرة رقمية وطنية لشهداء الثورة: ملفّات موثّقة، شهادات العائلات، خريطة ونصب
            تذكارية.
          </Text>

          <Text style={styles.datesText}>29 يوماً · 17 ديسمبر 2010 — 14 جانفي 2011</Text>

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


          <View style={styles.demoNote}>
            <Text style={styles.demoText}>بيانات وهميّة لأغراض العرض</Text>
          </View>
        </View>
      </View>

      <View style={styles.page}>
        {/* -------------------------------------- family space, promoted */}
        <Card
          onPress={() => navigation.navigate('FamilyGate')}
          accessibilityLabel="مساحة العائلات"
          style={styles.familyBanner}
        >
          <View style={styles.familyBannerRow}>
            <View style={styles.familyBannerIcon}>
              <Icon name="lock" size={24} color={colors.onFlame} />
            </View>
            <View style={styles.familyBannerText}>
              <Text variant="title" style={styles.familyBannerTitle}>
                مساحة العائلات
              </Text>
              <Text variant="bodySm">
                للأعضاء الموثّقين فقط — رسائلك ومجموعاتك وذكرياتك بين أهلك
              </Text>
            </View>
            <Icon name="forward" size={22} color={colors.mute} />
          </View>
        </Card>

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
          <View style={styles.quoteScrim} pointerEvents="none" />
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
  mastheadContent: { width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center' },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandRule: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
    marginTop: spacing.xs,
  },
  wordmark: {
    fontSize: 38,
    lineHeight: 52,
    fontWeight: '700',
    fontFamily: FONTS.wordmark,
    color: colors.ink,
    textAlign: 'right',
  },
  wordmarkLatin: {
    fontFamily: FONTS.cinzel,
    fontSize: 24,
    lineHeight: 44,
    letterSpacing: 6,
  },
  heroTitle: {
    marginTop: spacing.lg,
    fontSize: 32,
    lineHeight: 52,
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: colors.ink,
    textAlign: 'right',
  },
  ornament: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    alignSelf: 'flex-end',
    width: 148,
  },
  ornamentRule: { flex: 1, height: 1, backgroundColor: colors.gold, opacity: 0.6 },
  heroBody: {
    marginTop: spacing.md,
    fontSize: 16,
    lineHeight: 29,
    fontWeight: '500',
    color: colors.ink2,
    textAlign: 'right',
    maxWidth: 560,
  },
  datesText: {
    marginTop: spacing.md,
    fontSize: 13,
    lineHeight: 21,
    color: colors.mute,
    textAlign: 'right',
    letterSpacing: 0.2,
  },
  demoNote: {
    marginTop: spacing.lg,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.err,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  demoText: { fontSize: 12, lineHeight: 18, color: colors.err, fontWeight: '600', textAlign: 'right' },

  searchBlock: { marginTop: spacing.xl },
  searchInput: { marginBottom: spacing.sm },
  quickLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  quickLink: { minHeight: 44, justifyContent: 'center' },
  quickLinkText: { fontSize: 15, fontWeight: '600', color: colors.flame2 },
  quickDot: { color: colors.mute },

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
    fontSize: 32,
    lineHeight: 44,
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: colors.ink,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  totalLabel: { textAlign: 'center', marginTop: 2 },
  totalsNote: { textAlign: 'right', marginTop: spacing.sm, lineHeight: 19 },

  familyBanner: { marginBottom: spacing.md },
  familyBannerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  familyBannerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.red,
  },
  familyBannerText: { flex: 1, gap: 2 },
  familyBannerTitle: { fontSize: 20, lineHeight: 28 },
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
    opacity: 0.16,
  },
  quoteScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.panel,
    opacity: 0.35,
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
