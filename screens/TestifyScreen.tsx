/**
 * Public testimony form: written text, photo, audio, video or document. The
 * website's form remains available for recording on the spot and larger videos.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import {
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
import { colors, spacing } from '../lib/design-tokens';
import { SITE_BASE } from '../lib/api';
import { publicWrite, WriteError } from '../lib/public-write';
import { storage } from '../lib/storage';
import { relationLabel, scopeLabel } from '../lib/strings';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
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

const MB = 1024 * 1024;
/** Accepted files and sizes: the server checks both again. Its video limit is higher; a phone sends less. */
const KINDS = {
  text: { label: 'نصّ مكتوب' },
  photo: { label: 'صورة', types: ['image/jpeg', 'image/png', 'image/webp'], max: 12 * MB },
  audio: { label: 'تسجيل صوتي', types: ['audio/*'], max: 40 * MB },
  video: { label: 'فيديو', types: ['video/mp4', 'video/quicktime', 'video/webm'], max: 60 * MB },
  document: { label: 'وثيقة', types: ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'], max: 15 * MB },
} satisfies Record<string, { label: string; types?: string[]; max?: number }>;
type Kind = keyof typeof KINDS;
/** A recording needs a written text beside it, for people who cannot hear it. */
const needsText = (kind: Kind) => kind === 'text' || kind === 'audio' || kind === 'video';
const isKind = (key: string): key is Kind => key in KINDS;

/** Removes the app's own copy of a picked file; the original is never touched. */
function dropCopy(file: File | null) {
  try {
    if (file?.exists) file.delete();
  } catch {
    // The system empties the cache folder by itself.
  }
}

const DRAFT_KEY = 'testimony-draft';
const SCOPES: Scope[] = ['public', 'researchers', 'archive'];
/** What the visitor can do about a refusal, by the server's reason. */
const REFUSALS: Record<string, string> = {
  too_large: 'الملفّ كبير جداً. اختر ملفّاً أصغر أو استعمل النموذج على الموقع.',
  type: 'هذا النوع من الملفّات غير مقبول.',
  corrupt: 'الملفّ تالف أو غير قابل للقراءة.',
  infected: 'رفض الفحص الأمني هذا الملفّ.',
  scanner_unavailable: 'فحص الملفّات متوقّف الآن. أعد المحاولة لاحقاً، أو أرسل نصّاً مكتوباً.',
  rate: 'أرسلت عدّة شهادات اليوم. أعد المحاولة غداً.',
};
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
  const [kind, setKind] = useState<Kind>('text');
  const [picked, setPicked] = useState<{ file: File; name: string } | null>(null);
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
      translate('مسوّدة شهادة — منصّة أثر', locale),
      martyrName.trim() ? translate('الشهيد: {name}', locale, { name: martyrName.trim() }) : '',
      relation ? translate('صلة القريب: {relation}', locale, { relation: relationLabel(locale, relation) }) : '',
      translate('نطاق الموافقة: {scope}', locale, { scope: scopeLabel(locale, scope) }),
      '',
      text.trim(),
    ].filter(Boolean);
    await Share.share({ message: lines.join('\n') });
  }, [locale, martyrName, relation, scope, text]);

  function chooseKind(next: Kind) {
    if (next === kind) return;
    dropCopy(picked?.file ?? null);
    setPicked(null);
    setNotice('');
    setKind(next);
  }

  async function pickFile() {
    const rule = KINDS[kind];
    if (!('types' in rule)) return;
    setNotice('');
    try {
      const selection = await DocumentPicker.getDocumentAsync({ type: rule.types, copyToCacheDirectory: true });
      const asset = selection.assets?.[0];
      if (!asset) return;
      const file = new File(asset.uri);
      if (!file.size || file.size > rule.max) {
        dropCopy(file);
        setNotice(translate('الملفّ فارغ أو أكبر من {n} ميغابايت. يمكنك استعمال النموذج على الموقع.', locale, { n: rule.max / MB }));
        return;
      }
      dropCopy(picked?.file ?? null);
      setPicked({ file, name: asset.name });
    } catch {
      setNotice(translate('تعذّر فتح هذا الملفّ. جرّب ملفّاً آخر.', locale));
    }
  }

  const textReady = !needsText(kind) || text.trim().length >= 10;
  const canSend = consent && textReady && (kind === 'text' || picked !== null) && name.trim().length >= 2 && contact.trim().length >= 5 &&
    (martyrName.trim().length >= 3 || !!route.params?.martyrId) && Object.hasOwn(RELATIONS, relation);
  async function submit() {
    if (!canSend || busy || trackingCode) return;
    setNotice('');
    setBusy(true);
    try {
      const body = new FormData();
      const fields = { kind, martyrId: route.params?.martyrId ?? '', martyrNameHint: martyrName,
        body: text, authorName: name, contact, relation, consent: 'yes', scope, locale };
      for (const [key, value] of Object.entries(fields)) body.append(key, value);
      const result = await publicWrite<{ ok: boolean; trackingCode: string }>('/api/testimonies', body, picked?.file);
      if (!result.ok || !result.trackingCode) throw Error('submission');
      setTrackingCode(result.trackingCode);
      dropCopy(picked?.file ?? null);
      setPicked(null);
      setContact('');
      setText('');
      setConsent(false);
      await storage.remove(DRAFT_KEY);
      setSavedAt(null);
    } catch (caught) {
      const reason = caught instanceof WriteError ? REFUSALS[caught.code ?? ''] ?? (caught.status === 413 ? REFUSALS.too_large : undefined) : undefined;
      setNotice(reason ? translate(reason, locale) : t('تعذّر تأكيد الإرسال. تحقّق من البيانات والاتصال.', 'Envoi non confirmé. Vérifiez les informations et la connexion.', 'Submission could not be confirmed. Check your details and connection.'));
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
        {t('يمكنك إرسال شهادة مكتوبة أو صورة أو تسجيل أو وثيقة. تراجع المؤسسة الشهادة وتحترم نطاق موافقتك.',
          'Vous pouvez envoyer un texte, une photo, un enregistrement ou un document. La Fondation le vérifie et respecte votre choix de diffusion.',
          'You can send a text, a photo, a recording or a document. The Foundation reviews it and respects your sharing choice.')}
      </Text>

      <Card style={styles.noticeCard}>
        <View style={styles.noticeHead}>
          <Icon name="info" size={16} color={colors.flame2} />
          <Text variant="title" style={styles.noticeTitle}>
            {t('تسجيل مباشر أو فيديو كبير', 'Enregistrer sur place ou grande vidéo', 'Record on the spot or large video')}
          </Text>
        </View>
        <Text variant="bodySm" style={styles.noticeBody}>
          {t('يتيح النموذج على الموقع تسجيل صوتك مباشرة وإرسال فيديو أكبر من 60 ميغابايت.', 'Le formulaire du site permet d’enregistrer votre voix et d’envoyer une vidéo de plus de 60 Mo.', 'The website form lets you record your voice and send a video larger than 60 MB.')}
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
          help={route.params?.martyrId ? translate('الرقم: {id}', locale, { id: route.params.martyrId }) : undefined}
        />

        <Field label={t('اسمك','Votre nom','Your name')} value={name} onChangeText={setName} maxLength={120} />
        <Field label={t('رقم هاتف أو بريد للتواصل','Votre téléphone ou e-mail','Phone or email for contact')}
          value={contact} onChangeText={setContact} maxLength={160} autoCapitalize="none" />
        <Text>{t('صلتك بالشهيد','Votre lien avec le martyr','Your relationship')}</Text>
        <View style={styles.scopeRow}>{Object.entries(RELATIONS).map(([key, label]) =>
          <Chip key={key} label={t(label[0], label[1], label[2])} active={relation === key} onPress={() => setRelation(key)}/>)}</View>

        <Text variant="label">نوع الشهادة</Text>
        <View style={styles.scopeRow}>
          {Object.entries(KINDS).map(([key, rule]) =>
            isKind(key) ? (
              <Chip key={key} label={rule.label} active={kind === key} onPress={() => chooseKind(key)} />
            ) : null,
          )}
        </View>
        {kind !== 'text' ? (
          <View style={styles.file}>
            <Button
              label={picked ? 'تغيير الملفّ' : 'اختيار ملفّ'}
              icon="attach"
              variant="outline"
              fullWidth
              disabled={busy}
              onPress={() => void pickFile()}
            />
            <Text variant="caption">
              {picked
                ? picked.name
                : translate('الحجم الأقصى: {n} ميغابايت', locale, { n: KINDS[kind].max / MB })}
            </Text>
            {kind !== 'photo' && kind !== 'document' ? (
              <Text variant="caption">اكتب أدناه ما يُقال في التسجيل، ليقرأه من لا يسمع.</Text>
            ) : null}
          </View>
        ) : null}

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
            {translate('آخر حفظ: {date}', locale, { date: formatShortDate(savedAt) })}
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
        <Button label={t('إرسال الشهادة', 'Envoyer le témoignage', 'Submit testimony')}
          loading={busy} disabled={!canSend} onPress={() => void submit()} />}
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
  file: { gap: spacing.xs },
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
