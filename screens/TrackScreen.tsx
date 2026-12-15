/**
 * Public testimony status and consent withdrawal using a tracking code.
 */

import React, { useState } from 'react';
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
import { publicWrite } from '../lib/public-write';
import { useLocale } from '../lib/locale';
import { useAppNavigation } from '../navigation/types';

const STATUSES: Array<{ key: string; label: string; body: string; tone: 'neutral' | 'gold' | 'ok' | 'flame' }> = [
  { key: 'proposed', label: 'مُقترح', body: 'وصلت الشهادة وتنتظر أن تدخل المراجعة.', tone: 'neutral' },
  { key: 'in_review', label: 'قيد المراجعة', body: 'تقرأها المؤسسة للتثبّت من الوقائع والموافقة.', tone: 'gold' },
  { key: 'published', label: 'منشور', body: 'ظهرت في ملفّ الشهيد بعد الموافقة.', tone: 'ok' },
  { key: 'rejected', label: 'مرفوض', body: 'لم تُنشر، مع إمكانية طلب توضيح من المؤسسة.', tone: 'flame' },
];

export default function TrackScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState('');
  const [confirmWithdrawal, setConfirmWithdrawal] = useState(false);
  const t = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];

  const send = async (action: 'track' | 'withdraw') => {
    const clean = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6,16}$/.test(clean)) {
      setError('رمز التتبّع يتكوّن من ستّة أحرف أو أرقام على الأقلّ.');
      return;
    }
    setError(null);
    setResult('');
    setConfirmWithdrawal(false);
    setBusy(true);
    try {
      const response = await publicWrite<{ status?: string; withdrawnAt?: string; done?: boolean }>('/api/testimonies/status',
        { action, code: clean, ...(action === 'withdraw' ? { contact, locale } : {}) });
      if (response.done || response.withdrawnAt) {
        setContact('');
        setResult(t('سُحبت الموافقة.', 'Consentement retiré.', 'Consent withdrawn.'));
      } else setResult(STATUSES.find(item => item.key === response.status)?.label ?? '');
    } catch {
      setError(t('تعذّر التحقّق. راجع الرمز والبيانات.', 'Vérifiez le code et les informations.', 'Check the code and your details, then try again.'));
    } finally { setBusy(false); }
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
          placeholder="7K2QX3NZ"
          maxLength={16}
          autoCapitalize="characters"
          autoCorrect={false}
          error={error}
          help="الرمز يظهر في رسالة التأكيد بعد الإرسال."
        />
        <Button label={t('عرض الحالة', 'Voir le statut', 'Check status')} disabled={busy} fullWidth onPress={() => void send('track')} />
        {result ? <Text accessibilityRole="alert">{result}</Text> : null}
        <Button label="فتح صفحة المتابعة" variant="outline" icon="external" onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/track`)} />
      </Card>

      <InfoNote>
        <Text variant="caption">
          احتفظ برمز التتبّع في مكان آمن.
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
        <Field label={t('وسيلة الاتصال الأصلية', 'Coordonnées utilisées lors du dépôt', 'Contact used when submitting')}
          value={contact} onChangeText={setContact} autoCapitalize="none" maxLength={254} />
        <Button label={confirmWithdrawal ? t('تأكيد سحب الموافقة', 'Confirmer le retrait', 'Confirm withdrawal')
          : t('سحب الموافقة', 'Retirer le consentement', 'Withdraw consent')} disabled={busy || !contact.trim()}
          onPress={() => confirmWithdrawal ? void send('withdraw') : setConfirmWithdrawal(true)} />
        {confirmWithdrawal && <Button label={t('إلغاء', 'Annuler', 'Cancel')} variant="ghost" onPress={() => setConfirmWithdrawal(false)} />}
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
