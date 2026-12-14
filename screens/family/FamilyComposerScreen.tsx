/**
 * Story composer — private by construction.
 *
 * There is deliberately no public audience here: the audience choice is between
 * verified members and one joined group. Publishing to the public archive is a
 * different journey with its own consent and institutional review.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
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
import { storage } from '../../lib/storage';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { formatWhen } from '../../features/family-community/utils';
import { isFamilyApiError } from '../../features/family-community/mock';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  InlineError,
  PrivateHeader,
  SectionLabel,
  ToggleRow,
  UserText,
} from '../../features/family-community/components/primitives';
import type { FamilyAudienceType } from '../../features/family-community/types';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';
import { useRoute, type RouteProp } from '@react-navigation/native';

type ComposerRoute = RouteProp<RootStackParamList, 'FamilyComposer'>;

type Draft = {
  body: string;
  title: string;
  contentNote: string;
  audience: FamilyAudienceType;
  groupId: string;
  savedAt: string;
};

const DRAFT_KEY = 'family-story-draft-v1';
const MAX_BODY = 4000;

export default function FamilyComposerScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<ComposerRoute>();
  const { snapshot, createPost } = useFamily();
  const { locale } = useLocale();

  const joinedGroups = useMemo(
    () => (snapshot?.groups ?? []).filter((group) => group.joinStatus === 'joined'),
    [snapshot?.groups],
  );

  const [body, setBody] = useState('');
  const [title, setTitle] = useState('');
  const [contentNote, setContentNote] = useState('');
  const [audience, setAudience] = useState<FamilyAudienceType>(
    route.params?.groupId ? 'group' : 'verified_community',
  );
  const [groupId, setGroupId] = useState(route.params?.groupId ?? joinedGroups[0]?.id ?? '');
  const [consent, setConsent] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    void storage.get<Draft>(DRAFT_KEY).then((draft) => {
      if (!draft || loaded.current) return;
      loaded.current = true;
      setBody(draft.body ?? '');
      setTitle(draft.title ?? '');
      setContentNote(draft.contentNote ?? '');
      setAudience(draft.audience === 'group' && joinedGroups.length ? 'group' : 'verified_community');
      setGroupId(draft.groupId || joinedGroups[0]?.id || '');
      setSavedAt(draft.savedAt ?? null);
    });
  }, [joinedGroups]);

  const saveDraft = async (quiet = false) => {
    const draft: Draft = {
      body,
      title,
      contentNote,
      audience,
      groupId,
      savedAt: new Date().toISOString(),
    };
    await storage.set(DRAFT_KEY, draft);
    setSavedAt(draft.savedAt);
    if (!quiet) {
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ حفظ المسوّدة على هذا الجهاز.', locale),
      );
    }
  };

  const clearDraft = async () => {
    await storage.remove(DRAFT_KEY);
    setSavedAt(null);
  };

  const valid = body.trim().length >= 10 && consent && (audience === 'verified_community' || !!groupId);
  const offline = snapshot?.network === 'offline';

  const submit = async () => {
    setError(null);
    if (!valid) {
      setError(
        translate('اكتب عشر كلمات على الأقل، وأكمل الاختيار والإقرار قبل الإرسال.', locale),
      );
      return;
    }
    setBusy(true);
    try {
      await createPost({
        body: body.trim(),
        title: title.trim() || undefined,
        contentNote: contentNote.trim() || undefined,
        audienceType: audience,
        groupId: audience === 'group' ? groupId : undefined,
        clientRequestId: `story-${Date.now().toString(36)}`,
      });
      await clearDraft();
      setPublished(true);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ إرسال المشاركة للمراجعة داخل المساحة الخاصة.', locale),
      );
    } catch (caught) {
      const message = isFamilyApiError(caught, 'OFFLINE')
        ? translate('أنت غير متصل. لم تُرسل المشاركة، ونصّك محفوظ هنا.', locale)
        : translate('تعذّر إرسال المشاركة. نصّك لم يُفقد. أعد المحاولة.', locale);
      setError(message);
      await saveDraft(true);
    } finally {
      setBusy(false);
    }
  };

  if (published) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="تمّ الإرسال للمراجعة"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.navigate('FamilySpace', { tab: 'community' })}
          />
        }
      >
        <ArchPanel arch style={styles.success}>
          <View style={styles.successIcon}>
            <Icon name="check" size={24} color={colors.ok} />
          </View>
          <Text variant="h3">وصلت مشاركتك</Text>
          <Text variant="body">
            ستراجعها المشرفات قبل اعتمادها داخل الجمهور الذي اخترته. لا تظهر للزوار
            ولا في صفحات الشهداء، وليست شهادة رسمية في السجل العام.
          </Text>
          <Badge label="قيد المراجعة" tone="gold" />
          <Button
            label="العودة إلى المجتمع"
            fullWidth
            onPress={() => navigation.navigate('FamilySpace', { tab: 'community' })}
          />
          <Button
            label="كتابة ذكرى أخرى"
            variant="ghost"
            fullWidth
            onPress={() => {
              setPublished(false);
              setBody('');
              setTitle('');
              setContentNote('');
              setConsent(false);
              setSavedAt(null);
            }}
          />
        </ArchPanel>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <PrivateHeader
          title="شارك ذكرى"
          eyebrow="مساحة العائلات"
          subtitle="خاص — لا يظهر للزوار"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        اكتب ما تريد أن يبقى بين العائلات. لا تُترجم النصوص آلياً ولا يُعاد كتابتها.
        يمكنك استخدام العربية أو الدارجة أو الفرنسية أو الإنجليزية.
      </Text>

      <SectionLabel hint="لا يوجد خيار نشر عام في هذه الشاشة.">من يقرأ هذه المشاركة؟</SectionLabel>
      <View style={styles.audienceList}>
        <AudienceOption
          icon="shield"
          title="المجتمع الموثّق"
          body="كل الأعضاء الذين تحقّقت المؤسسة من صلتهم."
          selected={audience === 'verified_community'}
          onPress={() => setAudience('verified_community')}
        />
        <AudienceOption
          icon="users"
          title="مجموعة محدّدة"
          body={
            joinedGroups.length
              ? 'فقط أعضاء المجموعة التي تختارها.'
              : 'لا توجد مجموعة انضممت إليها بعد.'
          }
          selected={audience === 'group'}
          disabled={joinedGroups.length === 0}
          onPress={() => setAudience('group')}
        />
      </View>

      {audience === 'group' ? (
        <View style={styles.groupRow}>
          {joinedGroups.map((group) => (
            <Chip
              key={group.id}
              label={group.name}
              active={groupId === group.id}
              onPress={() => setGroupId(group.id)}
            />
          ))}
        </View>
      ) : null}

      <Card style={styles.privacyStrip}>
        <Icon name="lock" size={15} color={colors.flame2} />
        <Text variant="bodySm" style={styles.privacyStripText}>
          لن تظهر هذه المشاركة للزوار ولا في سجل الشهداء العام.
        </Text>
      </Card>

      <SectionLabel>النصّ</SectionLabel>
      <Field
        label="عنوان اختياري"
        value={title}
        onChangeText={setTitle}
        maxLength={90}
        placeholder="عنوان قصير، إن أردت"
      />
      <Field
        label="الذكرى"
        value={body}
        onChangeText={setBody}
        placeholder="اكتب ما تريد أن يبقى…"
        multiline
        numberOfLines={7}
        maxLength={MAX_BODY}
        style={styles.textArea}
        help={`${body.length}/${MAX_BODY}`}
      />
      <Field
        label="ملاحظة محتوى (اختياري)"
        value={contentNote}
        onChangeText={setContentNote}
        maxLength={160}
        placeholder="مثال: حديث عن الفقد قد يكون صعباً."
        help="تظهر قبل النصّ لمساعدة من يفضّل القراءة بحذر."
      />

      <Card style={styles.attachments}>
        <View style={styles.attachmentsHead}>
          <Icon name="image" size={16} color={colors.mute} />
          <Text variant="title" style={styles.attachmentsTitle}>
            الصور والمرفقات
          </Text>
          <Badge label="غير مفعّلة بعد" tone="neutral" />
        </View>
        <Text variant="bodySm">
          لا يمكن إضافة صور في هذه المرحلة. عند تفعيلها ستُعرض الأنواع والأحجام
          المسموحة قبل الاختيار، وتُزال بيانات الموقع الجغرافي من الصور.
        </Text>
      </Card>

      <Card style={styles.consentCard}>
        <ToggleRow
          label="أفهم أنّ هذه مشاركة خاصة"
          hint="أُقرّ بأنّها لا تُنشر في السجل العام، وأنّها تخضع لقواعد المجتمع والمراجعة."
          value={consent}
          onPress={() => setConsent((value) => !value)}
        />
        {error ? <InlineError message={error} /> : null}
        <Button
          label="إرسال للمراجعة"
          fullWidth
          loading={busy}
          disabled={!valid || offline}
          onPress={() => void submit()}
          style={styles.submit}
        />
        {offline ? (
          <Text variant="bodySm" style={styles.offline}>
            لا يمكن الإرسال دون اتصال. يمكنك حفظ المسوّدة والعودة لاحقاً.
          </Text>
        ) : null}
      </Card>

      <View style={styles.draftRow}>
        <Button
          label="حفظ المسوّدة"
          variant="ghost"
          onPress={() => void saveDraft()}
          disabled={body.trim().length === 0}
          style={styles.draftButton}
        />
        <Text variant="bodySm" style={styles.draftNote}>
          {savedAt
            ? translate('آخر حفظ: {date}', locale, { date: formatWhen(savedAt, locale) })
            : 'تُحفظ المسوّدة على هذا الجهاز فقط.'}
        </Text>
      </View>

      <InfoNote>
        <Text variant="bodySm">
          لا يمكن اختيار جمهور عام من هنا. إن أردت لاحقاً اقتراح هذه الذكرى للأرشيف
          العام، فهناك مسار منفصل يوضّح ما سيُنشر ومن سيظهر اسمه ويطلب موافقة صريحة
          ومراجعة المؤسسة.
        </Text>
      </InfoNote>
      <UserText variant="bodySm" style={styles.foot}>
        كل ما تكتبه يبقى ملكك. يمكنك حذف مشاركتك من صفحتها بعد النشر.
      </UserText>
    </Screen>
  );
}

function AudienceOption({
  icon,
  title,
  body,
  selected,
  disabled = false,
  onPress,
}: {
  icon: string;
  title: string;
  body: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      label={title}
      variant={selected ? 'primary' : 'ghost'}
      icon={icon}
      fullWidth
      disabled={disabled}
      onPress={onPress}
      style={styles.audienceButton}
    />
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  audienceList: { gap: spacing.sm },
  audienceButton: { justifyContent: 'flex-start', minHeight: 54 },
  groupRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },

  privacyStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.soft,
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  privacyStripText: { flex: 1, color: colors.ink2 },

  textArea: { minHeight: 150, textAlignVertical: 'top' },

  attachments: { gap: spacing.xs, marginBottom: spacing.md },
  attachmentsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  attachmentsTitle: { flex: 1, minWidth: 120 },

  consentCard: { gap: spacing.sm },
  submit: { marginTop: spacing.xs },
  offline: { color: colors.warn },

  draftRow: { gap: spacing.xs, marginTop: spacing.md },
  draftButton: { alignSelf: 'flex-start' },
  draftNote: { color: colors.mute },

  success: { gap: spacing.md, marginTop: spacing.md },
  successIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.bgOk,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foot: { marginTop: spacing.md, textAlign: 'center' },
});
