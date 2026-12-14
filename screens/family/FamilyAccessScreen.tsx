/**
 * Family verification request and status.
 *
 * The form asks only what the institution needs to establish eligibility. It
 * never invents an instant approval: the result of submitting is a pending
 * request with a reference and a manual review explanation.
 */

import React, { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Linking, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Chip,
  Field,
  Icon,
  KeyValue,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { SITE_BASE } from '../../lib/api';
import { relationLabel, type RelationKey } from '../../lib/strings';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { formatShortDate } from '../../lib/format';
import { useAppNavigation } from '../../navigation/types';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  DemoPanel,
  InlineError,
  PrivateHeader,
  SectionLabel,
  ToggleRow,
  UserText,
} from '../../features/family-community/components/primitives';
import { isFamilyApiError } from '../../features/family-community/mock';

const RELATIONS: RelationKey[] = [
  'mother',
  'father',
  'sibling',
  'spouse',
  'child',
  'relative',
  'friend',
  'other',
];

function isRelationKey(value: string | undefined): value is RelationKey {
  return !!value && (RELATIONS as string[]).includes(value);
}

export default function FamilyAccessScreen() {
  const navigation = useAppNavigation();
  const { snapshot, requestAccess, respondToInformation, signIn } = useFamily();
  const { locale } = useLocale();
  const access = snapshot?.access;
  const status = access?.status ?? 'not_authenticated';

  const [relation, setRelation] = useState<RelationKey | null>(null);
  const [note, setNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const saved = access?.request?.relationshipType;
    if (isRelationKey(saved)) setRelation(saved);
    if (access?.request?.note) setNote(access.request.note);
  }, [access?.request?.relationshipType, access?.request?.note]);

  const editing = status === 'needs_information';
  const showForm = status === 'not_started' || editing;

  const relationText = useMemo(
    () => (relation ? relationLabel(locale, relation) : ''),
    [locale, relation],
  );

  const offline = snapshot?.network === 'offline';

  const submit = async () => {
    setError(null);
    if (!relation) {
      setError(translate('اختر صلة القرابة أولاً.', locale));
      return;
    }
    if (!consent) {
      setError(translate('الإقرار ضروري قبل إرسال الطلب.', locale));
      return;
    }
    setBusy(true);
    try {
      if (editing) {
        await respondToInformation({ relationshipType: relation, note: note.trim() || undefined });
      } else {
        await requestAccess({ relationshipType: relation, note: note.trim() || undefined });
      }
      setConsent(false);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ إرسال الطلب. سيراجعه فريق المؤسسة يدوياً.', locale),
      );
    } catch (caught) {
      setError(
        isFamilyApiError(caught, 'OFFLINE')
          ? translate('أنت غير متصل. أعد المحاولة عند عودة الشبكة.', locale)
          : translate('تعذّر إرسال الطلب. تحقّق من المعلومات وأعد المحاولة.', locale),
      );
    } finally {
      setBusy(false);
    }
  };

  const request = access?.request;
  const title = showForm
    ? editing
      ? 'توضيح إضافي'
      : 'طلب الانضمام'
    : 'حالة الطلب';

  return (
    <Screen
      header={
        <PrivateHeader
          title={title}
          eyebrow="مساحة العائلات — التحقّق"
          onBack={() => navigation.goBack()}
        />
      }
    >
      {status === 'not_authenticated' ? (
        <ArchPanel arch style={styles.panel}>
          <Text variant="h3">سجّل الدخول أولاً</Text>
          <Text variant="body">
            يُستخدم حساب الموقع الرسمي نفسه. بعد الدخول يمكنك إرسال طلب انضمام قصير،
            ثم متابعة حالته من هنا.
          </Text>
          <Button
            label="تسجيل الدخول"
            fullWidth
            onPress={() => {
              void signIn().then(() => {
                void AccessibilityInfo.announceForAccessibility(
                  translate('تمّ تسجيل الدخول.', locale),
                );
              });
            }}
          />
          <Button
            label="الرجوع إلى المساحة التعريفية"
            variant="ghost"
            fullWidth
            onPress={() => navigation.navigate('FamilyGate')}
          />
        </ArchPanel>
      ) : null}

      {showForm ? (
        <>
          <Text variant="body" style={styles.lede}>
            {editing
              ? 'طلبت المؤسسة توضيحاً قبل المتابعة. عدّل الصلة أو أضف ما يساعد على التحقّق، ثم أعد الإرسال.'
              : 'طلب واحد يكفي. نطلب الحدّ الأدنى من المعلومات، وتراجع المؤسسة الطلب يدوياً. لا تُمنح العضوية تلقائياً.'}
          </Text>

          {editing && request?.reviewerNote ? (
            <Card style={styles.reviewerCard}>
              <View style={styles.reviewerHead}>
                <Icon name="info" size={15} color={colors.goldInk} />
                <Text variant="label" style={styles.reviewerLabel}>
                  ملاحظة المراجعة
                </Text>
              </View>
              <UserText variant="body">{request.reviewerNote}</UserText>
            </Card>
          ) : null}

          <SectionLabel hint="اختر الأقرب. يمكنك التوضيح في الحقل التالي.">
            صلتك بالشهيد
          </SectionLabel>
          <View style={styles.chipRow}>
            {RELATIONS.map((item) => (
              <Chip
                key={item}
                label={relationLabel(locale, item)}
                active={relation === item}
                onPress={() => setRelation(item)}
              />
            ))}
          </View>

          <Field
            label="توضيح اختياري"
            value={note}
            onChangeText={setNote}
            placeholder="ما يساعد المؤسسة على فهم الصلة، دون بيانات حسّاسة."
            multiline
            numberOfLines={4}
            maxLength={600}
            style={styles.textArea}
            help={`${note.length}/600`}
          />

          <Card style={styles.privacyCard}>
            <Text variant="title">ما نطلبه وما لا نطلبه</Text>
            <KeyValue label="مطلوب" value="صلة القرابة، وإقرارك." />
            <KeyValue label="اختياري" value="توضيح قصير." />
            <KeyValue label="لا نطلبه هنا" value="صورة بطاقة هوية، عنوان، رقم هاتف، أو وثائق." />
            <Text variant="bodySm" style={styles.privacyNote}>
              تحدّد المؤسسة طريقة التحقّق وما يُحفظ، وتتواصل معك عند الحاجة. لا تُرسل
              وثائق عبر هذه الواجهة.
            </Text>
          </Card>

          <Card style={styles.consentCard}>
            <ToggleRow
              label="أُقرّ بأنّ المعلومات صحيحة"
              hint="وأعلم أنّ العضوية لا تُمنح تلقائياً وأنّ للمؤسسة أن تطلب توضيحاً."
              value={consent}
              onPress={() => setConsent((value) => !value)}
            />
            {error ? <InlineError message={error} /> : null}
            <Button
              label={editing ? 'إعادة إرسال الطلب' : 'إرسال الطلب'}
              fullWidth
              loading={busy}
              disabled={!relation || !consent || offline}
              onPress={() => void submit()}
              style={styles.submit}
            />
            {offline ? (
              <Text variant="bodySm" style={styles.offlineNote}>
                لا يمكن إرسال طلب جديد دون اتصال. لن يُفقد ما كتبته في هذه الشاشة.
              </Text>
            ) : null}
          </Card>
        </>
      ) : null}

      {status === 'pending_review' && request ? (
        <>
          <ArchPanel arch style={styles.panel}>
            <View style={styles.statusHead}>
              <View style={styles.statusIcon}>
                <Icon name="calendar" size={20} color={colors.goldInk} />
              </View>
              <View style={styles.statusHeadText}>
                <Text variant="h3">طلبك قيد المراجعة</Text>
                <Text variant="bodySm">
                  وصل الطلب، وينتظر مراجعة يدوية من فريق المؤسسة.
                </Text>
              </View>
            </View>
            <Badge label="قيد المراجعة" tone="gold" />
            <View style={styles.reference}>
              <KeyValue label="المرجع" value={request.reference} />
              <KeyValue
                label="تاريخ الإرسال"
                value={formatShortDate(request.submittedAt)}
              />
              <KeyValue label="صلة القرابة" value={relationLabel(locale, request.relationshipType)} />
            </View>
          </ArchPanel>

          <SectionLabel>ما يحدث الآن</SectionLabel>
          <Card style={styles.stepsCard}>
            {[
              ['تمّ الإرسال', 'استلمنا الطلب ومرجعه.', true],
              ['مراجعة المؤسسة', 'مراجعة يدوية للصلة، وقد تُطلب معلومات إضافية.', false],
              ['القرار', 'تصبح العضوية فعّالة من جهة الخادم بعد الموافقة فقط.', false],
            ].map(([stepTitle, stepBody, done], index, list) => (
              <View key={String(stepTitle)} style={styles.step}>
                <View style={styles.stepRail}>
                  <View style={[styles.stepDot, done && styles.stepDotDone]}>
                    {done ? <Icon name="check" size={12} color={colors.onFlame} /> : null}
                  </View>
                  {index < list.length - 1 ? <View style={styles.stepLine} /> : null}
                </View>
                <View style={styles.stepText}>
                  <Text variant="title">{String(stepTitle)}</Text>
                  <Text variant="bodySm">{String(stepBody)}</Text>
                </View>
              </View>
            ))}
          </Card>
          <InfoNote>
            <Text variant="bodySm">
              لا يظهر أيّ محتوى خاص قبل الموافقة. يمكنك إغلاق التطبيق والعودة إلى هذه
              الشاشة لاحقاً لمتابعة الحالة.
            </Text>
          </InfoNote>
        </>
      ) : null}

      {status === 'approved' ? (
        <ArchPanel arch style={styles.panel}>
          <Badge label="موثّق" tone="ok" />
          <Text variant="h3">العضوية فعّالة</Text>
          <Text variant="body">
            تمّ التحقّق من صلتك. تذكّر أنّ ما تكتبه في المساحة الخاصة لا يُنشر في السجل
            العام إلا بموافقة منفصلة.
          </Text>
          <Button
            label="الدخول إلى المساحة"
            fullWidth
            onPress={() => navigation.navigate('FamilySpace', { tab: 'community' })}
          />
        </ArchPanel>
      ) : null}

      {status === 'rejected' || status === 'suspended' || status === 'revoked' ? (
        <ArchPanel arch style={styles.panel}>
          <Badge
            label={status === 'rejected' ? 'مرفوض' : status === 'suspended' ? 'موقوف' : 'منتهٍ'}
            tone="flame"
          />
          <Text variant="h3">
            {status === 'rejected'
              ? 'لم تتمّ الموافقة على الطلب'
              : status === 'suspended'
                ? 'العضوية موقوفة مؤقّتاً'
                : 'انتهت العضوية'}
          </Text>
          {request?.reviewerNote ? (
            <UserText variant="body">{request.reviewerNote}</UserText>
          ) : (
            <Text variant="body">
              لا يظهر أيّ محتوى خاص في هذه الحالة. يمكنك التواصل مع المؤسسة لمعرفة
              السبب أو لطلب مراجعة.
            </Text>
          )}
          <Button
            label="التواصل مع المؤسسة"
            variant="outline"
            fullWidth
            onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/about`)}
          />
          <Button
            label="الرجوع إلى المساحة التعريفية"
            variant="ghost"
            fullWidth
            onPress={() => navigation.navigate('FamilyGate')}
          />
        </ArchPanel>
      ) : null}

      <Text variant="bodySm" style={styles.footnote}>
        {relationText
          ? `صلتك المختارة: ${relationText}. يمكنك تغييرها قبل الإرسال.`
          : 'لا تُشارك هذه الشاشة أيّ معلومة مع أعضاء آخرين.'}
      </Text>

      <DemoPanel />
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: { gap: spacing.md, marginBottom: spacing.sm },
  lede: { marginBottom: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  textArea: { minHeight: 110, textAlignVertical: 'top' },
  privacyCard: { gap: 0, marginBottom: spacing.md },
  privacyNote: { marginTop: spacing.sm },
  consentCard: { gap: spacing.sm },
  submit: { marginTop: spacing.xs },
  offlineNote: { color: colors.warn },

  reviewerCard: { gap: spacing.sm, borderColor: colors.gold, backgroundColor: colors.goldSoft },
  reviewerHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  reviewerLabel: { color: colors.goldInk },

  statusHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusHeadText: { flex: 1, gap: 2 },
  reference: { gap: 0, marginTop: spacing.xs },

  stepsCard: { gap: spacing.md },
  step: { flexDirection: 'row', gap: spacing.md },
  stepRail: { alignItems: 'center', width: 26 },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepDotDone: { backgroundColor: colors.flame, borderColor: colors.flame },
  stepLine: { flex: 1, width: 1, backgroundColor: colors.line, marginTop: 4 },
  stepText: { flex: 1, gap: 2, paddingBottom: spacing.sm },

  footnote: { marginTop: spacing.lg, textAlign: 'center' },
});
