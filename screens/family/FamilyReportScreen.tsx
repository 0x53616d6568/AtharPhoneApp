/**
 * Report a post, comment, message, member or group.
 * The screen is explicit that a report is a request for review, not a removal:
 * moderation decides, and the reporter is not told of the outcome.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  Chip,
  Field,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  InlineError,
  PrivateHeader,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import { isFamilyApiError } from '../../features/family-community/mock';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';
import type { FamilyReasonCode } from '../../features/family-community/types';

type ReportRoute = RouteProp<RootStackParamList, 'FamilyReport'>;

const REASONS: Array<{ code: FamilyReasonCode; label: string; hint: string }> = [
  {
    code: 'harassment',
    label: 'مضايقة أو تهديد',
    hint: 'كلام مسيء، تهديد، أو مضايقة متكرّرة.',
  },
  {
    code: 'privacy',
    label: 'كشف معلومات خاصة',
    hint: 'نشر عنوان أو رقم أو صورة أو تفاصيل عائلة دون إذن.',
  },
  {
    code: 'impersonation',
    label: 'انتحال صفة',
    hint: 'ادّعاء صلة قرابة أو هوية ليست له.',
  },
  {
    code: 'partisan',
    label: 'محتوى حزبي أو دعائي',
    hint: 'دعوة سياسية أو جمع تبرّعات داخل المساحة.',
  },
  {
    code: 'spam',
    label: 'إزعاج أو تكرار',
    hint: 'رسائل متكرّرة أو روابط لا صلة لها بالمساحة.',
  },
  {
    code: 'other',
    label: 'سبب آخر',
    hint: 'اشرح في الحقل أدناه.',
  },
];

const TARGET_LABEL: Record<string, string> = {
  post: 'مشاركة',
  comment: 'تعليق',
  message: 'محادثة',
  member: 'عضو',
  group: 'مجموعة',
};

export default function FamilyReportScreen() {
  const route = useRoute<ReportRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { report } = useFamily();

  const [reason, setReason] = useState<FamilyReasonCode | null>(null);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const { targetType, targetId } = route.params;
  const targetLabel = TARGET_LABEL[targetType] ?? translate('محتوى', locale);

  const submit = async () => {
    if (!reason) {
      setError(translate('اختر سبباً للإبلاغ.', locale));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await report({
        targetType,
        targetId,
        reasonCode: reason,
        details: details.trim() || undefined,
      });
      setDone(true);
      await AccessibilityInfo.announceForAccessibility(
        translate('وصل البلاغ. سيراجعه فريق الإشراف.', locale),
      );
    } catch (caught) {
      setError(
        isFamilyApiError(caught, 'OFFLINE')
          ? translate('أنت غير متصل. لم يُرسل البلاغ.', locale)
          : translate('تعذّر إرسال البلاغ. أعد المحاولة.', locale),
      );
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="وصل البلاغ"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.goBack()}
          />
        }
      >
        <ArchPanel arch style={styles.success}>
          <View style={styles.successIcon}>
            <Icon name="flag" size={22} color={colors.flame2} />
          </View>
          <Text variant="h3">{translate('سنراجع البلاغ', locale)}</Text>
          <Text variant="body">
            {translate(
              'البلاغ لا يحذف المحتوى تلقائياً. يراجعه فريق الإشراف وفق القواعد، وقد يتواصل معك إن احتاج توضيحاً. لا يُبلَّغ الطرف الآخر بهوية من أبلغ.',
              locale,
            )}
          </Text>
          <Badge label="قيد مراجعة الإشراف" tone="gold" />
          <Button
            label="العودة"
            fullWidth
            onPress={() => navigation.goBack()}
          />
        </ArchPanel>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <PrivateHeader
          title="الإبلاغ"
          eyebrow="مساحة العائلات"
          subtitle={`${translate('بخصوص', locale)}: ${targetLabel}`}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        {translate(
          'الإبلاغ سرّي. لا يُبلَّغ الطرف الآخر بهوية من أبلغ، ولا يُحذف المحتوى تلقائياً. القرار لفريق الإشراف.',
          locale,
        )}
      </Text>

      <Card style={styles.targetCard}>
        <View style={styles.targetHead}>
          <Icon name="flag" size={15} color={colors.goldInk} />
          <Text variant="label" style={styles.targetLabel}>
            {translate('نوع المحتوى', locale)}
          </Text>
        </View>
        <Text variant="title">{targetLabel}</Text>
        <Text variant="bodySm">
          {translate('مرجع داخلي: {id}', locale, { id: targetId })}
        </Text>
      </Card>

      <SectionLabel hint="اختر السبب الأقرب. يمكنك التوضيح بعده.">
        سبب الإبلاغ
      </SectionLabel>
      <View style={styles.reasons}>
        {REASONS.map((item) => (
          <Chip
            key={item.code}
            label={item.label}
            active={reason === item.code}
            onPress={() => setReason(item.code)}
          />
        ))}
      </View>
      {reason ? (
        <Card style={styles.reasonHint}>
          <Text variant="bodySm">
            {REASONS.find((item) => item.code === reason)?.hint}
          </Text>
        </Card>
      ) : null}

      <Field
        label="توضيح (اختياري)"
        value={details}
        onChangeText={setDetails}
        multiline
        numberOfLines={4}
        maxLength={800}
        placeholder="ما الذي حدث، ومتى، إن أردت أن تعطي سياقاً."
        help={`${details.length}/800`}
        style={styles.details}
      />

      {error ? <InlineError message={error} /> : null}

      <Button
        label="إرسال البلاغ"
        variant="danger"
        icon="flag"
        fullWidth
        loading={busy}
        disabled={!reason}
        onPress={() => void submit()}
        style={styles.submit}
      />

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'لا تستعمل الإبلاغ للردّ على خلاف عائلي. للمسائل الطارئة أو القانونية، تواصل مع المؤسسة مباشرة عبر موقعها الرسمي.',
            locale,
          )}
        </Text>
      </InfoNote>

      <Text variant="bodySm" style={styles.foot}>
        <UserText variant="bodySm">
          {translate(
            'لا يُعرض نصّ البلاغ على الأعضاء، ويُحفظ لأغراض المراجعة والإشراف فقط.',
            locale,
          )}
        </UserText>
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  targetCard: { gap: spacing.xs, backgroundColor: colors.soft },
  targetHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  targetLabel: { color: colors.goldInk },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  reasonHint: {
    marginTop: spacing.sm,
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
  },
  details: { minHeight: 120, textAlignVertical: 'top', marginTop: spacing.lg },
  submit: { marginTop: spacing.lg },
  foot: { marginTop: spacing.lg, textAlign: 'center' },

  success: { gap: spacing.md, marginTop: spacing.md },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
