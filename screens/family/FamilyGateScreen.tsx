/**
 * Public gate for the private family space.
 *
 * It may explain what the space is and who may enter, but it must never preview
 * a member, a story, a group title, a count or a message. The screen renders the
 * server's access state and nothing more.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, Linking, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { DemoNote } from '../../components/rows';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { SITE_BASE } from '../../lib/api';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useAppNavigation } from '../../navigation/types';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  DemoPanel,
  InlineError,
  PrivateHeader,
  PrivateSeal,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import { ArchMark } from '../../components/identity/ArchMark';

const FACTS = [
  {
    number: '01',
    icon: 'lock',
    title: 'لا يراها الزوار',
    body: 'لا تظهر في البحث ولا في الصفحة العامة. لا نعرض أسماء الأعضاء ولا أعدادهم.',
  },
  {
    number: '02',
    icon: 'shield',
    title: 'لا تُنشر تلقائياً',
    body: 'ما تكتبه هنا يبقى في المساحة الخاصة. نقله إلى السجل العام يحتاج موافقة منفصلة ومراجعة.',
  },
  {
    number: '03',
    icon: 'users',
    title: 'التحقّق قبل الدخول',
    body: 'الدخول لمن تتحقّق المؤسسة من صلته بالشهيد. إنشاء حساب لا يكفي.',
  },
] as const;

export default function FamilyGateScreen() {
  const navigation = useAppNavigation();
  const { snapshot, signIn } = useFamily();
  const { locale } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const status = snapshot?.access.status ?? 'not_authenticated';

  const enter = () => navigation.navigate('FamilySpace', { tab: 'community' });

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
      <DemoNote text="بيانات تجريبية: الأسماء والحكايات والمحادثات في هذه المساحة وهميّة ولا تخصّ عائلات حقيقية." />

      <ArchPanel arch style={styles.hero}>
        <View style={styles.heroHead}>
          <ArchMark size={44} color={colors.flame} flameColor={colors.gold} />
          <View style={styles.heroHeadText}>
            <Text variant="label" style={styles.heroEyebrow}>
              مساحة خاصة للعائلات
            </Text>
            <Text variant="h2" style={styles.heroTitle}>
              حديثٌ لا يخرج عن أهله
            </Text>
          </View>
        </View>
        <UserText variant="body" style={styles.heroBody}>
          مساحة هادئة للعائلات الموثّقة: حكاية صغيرة، صورة عائلية، موعد لقاء،
          أو سؤال لا يحتاج إلى جواب فوري. ليست منشوراً عاماً ولا بديلاً عن
          إرسال شهادة رسمية إلى السجل.
        </UserText>
        <View style={styles.heroFoot}>
          <PrivateSeal light={false} />
          <Text variant="bodySm" style={styles.heroFootText}>
            الدخول بعضوية موثّقة فقط
          </Text>
        </View>
      </ArchPanel>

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

      <SectionLabel hint="ثلاثة حدود ثابتة، لا تتغيّر حسب إعدادات الحساب.">
        ما يحمي هذه المساحة
      </SectionLabel>
      <View style={styles.facts}>
        {FACTS.map((fact) => (
          <Card key={fact.number} style={styles.factCard}>
            <View style={styles.factHead}>
              <View style={styles.factIcon}>
                <Icon name={fact.icon} size={18} color={colors.flame2} />
              </View>
              <View style={styles.factHeadText}>
                <Text variant="title">{fact.title}</Text>
                <Text variant="caption" style={styles.factNumber}>
                  {fact.number}
                </Text>
              </View>
            </View>
            <Text variant="body">{fact.body}</Text>
          </Card>
        ))}
      </View>

      <SectionLabel>كيف تنضم</SectionLabel>
      <Card style={styles.stepsCard}>
        {[
          ['١', 'تسجيل الدخول', 'بجلسة الموقع نفسها. لا حساب ثانٍ ولا كلمة سرّ جديدة.'],
          ['٢', 'طلب قصير', 'صلة القرابة وتوضيح اختياري. لا نطلب صور بطاقة هوية.'],
          ['٣', 'مراجعة يدوية', 'تتحقّق المؤسسة من الصلة، ثم تُفتح المساحة.'],
        ].map(([number, title, body], index, list) => (
          <View key={title} style={styles.step}>
            <View style={styles.stepRail}>
              <View style={styles.stepNumber}>
                <Text variant="caption" style={styles.stepNumberText}>
                  {number}
                </Text>
              </View>
              {index < list.length - 1 ? <View style={styles.stepLine} /> : null}
            </View>
            <View style={styles.stepText}>
              <Text variant="title">{title}</Text>
              <Text variant="body">{body}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Text variant="bodySm" style={styles.footnote}>
        لا ندّعي تشفيراً طرفاً لطرف، ولا نستعمل قصص العائلات لتدريب نماذج آلية
        ولا لأيّ غرض تسويقي. للحالات العاجلة، تواصل مع المؤسسة عبر موقعها الرسمي.
      </Text>
      <Button
        label="الموقع الرسمي"
        variant="ghost"
        fullWidth
        onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/about`)}
        style={styles.siteButton}
      />

      <DemoPanel />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: spacing.sm, gap: spacing.md },
  heroHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroHeadText: { flex: 1, gap: 2 },
  heroEyebrow: { color: colors.goldInk },
  heroTitle: { fontSize: 26, lineHeight: 40 },
  heroBody: { lineHeight: 30 },
  heroFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.lineSoft,
  },
  heroFootText: { flex: 1 },

  facts: { gap: spacing.sm },
  factCard: { gap: spacing.sm, padding: spacing.md },
  factHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  factIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  factHeadText: { flex: 1 },
  factNumber: { color: colors.goldInk, letterSpacing: 1 },

  stepsCard: { gap: spacing.md },
  step: { flexDirection: 'row', gap: spacing.md },
  stepRail: { alignItems: 'center', width: 32 },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  stepNumberText: { color: colors.flame2, fontWeight: '700', fontSize: 14 },
  stepLine: { flex: 1, width: 1, backgroundColor: colors.line, marginTop: 4 },
  stepText: { flex: 1, gap: 2, paddingBottom: spacing.sm },

  actionCard: { gap: spacing.sm, marginTop: spacing.lg },
  actionButton: { marginTop: spacing.xs },
  authNote: { color: colors.mute, marginTop: spacing.xs },

  footnote: { marginTop: spacing.xl, textAlign: 'center', lineHeight: 24 },
  siteButton: { marginTop: spacing.sm },
});
