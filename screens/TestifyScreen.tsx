/**
 * Public text testimony form with the official web upload form for other media.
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
import { publicWrite } from '../lib/public-write';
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
const RELATIONS = {
  mother: ['الأم','Mère','Mother'], father: ['الأب','Père','Father'], sibling: ['أخ أو أخت','Frère ou sœur','Sibling'],
  spouse: ['الزوج أو الزوجة','Conjoint','Spouse'], child: ['ابن أو ابنة','Enfant','Child'],
  relative: ['قريب','Proche','Relative'], friend: ['صديق','Ami','Friend'], other: ['صلة أخرى','Autre lien','Other'],
} as const;

export default function TestifyScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<TestifyRoute>();
  const { locale } = useLocale();

  const [martyrName, setMartyrName] = useState(route.params?.martyrName ?? '');
  const [text, setText] = useState('');
  const [relation, setRelation] = useState('');
  const [scope, setScope] = useState<Scope>('archive');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');
  const [notice, setNotice] = useState('');
  const t = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];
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

  const canSend = consent && text.trim().length >= 10 && name.trim().length >= 2 && contact.trim().length >= 5 &&
    (martyrName.trim().length >= 3 || !!route.params?.martyrId) && Object.hasOwn(RELATIONS, relation);
  async function submit() {
    if (!canSend || busy || trackingCode) return;
    setNotice('');
    setBusy(true);
    try {
      const body = new FormData();
      const fields = { kind: 'text', martyrId: route.params?.martyrId ?? '', martyrNameHint: martyrName,
        body: text, authorName: name, contact, relation, consent: 'yes', scope, locale };
      for (const [key, value] of Object.entries(fields)) body.append(key, value);
      const result = await publicWrite<{ ok: boolean; trackingCode: string }>('/api/testimonies', body);
      if (!result.ok || !result.trackingCode) throw Error('submission');
      setTrackingCode(result.trackingCode);
      setContact('');
      setText('');
      setConsent(false);
      await storage.remove(DRAFT_KEY);
      setSavedAt(null);
    } catch {
      setNotice(t('تعذّر تأكيد الإرسال. تحقّق من البيانات والاتصال.', 'Envoi non confirmé. Vérifiez les informations et la connexion.', 'Submission could not be confirmed. Check your details and connection.'));
    } finally { setBusy(false); }
  }

  return (
    <Screen
      header={
        <PageHeader
          title="شارك شهادة"
          eyebrow={t('السجل العام', 'Registre public', 'Public register')}
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        {t('يمكنك إرسال شهادة مكتوبة. تراجع المؤسسة الشهادة وتحترم نطاق موافقتك.',
          'Vous pouvez envoyer un témoignage écrit. La Fondation le vérifie et respecte votre choix de diffusion.',
          'You can send a written testimony. The Foundation reviews it and respects your sharing choice.')}
      </Text>

      <Card style={styles.noticeCard}>
        <View style={styles.noticeHead}>
          <Icon name="info" size={16} color={colors.flame2} />
          <Text variant="title" style={styles.noticeTitle}>
            {t('إضافة صور أو تسجيلات', 'Ajouter des photos ou des enregistrements', 'Add photos or recordings')}
          </Text>
        </View>
        <Text variant="bodySm" style={styles.noticeBody}>
          {t('استخدم النموذج الرسمي للصور والصوت والفيديو والمستندات.', 'Utilisez le formulaire officiel pour les photos, sons, vidéos et documents.', 'Use the official form for photos, audio, video, and documents.')}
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

        <Field label={t('اسمك','Votre nom','Your name')} value={name} onChangeText={setName} maxLength={120} />
        <Field label={t('رقم هاتف أو بريد للتواصل','Votre téléphone ou e-mail','Phone or email for contact')}
          value={contact} onChangeText={setContact} maxLength={160} autoCapitalize="none" />
        <Text>{t('صلتك بالشهيد','Votre lien avec le martyr','Your relationship')}</Text>
        <View style={styles.scopeRow}>{Object.entries(RELATIONS).map(([key, label]) =>
          <Chip key={key} label={t(label[0], label[1], label[2])} active={relation === key} onPress={() => setRelation(key)}/>)}</View>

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
          {t('أوافق على أن تحفظ مؤسسة فداء هذه الشهادة وتستعملها ضمن النطاق المختار. يمكنني سحب الموافقة.',
            'J’accepte la conservation et l’utilisation du témoignage dans le cadre choisi. Je peux retirer mon consentement.',
            'I agree that Fondation Fidaa may retain and use this testimony within the selected scope. I can withdraw my consent.')}
        </Text>
        <Button
          label={consent ? '✓ تمّ الإقرار' : 'أُقرّ بذلك'}
          variant={consent ? 'ghost' : 'outline'}
          fullWidth
          onPress={() => setConsent((value) => !value)}
        />
        {!consent && text.trim().length > 0 ? (
          <Text variant="caption" style={styles.consentHint}>
            {t('الموافقة مطلوبة قبل الإرسال.', 'Le consentement est requis avant l’envoi.', 'Consent is required before submission.')}
          </Text>
        ) : null}
      </Card>
      {trackingCode ? <Card><Text>{t('تم الاستلام. احفظ رمز التتبّع.', 'Témoignage reçu. Conservez le code de suivi.', 'Testimony received. Save your tracking code.')}</Text>
        <Text selectable>{trackingCode}</Text></Card> :
        <Button label={t('إرسال الشهادة المكتوبة', 'Envoyer le témoignage écrit', 'Submit written testimony')}
          disabled={!canSend || busy} onPress={() => void submit()} />}
      {!!notice && <Text accessibilityRole="alert">{notice}</Text>}

      <Button
        label="متابعة شهادة"
        variant="ghost"
        fullWidth
        onPress={() => navigation.navigate('Track')}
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
