/**
 * Track a testimony — what the tracking code does, the four statuses, and
 * the way to the official tracking page (the register exposes no public
 * tracking endpoint).
 */

import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Divider,
  Field,
  PageHeader,
  Screen,
  SectionTitle,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { SITE_BASE } from '../lib/api';
import { storage } from '../lib/storage';
import { useLocale } from '../lib/locale';
import { useAppNavigation } from '../navigation/types';

const STATUSES: Array<{ key: string; label: string; body: string; tone: 'neutral' | 'gold' | 'ok' | 'flame' }> = [
  { key: 'proposed', label: 'مُقترح', body: 'وصلت الشهادة وتنتظر أن تدخل المراجعة.', tone: 'neutral' },
  { key: 'in_review', label: 'قيد المراجعة', body: 'تقرأها المؤسسة للتثبّت من الوقائع والموافقة.', tone: 'gold' },
  { key: 'published', label: 'منشور', body: 'ظهرت في ملفّ الشهيد بعد الموافقة.', tone: 'ok' },
  { key: 'rejected', label: 'مرفوض', body: 'لم تُنشر، مع إمكانية طلب توضيح من المؤسسة.', tone: 'flame' },
];

const LAST_CODE_KEY = 'last-tracking-code';

export default function TrackScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void storage.get<string>(LAST_CODE_KEY).then((value) => {
      if (value) setCode(value);
    });
  }, []);

  const openTracker = async () => {
    const clean = code.trim().toUpperCase();
    if (clean.length < 6) {
      setError('رمز التتبّع يتكوّن من ستّة أحرف أو أرقام على الأقلّ.');
      return;
    }
    setError(null);
    await storage.set(LAST_CODE_KEY, clean);
    void Linking.openURL(`${SITE_BASE}/${locale}/track`);
  };

  return (
    <Screen
      header={
        <PageHeader
          title="متابعة شهادة"
          eyebrow="رمز التتبّع"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        عند إرسال شهادة من الموقع، تحصل على رمز تتبّع. به تعرف ما وصلت إليه، وبه أيضاً
        تسحب موافقتك إن أردت.
      </Text>

      <Card style={styles.formCard}>
        <Field
          label="رمز التتبّع"
          value={code}
          onChangeText={(value) => {
            setCode(value.toUpperCase());
            setError(null);
          }}
          placeholder="مثال: ATH-7K2QX"
          autoCapitalize="characters"
          autoCorrect={false}
          error={error}
          help="الرمز يظهر في رسالة التأكيد بعد الإرسال."
        />
        <Button label="فتح صفحة المتابعة" fullWidth icon="external" onPress={() => void openTracker()} />
      </Card>

      <InfoNote>
        <Text variant="caption">
          صفحة المتابعة تعمل داخل الموقع الرسمي، لأنّ التحقّق من الرمز مرتبط بجلسة الإرسال
          وببيانات الاتصال التي قدّمتها. لا تحتفظ المنصّة برموز التتبّع في الواجهة المفتوحة.
        </Text>
      </InfoNote>

      <SectionTitle title="معنى الحالات" />
      {STATUSES.map((status) => (
        <Card key={status.key} style={styles.statusCard}>
          <View style={styles.statusHead}>
            <Badge label={status.label} tone={status.tone} />
            <Text variant="bodySm" style={styles.statusBody}>
              {status.body}
            </Text>
          </View>
        </Card>
      ))}

      <Divider />

      <SectionTitle title="سحب الموافقة" />
      <Card style={styles.withdrawCard}>
        <Text variant="bodySm" style={styles.withdrawText}>
          سحب الموافقة يزيل الشهادة فوراً من الصفحات العلنية. للتحقّق من الهوية، يُطلب منك
          الرمز ووسيلة الاتصال التي قدّمتها عند الإرسال.
        </Text>
        <Button
          label="حماية المعطيات الشخصية"
          variant="ghost"
          fullWidth
          onPress={() => navigation.navigate('Privacy')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  formCard: { gap: spacing.sm },
  statusCard: { padding: spacing.md, marginBottom: spacing.sm },
  statusHead: { gap: spacing.sm },
  statusBody: { lineHeight: 20 },
  withdrawCard: { gap: spacing.md },
  withdrawText: { lineHeight: 21 },
  note: { backgroundColor: colors.soft, borderRadius: radius.md, padding: spacing.md },
});
