/**
 * Testimony — consent, scope and a draft you can prepare on the phone.
 * Official submission happens on the website: the public API is read-only,
 * so nothing here pretends to send a testimony to the register.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  Chip,
  Divider,
  Field,
  Icon,
  PageHeader,
  Screen,
  SectionTitle,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { SITE_BASE } from '../lib/api';
import { storage } from '../lib/storage';
import { scopeLabel } from '../lib/strings';
import { useLocale } from '../lib/locale';
import { formatShortDate } from '../lib/format';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';

type TestifyRoute = RouteProp<RootStackParamList, 'Testify'>;

type Scope = 'public' | 'researchers' | 'archive';

type Draft = {
  martyrName: string;
  text: string;
  relation: string;
  savedAt: string;
};

const DRAFT_KEY = 'testimony-draft';
const SCOPES: Scope[] = ['public', 'researchers', 'archive'];

export default function TestifyScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<TestifyRoute>();
  const { locale } = useLocale();

  const [martyrName, setMartyrName] = useState(route.params?.martyrName ?? '');
  const [text, setText] = useState('');
  const [relation, setRelation] = useState('');
  const [scope, setScope] = useState<Scope>('public');
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    void storage.get<Draft>(DRAFT_KEY).then((draft) => {
      if (!draft) return;
      setMartyrName(draft.martyrName);
      setText(draft.text);
      setRelation(draft.relation);
      setSavedAt(draft.savedAt);
    });
  }, []);

  const saveDraft = useCallback(async () => {
    const draft: Draft = {
      martyrName: martyrName.trim(),
      text: text.trim(),
      relation: relation.trim(),
      savedAt: new Date().toISOString(),
    };
    await storage.set(DRAFT_KEY, draft);
    setSavedAt(draft.savedAt);
  }, [martyrName, relation, text]);

  const shareDraft = useCallback(async () => {
    const lines = [
      'مسوّدة شهادة — منصّة أثر',
      martyrName.trim() ? `الشهيد: ${martyrName.trim()}` : '',
      relation.trim() ? `صلة القريب: ${relation.trim()}` : '',
      `نطاق الموافقة: ${scopeLabel(locale, scope)}`,
      '',
      text.trim(),
    ].filter(Boolean);
    await Share.share({ message: lines.join('\n') });
  }, [martyrName, relation, scope, text]);

  const canSave = text.trim().length > 0 && consent;

  return (
    <Screen
      header={
        <PageHeader
          title="شارك شهادة"
          eyebrow="للعائلات"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        إن كنت من عائلة الشهيد أو من أقاربه، يمكنك تحضير شهادتك هنا ثم إرسالها عبر النموذج
        الرسمي. لا يُنشر أيّ نصّ قبل مراجعة المؤسسة وموافقتك الصريحة.
      </Text>

      <Card style={styles.noticeCard}>
        <View style={styles.noticeHead}>
          <Icon name="info" size={16} color={colors.flame2} />
          <Text variant="title" style={styles.noticeTitle}>
            الإرسال يتم على الموقع
          </Text>
        </View>
        <Text variant="bodySm" style={styles.noticeBody}>
          واجهة أثر المفتوحة للقراءة فقط، ولا تستقبل شهادات. حضّر النصّ هنا، ثم أرسله من
          النموذج الرسمي ليحصل على رمز تتبّع.
        </Text>
        <Button
          label="فتح النموذج الرسمي"
          icon="external"
          fullWidth
          onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/testify`)}
          style={styles.noticeButton}
        />
      </Card>

      <SectionTitle title="مسوّدة الشهادة" hint="تُحفظ على جهازك فقط" />

      <Card style={styles.formCard}>
        <Field
          label="اسم الشهيد"
          value={martyrName}
          onChangeText={setMartyrName}
          placeholder="الاسم كما في السجل"
          help={route.params?.martyrId ? `الرقم: ${route.params.martyrId}` : undefined}
        />

        <Field
          label="صلتك بالشهيد"
          value={relation}
          onChangeText={setRelation}
          placeholder="الأم، الأب، الأخ، الصديق…"
        />

        <Field
          label="نصّ الشهادة"
          value={text}
          onChangeText={setText}
          placeholder="اكتب ما تريد أن يبقى…"
          multiline
          numberOfLines={6}
          maxLength={4000}
          style={styles.textArea}
          help={`${text.length}/4000`}
        />

        {savedAt ? (
          <Text variant="caption" style={styles.savedLine}>
            آخر حفظ: {formatShortDate(savedAt)}
          </Text>
        ) : null}

        <View style={styles.draftActions}>
          <Button
            label="حفظ المسوّدة"
            variant="ghost"
            onPress={() => void saveDraft()}
            disabled={text.trim().length === 0}
            style={styles.draftButton}
          />
          <Button
            label="مشاركة"
            variant="ghost"
            icon="share"
            onPress={() => void shareDraft()}
            disabled={text.trim().length === 0}
            style={styles.draftButton}
          />
        </View>
      </Card>

      <SectionTitle title="نطاق الموافقة" hint="تختاره بنفسك، ويمكنك سحبه في أيّ وقت" />
      <View style={styles.scopeRow}>
        {SCOPES.map((item) => (
          <Chip
            key={item}
            label={scopeLabel(locale, item)}
            active={scope === item}
            onPress={() => setScope(item)}
          />
        ))}
      </View>

      <Card style={styles.consentCard}>
        <Text variant="body" style={styles.consentTitle}>
          إقرار الموافقة
        </Text>
        <Text variant="bodySm" style={styles.consentText}>
          أُقرّ بأنّني من عائلة الشهيد أو من أقاربه، وأوافق صراحةً على أن تحفظ مؤسسة فداء هذه
          الشهادة وتستعملها في حدود النطاق المختار. وأعلم أنّ لي أن أسحب موافقتي في أيّ وقت.
        </Text>
        <Button
          label={consent ? '✓ تمّ الإقرار' : 'أُقرّ بذلك'}
          variant={consent ? 'ghost' : 'outline'}
          fullWidth
          onPress={() => setConsent((value) => !value)}
        />
        {!consent && text.trim().length > 0 ? (
          <Text variant="caption" style={styles.consentHint}>
            الإقرار ضروري قبل حفظ المسوّدة.
          </Text>
        ) : null}
      </Card>

      <Button
        label="متابعة شهادة"
        variant="ghost"
        fullWidth
        onPress={() => navigation.navigate('Track')}
        disabled={!canSave}
        style={styles.trackButton}
      />

      <InfoNote>
        <Text variant="caption">
          بيانات الاتصال لا تُنشر أبداً. تُحذف بيانات الموقع الجغرافي من الصور تلقائياً عند
          الإرسال، ويمكن سحب الموافقة من صفحة المتابعة.
        </Text>
      </InfoNote>

      <Divider />
      <Text variant="bodySm" style={styles.footerNote}>
        للحالات العاجلة أو لتصحيح معطيات ملفّ، تواصل مع المؤسسة عبر الموقع الرسمي للمنصّة.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  noticeCard: {
    backgroundColor: colors.soft,
    borderColor: colors.line,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  noticeHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  noticeTitle: { color: colors.ink, flex: 1 },
  noticeBody: { color: colors.ink2, lineHeight: 20 },
  noticeButton: { marginTop: spacing.sm },

  formCard: { gap: spacing.sm },
  textArea: { minHeight: 130, textAlignVertical: 'top' },
  savedLine: { color: colors.ok },
  draftActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  draftButton: { flex: 1 },

  scopeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  consentCard: {
    gap: spacing.md,
    backgroundColor: colors.panel,
    borderColor: colors.line,
  },
  consentTitle: { fontWeight: '700', color: colors.ink },
  consentText: { lineHeight: 21 },
  consentHint: { color: colors.warn },
  trackButton: { marginTop: spacing.lg },
  footerNote: { textAlign: 'center', color: colors.mute },
});
