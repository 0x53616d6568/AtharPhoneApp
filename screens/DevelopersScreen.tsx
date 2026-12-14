/**
 * Open data — the read-only API, its endpoints and the downloadable exports.
 */

import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Divider,
  Icon,
  PageHeader,
  Screen,
  SectionTitle,
  Text,
} from '../components/ui';
import { DemoNote, InfoNote } from '../components/rows';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { API_BASE, SITE_BASE, openData } from '../lib/api';
import { colors, radius, spacing } from '../lib/design-tokens';
import { useAppNavigation } from '../navigation/types';

const ENDPOINTS: Array<{ path: string; title: string; body: string }> = [
  {
    path: '/martyrs',
    title: 'البحث في السجل',
    body: 'q، region، from، to، place، sort، page، page_size. نتيجة موزّعة على صفحات.',
  },
  { path: '/martyrs/{publicId}', title: 'ملفّ واحد', body: 'السيرة، الصور، الشهادات المنشورة، النصب المرتبطة.' },
  { path: '/monuments', title: 'النصب التذكارية', body: 'مع تصفية اختيارية بالجهة عبر region.' },
  { path: '/monuments/{slug}', title: 'نصب واحد', body: 'الحكاية، العنوان، الإحداثيات، والأسماء المرتبطة.' },
  { path: '/regions', title: 'الجهات', body: 'الرمز والاسم بثلاث لغات، وخطّ الطول والعرض.' },
  { path: '/events', title: 'الخط الزمني', body: 'أحداث 17 ديسمبر 2010 — 14 جانفي 2011.' },
  { path: '/stats', title: 'الإحصائيات', body: 'المجاميع، والتوزيع حسب الجهة واليوم والعمر.' },
  { path: '/openapi.json', title: 'وصف الواجهة', body: 'OpenAPI 3.1 كامل، تُشتقّ منه هذه الصفحة.' },
];

const DOWNLOADS: Array<{ label: string; url: string }> = [
  { label: 'السجل — CSV', url: openData.martyrsCsv },
  { label: 'السجل — JSON', url: openData.martyrsJson },
  { label: 'السجل — GeoJSON', url: openData.martyrsGeoJson },
  { label: 'النصب — CSV', url: openData.monumentsCsv },
  { label: 'وصف الواجهة — OpenAPI', url: openData.openApi },
];

export default function DevelopersScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();

  return (
    <Screen
      header={
        <PageHeader
          title="البيانات المفتوحة"
          eyebrow="للباحثين والمطوّرين"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        كل ما نُشر في السجل يمكن قراءته عبر واجهة مفتوحة وموثّقة، بلا حساب وبلا مفتاح، ليبقى
        هذا الذاكرة في متناول الباحثين والأجيال القادمة.
      </Text>

      <DemoNote text="تنبيه: المعطيات المعروضة الآن وهميّة لأغراض العرض، وكل سجلّ وهمي يحمل is_demo = true." />

      <SectionTitle title="العنوان الأساسي" />
      <Card style={styles.baseCard}>
        <Text variant="mono" selectable style={styles.baseUrl}>
          {API_BASE}
        </Text>
        <Text variant="caption" style={styles.baseHint}>
          اضغط مطوّلاً لتنسخ العنوان.
        </Text>
      </Card>

      <SectionTitle title="نقاط الوصول" hint="GET فقط" />
      {ENDPOINTS.map((endpoint) => (
        <Card key={endpoint.path} style={styles.endpointCard}>
          <View style={styles.endpointHead}>
            <Badge label="GET" tone="ok" />
            <Text variant="mono" style={styles.endpointPath} numberOfLines={1}>
              {endpoint.path}
            </Text>
          </View>
          <Text variant="body" style={styles.endpointTitle}>
            {endpoint.title}
          </Text>
          <Text variant="bodySm">{endpoint.body}</Text>
        </Card>
      ))}

      <SectionTitle title="التحميل" />
      <Card style={styles.downloadCard}>
        {DOWNLOADS.map((download, index) => (
          <View key={download.url}>
            {index > 0 ? <Divider style={styles.downloadDivider} /> : null}
            <View style={styles.downloadRow}>
              <Icon name="doc" size={16} color={colors.flame} />
              <Text variant="body" style={styles.downloadLabel} numberOfLines={1}>
                {download.label}
              </Text>
              <Button
                label="فتح"
                variant="ghost"
                onPress={() => void Linking.openURL(download.url)}
              />
            </View>
          </View>
        ))}
      </Card>

      <InfoNote>
        <Text variant="caption">
          الحدّ 120 طلباً في الدقيقة لكل عميل. عند تجاوزه يعيد الخادم الحالة 429 مع ترويسة
          Retry-After. الأخطاء دائماً بالشكل: {'{ error: { code, message } }'}.
        </Text>
      </InfoNote>

      <SectionTitle title="الاستشهاد بالبيانات" />
      <Card>
        <Text variant="body" style={styles.cite}>
          {translate(
            'مؤسسة فداء، «أثر — السجل الرقمي لذاكرة الثورة»، الملفّ ATH-0017، {url}/m/ATH-0017 (تاريخ الاطّلاع: …).',
            locale,
            { url: SITE_BASE },
          )}
        </Text>
        <Text variant="bodySm" style={styles.citeNote}>
          لكلّ ملفّ رابط دائم (permalink) وبصمة (record_hash) تشهدان على أنّ النصّ لم يتغيّر
          منذ الاقتباس.
        </Text>
      </Card>

      <SectionTitle title="شروط إعادة الاستعمال" />
      <Card>
        <Text variant="bodySm" style={styles.licence}>
          الرخصة المقترحة (غير نهائية): المشاع الإبداعي — النسبة 4.0 (CC BY 4.0) للمعطيات غير
          الشخصية، مع واجب ذكر المصدر واحترام كرامة الشهداء وعائلاتهم، ومن دون أيّ استعمال
          دعائيّ أو تجاريّ.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  baseCard: { padding: spacing.lg },
  baseUrl: { color: colors.ink, fontSize: 12 },
  baseHint: { marginTop: spacing.sm },
  endpointCard: { padding: spacing.md, marginBottom: spacing.sm, gap: 4 },
  endpointHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  endpointPath: { flex: 1, color: colors.ink2 },
  endpointTitle: { fontWeight: '700', color: colors.ink },
  downloadCard: { padding: 0, overflow: 'hidden' },
  downloadDivider: { marginVertical: 0, marginHorizontal: spacing.md },
  downloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  downloadLabel: { flex: 1 },
  cite: { lineHeight: 24 },
  citeNote: { marginTop: spacing.sm },
  licence: { lineHeight: 22 },
});
