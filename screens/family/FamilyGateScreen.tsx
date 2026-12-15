/**
 * Public gate for the private family space — the first portal.
 *
 * One calm page, one obvious next step. It states what the space is and
 * renders the server's access state as a single primary action; details
 * live in the guidelines. It must never preview a member, a story, a
 * group title, a count or a message.
 */

import { FONTS } from '../../lib/fonts';
import React, { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { Button, Card, Icon, Screen, Text } from '../../components/ui';
import { colors, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useAppNavigation } from '../../navigation/types';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  DemoPanel,
  InlineError,
  PrivateHeader,
  UserText,
} from '../../features/family-community/components/primitives';
import { ArchMark } from '../../components/identity/ArchMark';
import LiveFamilyScreen from './LiveFamilyScreen';

export default function FamilyGateScreen() {
  return process.env.EXPO_PUBLIC_FAMILY_LIVE === 'true' ? <LiveFamilyScreen /> : <DemoFamilyGate />;
}

function DemoFamilyGate() {
  const navigation = useAppNavigation();
  const { snapshot, signIn } = useFamily();
  const { locale } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const status = snapshot?.access.status ?? 'not_authenticated';

  const enter = () => navigation.navigate('FamilySpace', { tab: 'messages' });

  const handleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn();
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ تسجيل الدخول. يمكنك الآن طلب الانضمام.', locale),
      );
    } catch {
      setError(translate('تعذّر تسجيل الدخول. أعد المحاولة.', locale));
    } finally {
      setBusy(false);
    }
  };

  const action = (() => {
    if (status === 'not_authenticated') {
      return {
        title: 'سجّل الدخول للمتابعة',
        body: 'تُستخدم جلسة الموقع الرسمية. لا نطلب أيّ معلومة إضافية في هذه الخطوة.',
        label: 'تسجيل الدخول',
        onPress: () => void handleSignIn(),
      };
    }
    if (status === 'not_started') {
      return {
        title: 'لم تُرسل طلب انضمام بعد',
        body: 'اطلب الانضمام بمعلومة قليلة فقط. تراجع المؤسسة الطلبات يدوياً، ولا تُمنح العضوية تلقائياً.',
        label: 'طلب الانضمام',
        onPress: () => navigation.navigate('FamilyAccess'),
      };
    }
    if (status === 'approved') {
      return {
        title: 'مساحتك مفتوحة',
        body: 'عضويّتك موثّقة. يمكنك قراءة ما تشاركه العائلات والمساهمة ضمن المجموعات التي انضممت إليها.',
        label: 'الدخول إلى المساحة',
        onPress: enter,
      };
    }
    const titles: Record<string, string> = {
      pending_review: 'طلبك قيد المراجعة',
      needs_information: 'نحتاج إلى توضيح قبل المتابعة',
      rejected: 'لم تتمّ الموافقة على الطلب',
      suspended: 'العضوية موقوفة مؤقّتاً',
      revoked: 'انتهت العضوية',
    };
    return {
      title: titles[status] ?? 'متابعة الطلب',
      body: 'يمكنك قراءة حالة الطلب والخطوة التالية. لا يظهر أيّ محتوى خاص قبل الموافقة.',
      label: 'متابعة الطلب',
      onPress: () => navigation.navigate('FamilyAccess'),
    };
  })();

  return (
    <Screen
      header={
        <PrivateHeader
          title="مساحة العائلات"
          eyebrow="خاص — للأعضاء الموثّقين"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <View style={styles.hero}>
        <ArchMark size={44} color={colors.flame} flameColor={colors.gold} />
        <Text variant="h2" style={styles.heroTitle}>
          حديثٌ لا يخرج عن أهله
        </Text>
        <UserText variant="body" style={styles.heroBody}>
          مساحة هادئة للعائلات الموثّقة: رسائل ومجموعات وذكريات بين أهلك. لا يراها
          الزوّار، ولا تظهر في البحث أو في السجل العام.
        </UserText>
      </View>

      <Card style={styles.actionCard}>
        <Text variant="title">{action.title}</Text>
        <Text variant="body">{action.body}</Text>
        {error ? <InlineError message={error} /> : null}
        <Button
          label={action.label}
          fullWidth
          loading={busy}
          onPress={action.onPress}
          style={styles.actionButton}
        />
        <Button
          label="قراءة القواعد والخصوصية"
          variant="ghost"
          fullWidth
          onPress={() => navigation.navigate('FamilyGuidelines')}
        />
        {status !== 'not_authenticated' && status !== 'approved' ? (
          <Text variant="bodySm" style={styles.authNote}>
            لا تُمنح الموافقة تلقائياً. إن مرّ وقت طويل على طلبك، تواصل مع المؤسسة.
          </Text>
        ) : null}
      </Card>

      <View style={styles.reassurance}>
        <Icon name="lock" size={16} color={colors.goldInk} />
        <Text variant="bodySm" style={styles.reassuranceText}>
          الدخول بعضوية موثّقة فقط. ما تكتبه هنا يبقى داخل المساحة، ولا يُنشر في
          السجل العام إلا بموافقة منفصلة ومراجعة المؤسسة.
        </Text>
      </View>

      <Text variant="caption" style={styles.footnote}>
        رسائلك خاصة بالمشاركين. لا ندّعي تشفيراً طرفاً لطرف — التفاصيل في القواعد.
      </Text>

      <DemoPanel />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  heroTitle: { fontFamily: FONTS.sansBold, fontSize: 28, lineHeight: 42, textAlign: 'center' },
  heroBody: { textAlign: 'center', lineHeight: 30 },

  actionCard: { gap: spacing.sm },
  actionButton: { marginTop: spacing.xs, minHeight: 56 },
  authNote: { color: colors.mute, marginTop: spacing.xs },

  reassurance: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  reassuranceText: { flex: 1 },

  footnote: { textAlign: 'center', marginTop: spacing.md, lineHeight: 22 },
});
