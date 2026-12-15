import React, { useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';
import { Button, Card, Field, PageHeader, Screen, Text } from '../../components/ui';
import { SITE_BASE } from '../../lib/api';
import { spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { useAppNavigation } from '../../navigation/types';
import { PrivateMemoryMedia } from '../../features/family-community/PrivateMemoryMedia';
import { FamilyPanel, JoinFamilyForm, type Family } from '../../features/family-community/FamilyPanel';
import { FamilyChat } from '../../features/family-community/FamilyChat';
import { relationships, type Copy } from '../../features/family-community/relationships';

type Access = { status: string; member: { memorialPublicId?: string; requiresReference?: boolean } | null;
  request: { reference: string; reviewerNote?: string; status: string; memorialPublicId?: string } | null };
type Memory = { id: string; body: string; sharedAt?: string; media?: string };
const statuses: Record<string, Copy> = {
  pending_review: ['طلبك قيد المراجعة', 'Demande en cours d’examen', 'Your request is under review'],
  needs_information: ['نحتاج إلى توضيح', 'Précisions demandées', 'More information requested'],
  approved: ['تمّ التحقّق من عضويتك', 'Adhésion vérifiée', 'Your membership is verified'],
  rejected: ['لم يُقبل الطلب', 'Demande refusée', 'Request declined'],
  suspended: ['العضوية موقوفة', 'Adhésion suspendue', 'Membership suspended'],
  revoked: ['انتهت العضوية', 'Adhésion révoquée', 'Membership revoked'],
};

export default function LiveFamilyScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const t = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];
  const [mode, setMode] = useState<'login' | 'register' | 'recover' | 'activate'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [family, setFamily] = useState<Family>();
  const [chatOpen, setChatOpen] = useState(false);
  const [issuedCode, setIssuedCode] = useState('');
  const [requiresCode, setRequiresCode] = useState(false);
  const [setupSecret, setSetupSecret] = useState('');
  const [recovery, setRecovery] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [memorial, setMemorial] = useState('');
  const [memory, setMemory] = useState('');
  const [memories, setMemories] = useState<Memory[]>([]);
  const [remainingBytes, setRemainingBytes] = useState<number>();
  const [shareConfirmation, setShareConfirmation] = useState('');
  const [relationship, setRelationship] = useState<keyof typeof relationships>('mother');
  const [token, setToken] = useState('');
  const [access, setAccess] = useState<Access>();
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(true);
  const sessionKey = 'athar.family.' + SITE_BASE.replace(/[^a-zA-Z0-9.-]/g, '_');
  const storageOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
  useEffect(() => {
    let mounted = true;
    async function restore() {
      try {
        if (!await SecureStore.isAvailableAsync()) return;
        const saved = await SecureStore.getItemAsync(sessionKey);
        if (!saved || !mounted) return;
        const state = await call<Access>('/access', undefined, saved);
        if (!mounted) return;
        if (state.status === 'not_authenticated') {
          await SecureStore.deleteItemAsync(sessionKey);
          return;
        }
        setToken(saved);
        setAccess(state);
        setMemorial(state.request?.memorialPublicId ?? '');
        const current = await loadFamily(saved);
        if (mounted) setFamily(current);
        if (state.status === 'approved') {
          const values = await call<Memory[]>('/memories', undefined, saved);
          if (mounted) setMemories(values);
          const budget = await call<{ remainingBytes: number }>('/memories/upload-budget', undefined, saved);
          if (mounted) setRemainingBytes(budget.remainingBytes);
        }
      } catch {
        if (mounted) setFeedback(t('تعذّر استعادة الجلسة.', 'Impossible de restaurer la session.', 'Could not restore your session.'));
      } finally { if (mounted) setBusy(false); }
    }
    void restore();
    return () => { mounted = false; };
    // An account is restored once when the screen opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  async function call<T>(path: string, body?: object, session = token, method = body ? 'POST' : 'GET'): Promise<T> {
    if (!SITE_BASE.startsWith('https://')) throw Error('https');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(SITE_BASE + '/api/family/v1' + path, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(session ? { Authorization: 'Bearer ' + session } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        redirect: 'error',
      });
      if (!response.ok) throw Error(String(response.status));
      return response.status === 204 ? undefined as T : (await response.json()).data as T;
    } finally { clearTimeout(timer); }
  }
  /** Servers that predate families answer 404: the rest of the space still works. */
  async function loadFamily(session: string): Promise<Family | undefined> {
    try {
      return await call<Family>('/family', undefined, session);
    } catch (error) {
      if (error instanceof Error && error.message === '404') return undefined;
      throw error;
    }
  }
  const sendFamily = (path: string, body: object, errors: Record<string, string> = {}) => void perform(async () => {
    try {
      await call(path, body);
    } catch (error) {
      const message = error instanceof Error ? errors[error.message] : undefined;
      if (!message) throw error;
      setFeedback(message);
      return;
    }
    await refresh();
  });
  async function refresh(session = token) {
    const state = await call<Access>('/access', undefined, session);
    setAccess(state);
    if (state.status !== 'approved') setIssuedCode('');
    setMemorial(state.request?.memorialPublicId ?? '');
    if (state.status === 'approved') {
      const [memories, budget] = await Promise.all([
        call<Memory[]>('/memories', undefined, session),
        call<{ remainingBytes: number }>('/memories/upload-budget', undefined, session),
      ]);
      setMemories(memories);
      setRemainingBytes(budget.remainingBytes);
    } else {
      setMemories([]);
      setRemainingBytes(undefined);
    }
    if (state.status === 'not_authenticated') {
      setToken('');
      setFamily(undefined);
    } else setFamily(await loadFamily(session));
  }

  async function perform(task: () => Promise<void>) {
    setBusy(true);
    setFeedback('');
    try { await task(); }
    catch (error) {
      const code = error instanceof Error ? error.message : '';
      setFeedback(code === 'https'
        ? t('يلزم اتصال آمن بالخادم.', 'Une connexion HTTPS est requise.', 'A secure HTTPS connection is required.')
        : code === 'daily_upload_limit'
          ? t('يتجاوز الملف حدّ الرفع خلال 24 ساعة. اختر ملفًا أصغر أو جرّب لاحقًا.', 'Ce fichier dépasse le quota sur 24 heures.', 'This file exceeds your 24-hour upload budget. Choose a smaller file or try later.')
        : code === '429'
          ? t('حاول لاحقاً.', 'Réessayez plus tard.', 'Please try again later.')
          : code === '401'
            ? t('تحقّق من بيانات الدخول.', 'Vérifiez vos identifiants.', 'Check your sign-in details.')
            : t('تعذّر إتمام الطلب. تحقّق من البيانات والاتصال.', 'Vérifiez vos informations et votre connexion.', 'Check your details and connection, then try again.'));
    } finally { setBusy(false); }
  }
  const signIn = () => perform(async () => {
    const identifier = phone.trim();
    const credentials = { ...(mode === 'login' && identifier.includes('@') ? { email: identifier } : { phone: identifier }), password };
    if (mode === 'activate') {
      try {
        await call('/auth/activate', { code, password });
      } catch (error) {
        if (!(error instanceof Error) || !['400', '401'].includes(error.message)) throw error;
        setFeedback(t('الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزاً جديداً من المؤسسة.',
          'Ce code est incorrect ou expiré. Demandez-en un nouveau à la Fondation.',
          'This code is invalid or has expired. Ask the Foundation for a new one.'));
        return;
      }
      setMode('login');
      setCode('');
      setFeedback(t('تمّ تفعيل حسابك. سجّل الدخول برقم هاتفك أو بريدك.',
        'Compte activé. Connectez-vous avec votre téléphone ou votre e-mail.',
        'Account activated. Sign in with your phone or email.'));
    } else if (mode === 'recover') {
      await call('/auth/recover', { code, password });
      setMode('login');
      setCode('');
      setRequiresCode(false);
      setFeedback(t('تم تغيير كلمة المرور. سجّل الدخول من جديد.', 'Mot de passe modifié. Reconnectez-vous.', 'Password changed. Sign in again.'));
    } else if (mode === 'register') {
      await call('/auth/register', { ...credentials, displayName: name, locale });
      setMode('login');
      setFeedback(t('سجّل الدخول لإدخال الرمز الذي أعطاك إياه أحد أفراد العائلة.',
        'Connectez-vous pour saisir le code donné par un membre de la famille.',
        'Sign in to enter the code from a family member.'));
    } else {
      const session = await call<{ token?: string; mfaRequired?: boolean }>('/auth/login', { ...credentials, code: code || undefined });
      if (session.mfaRequired) { setRequiresCode(true); return; }
      if (!session.token) throw Error('401');
      setToken(session.token);
      setCode('');
      setRequiresCode(false);
      if (await SecureStore.isAvailableAsync()) await SecureStore.setItemAsync(sessionKey, session.token, storageOptions);
      await refresh(session.token);
    }
    setPassword('');
  });
  async function chooseMedia(kind: 'photo' | 'voice' | 'video') {
    await perform(async () => {
      if (!SITE_BASE.startsWith('https://')) throw Error('https');
      const selection = await DocumentPicker.getDocumentAsync({
        type: kind === 'photo' ? ['image/jpeg', 'image/png', 'image/webp'] : kind === 'video' ? ['video/mp4', 'video/quicktime'] : 'audio/*',
        copyToCacheDirectory: true,
      });
      if (selection.canceled) return;
      const asset = selection.assets[0];
      if (!asset) return;
      const file = new File(asset.uri);
      try {
        if (!file.size || file.size > (kind === 'video' ? 18_000_000 : 6 * 1024 * 1024)) throw Error('413');
        const body = new FormData();
        body.append('file', file, 'upload');
        const response = await expoFetch(SITE_BASE + '/api/family/v1/memories/media?kind=' + kind, {
          method: 'POST', headers: { Authorization: 'Bearer ' + token },
          body, redirect: 'error',
        });
        if (response.status !== 201) {
          if (response.status === 429 && (await response.json()).error?.code === 'daily_upload_limit') {
            const budget = await call<{ remainingBytes: number }>('/memories/upload-budget');
            setRemainingBytes(budget.remainingBytes);
            throw Error('daily_upload_limit');
          }
          throw Error(String(response.status));
        }
        await refresh();
      } finally {
        // DocumentPicker placed a copy in the app's cache. Keep the original untouched.
        if (file.exists) file.delete();
      }
    });
  }
  const awaitingReference = access?.status === 'pending_review' && access.member?.requiresReference;
  const canRequest = access && !access.member?.requiresReference && ((!access.request && ['pending_review', 'not_started'].includes(access.status)) ||
    access.status === 'needs_information');

  const closeChat = () => {
    setChatOpen(false);
    void perform(refresh);
  };
  if (chatOpen && family?.state === 'joined') return <FamilyChat familyName={family.name} call={call} onClose={closeChat} />;

  return <Screen header={<PageHeader title={t('مساحة العائلات', 'Espace familles', 'Family space')}
    onBack={() => navigation.goBack()} />}>
    {!token ? <Card style={{ gap: spacing.md }}>
      {mode === 'register' && <Field label={t('الاسم', 'Nom', 'Name')} value={name} onChangeText={setName} maxLength={80} />}
      {mode === 'recover' ? <>
        <Text>{t('اطلب رمزاً من مؤسسة فداء بعد التحقق من هويتك.', 'Demandez un code à la Fondation après vérification de votre identité.', 'Ask the Foundation for a code after they verify your identity.')}</Text>
        <Field label={t('رمز الاسترجاع', 'Code de récupération', 'Assisted recovery code')} value={code} onChangeText={setCode}
          maxLength={32} autoCapitalize="characters"/>
      </> : mode === 'activate' ? <>
        <Text>{t('أدخل الرمز الذي أرسلته إليك مؤسسة فداء، ثم اختر كلمة مرور من 15 حرفاً على الأقل. جملة قصيرة أسهل للتذكّر.',
          'Saisissez le code envoyé par la Fondation, puis choisissez un mot de passe d’au moins 15 caractères. Une courte phrase se retient mieux.',
          'Enter the code the Foundation sent you, then choose a password of at least 15 characters. A short sentence is easier to remember.')}</Text>
        <Field label={t('رمز التفعيل', 'Code d’activation', 'Activation code')} value={code} onChangeText={setCode}
          maxLength={32} autoCapitalize="characters" autoCorrect={false}/>
      </> : <Field label={mode === 'login' ? t('رقم الهاتف أو البريد الإلكتروني', 'Téléphone ou e-mail', 'Phone number or email')
        : t('رقم الهاتف', 'Numéro de téléphone', 'Phone number')} value={phone} onChangeText={setPhone}
        keyboardType={mode === 'login' ? 'email-address' : 'phone-pad'} autoCapitalize="none" autoComplete="username" maxLength={254} />}
      <Field label={mode === 'recover' ? t('كلمة المرور الجديدة', 'Nouveau mot de passe', 'New password') : t('كلمة المرور', 'Mot de passe', 'Password')}
        value={password} secureTextEntry onChangeText={setPassword} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} maxLength={128} />
      {mode === 'login' && requiresCode && <Field label={t('رمز المصادقة أو الاسترداد', 'Code d’authentification ou de secours', 'Authenticator or recovery code')}
        value={code} onChangeText={setCode} autoCapitalize="characters" autoComplete="one-time-code" maxLength={16}/>}
      {mode === 'register' && <Text>{t('استخدم 15 حرفاً على الأقل.', 'Utilisez au moins 15 caractères.', 'Use at least 15 characters.')}</Text>}
      <Button label={mode === 'login' ? t('تسجيل الدخول', 'Se connecter', 'Sign in') : mode === 'recover'
        ? t('تغيير كلمة المرور', 'Changer le mot de passe', 'Change password') : mode === 'activate'
        ? t('تفعيل الحساب', 'Activer le compte', 'Activate account') : t('إنشاء حساب', 'Créer un compte', 'Create account')}
        onPress={() => void signIn()} disabled={busy} />
      <Button variant="outline" label={mode === 'login' ? t('إنشاء حساب', 'Créer un compte', 'Create account') : t('لديّ حساب', 'J’ai déjà un compte', 'I have an account')}
        disabled={busy} onPress={() => { setPassword(''); setCode(''); setFeedback(''); setMode(mode === 'login' ? 'register' : 'login'); }} />
      {mode === 'login' && <Button variant="ghost" label={t('لديّ رمز تفعيل', 'J’ai un code d’activation', 'I have an activation code')}
        disabled={busy} onPress={() => { setPassword(''); setCode(''); setFeedback(''); setMode('activate'); }}/>}
      {mode === 'login' && <Button variant="ghost" label={t('مساعدة لاسترجاع الحساب', 'Aide pour récupérer le compte', 'Help recovering your account')}
        disabled={busy} onPress={() => { setPassword(''); setCode(''); setFeedback(''); setMode('recover'); }}/>}
    </Card> : <Card style={{ gap: spacing.md }}>
      {access && !awaitingReference && !canRequest && statuses[access.status] && <Text>{t(...statuses[access.status])}</Text>}
      {access?.request && <Text>{access.request.reference}</Text>}
      {access?.request?.reviewerNote && <Text>{access.request.reviewerNote}</Text>}
      {family?.state === 'joined' && <Button icon="send" label={t('محادثة العائلة', 'Discussion familiale', 'Family chat')}
        disabled={busy} onPress={() => setChatOpen(true)} />}
      {family && <FamilyPanel family={family} busy={busy} send={sendFamily} />}
      {awaitingReference && family?.state !== 'waiting' && <JoinFamilyForm busy={busy} send={sendFamily} />}
      {canRequest && <>
        <Text>{t('ما صلتك بالشهيد؟', 'Quel est votre lien de parenté ?', 'What is your relationship?')}</Text>
        {Object.entries(relationships).map(([key, labels]) =>
          <Button key={key} variant={key === relationship ? 'primary' : 'outline'} label={t(...labels)}
            onPress={() => setRelationship(key as keyof typeof relationships)} disabled={busy} />)}
        <Field label={t('معرّف الملف إن كنت تعرفه', 'Référence du dossier si connue', 'Memorial ID if known')}
          value={memorial} onChangeText={setMemorial} maxLength={32} autoCapitalize="characters" />
        <Field label={t('اسم الشهيد وتوضيح مختصر', 'Nom du martyr et courte précision', 'Martyr’s name and a short explanation')}
          value={note} onChangeText={setNote} multiline maxLength={1000} />
        <Button disabled={busy || !note.trim()} label={t('إرسال الطلب', 'Envoyer la demande', 'Send request')} onPress={() => void perform(async () => {
          setAccess(await call<Access>(access.status === 'needs_information' ? '/access/information' : '/access/request',
            { relationshipType: relationship, note, memorialPublicId: memorial.trim() || undefined }));
          setNote('');
        })} />
      </>}
      {access?.member?.memorialPublicId && <Button label={t('عرض ملف فقيدنا', 'Voir le mémorial', 'View your relative’s memorial')}
        onPress={() => navigation.navigate('Martyr', { id: access.member!.memorialPublicId! })} />}
      {access?.status === 'approved' && access.member?.memorialPublicId && (!family || family.state === 'none') && <>
        <Button variant="outline" disabled={busy} label={issuedCode
          ? t('استبدل الرمز', 'Remplacer le code', 'Replace code')
          : t('أنشئ رمزاً لأحد أفراد العائلة', 'Créer un code familial', 'Create a family code')}
          onPress={() => void perform(async () => {
            const { code } = await call<{ code: string }>('/reference/issue', {});
            setIssuedCode(code);
          })} />
        {issuedCode && <>
          <Text selectable style={{ writingDirection: 'ltr' }}>{issuedCode}</Text>
          <Text>{t('شارك الرمز مع قريبك فقط. صالح لمدة 24 ساعة ولا يُستخدم إلا مرة واحدة.',
            'Partagez ce code en privé avec votre proche. Il est valable 24 heures et utilisable une seule fois.',
            'Share this code privately with your relative. It expires in 24 hours and works once.')}</Text>
        </>}
      </>}
      {access?.status === 'approved' && <>
        <Field label={t('ذكرى خاصة', 'Souvenir privé', 'Private memory')} value={memory} onChangeText={setMemory} multiline maxLength={2000}/>
        <Button label={t('حفظ الذكرى', 'Enregistrer', 'Save memory')} disabled={busy || !memory.trim()} onPress={() => void perform(async () => {
          await call('/memories', { body: memory });
          setMemory('');
          await refresh();
        })}/>
        <Button variant="outline" disabled={busy} label={t('إضافة صورة خاصة', 'Ajouter une photo privée', 'Add a private photo')} onPress={() => void chooseMedia('photo')}/>
        <Button variant="outline" disabled={busy} label={t('إضافة تسجيل خاص', 'Ajouter un enregistrement privé', 'Add a private voice recording')} onPress={() => void chooseMedia('voice')}/>
        <Button variant="outline" disabled={busy} label={t('إضافة فيديو خاص', 'Ajouter une vidéo privée', 'Add a private video')} onPress={() => void chooseMedia('video')}/>
        <Text>{t('الحدّ الإجمالي 150 ميغابايت لكلّ 24 ساعة.', 'Quota total de 150 Mo sur 24 heures.', '150 MB total in any 24 hours.')}</Text>
        {remainingBytes !== undefined && <Text>{t('المتبقّي بالميغابايت', 'Mo disponibles', 'MB remaining')} {Math.floor(remainingBytes / 100_000) / 10}</Text>}
        <Text>{t('الصورة أو الصوت حتى 6 ميبيبايت. الفيديو حتى 18 ميغابايت ودقيقتين.',
          'Photo ou audio jusqu’à 6 Mio. Vidéo jusqu’à 18 Mo et deux minutes.', 'Photo or audio up to 6 MiB. Video up to 18 MB and two minutes.')}</Text>
        {memories.map(item => <Card key={item.id}>{item.body ? <Text>{item.body}</Text> : null}
          {item.media && <PrivateMemoryMedia mime={item.media} token={token} uri={SITE_BASE + '/api/family/v1/memories/' + item.id + '/media'}/>}
          {shareConfirmation === item.id && <Text>{t('سيتمكن مراجِعو مؤسسة فداء من الاطلاع على هذه الذكرى.', 'Les responsables de la Fondation pourront consulter ce souvenir.', 'Foundation reviewers will be able to see this memory.')}</Text>}
          <Button label={item.sharedAt ? t('إيقاف المشاركة', 'Arrêter le partage', 'Stop sharing') : shareConfirmation === item.id
            ? t('تأكيد المشاركة', 'Confirmer le partage', 'Confirm sharing') : t('مشاركة مع المؤسسة', 'Partager avec la Fondation', 'Share with the Foundation')}
            variant="outline" disabled={busy} onPress={() => {
              if (!item.sharedAt && shareConfirmation !== item.id) { setShareConfirmation(item.id); return; }
              void perform(async () => {
                await call('/memories/' + item.id + '/share', { shared: !item.sharedAt });
                setShareConfirmation('');
                await refresh();
              });
            }}/>
          {shareConfirmation === item.id && <Button label={t('إلغاء', 'Annuler', 'Cancel')} variant="ghost"
            disabled={busy} onPress={() => setShareConfirmation('')}/>}
          <Button label={t('حذف الذكرى', 'Supprimer', 'Delete memory')} variant="outline" disabled={busy} onPress={() => void perform(async () => {
            await call('/memories/' + item.id + '/delete', {});
            await refresh();
          })}/>
        </Card>)}
      </>}
      <Button label={t('تحديث الحالة', 'Actualiser', 'Refresh status')} disabled={busy} onPress={() => void perform(async () => {
        await refresh();
      })} />
      <Card>
        <Text>{t('حماية الحساب', 'Sécurité du compte', 'Account security')}</Text>
        {setupSecret ? <>
          <Text>{t('انسخ المفتاح إلى تطبيق المصادقة ثم أدخل رمزه.', 'Copiez la clé dans votre application, puis entrez son code.', 'Copy the key into your authenticator, then enter its code.')}</Text>
          <Text selectable>{setupSecret}</Text>
          <Text>{t('احفظ رموز الاسترداد في مكان آمن. يستخدم كل رمز مرة واحدة.', 'Conservez ces codes de secours en lieu sûr. Chaque code sert une fois.', 'Keep these recovery codes somewhere safe. Each code works once.')}</Text>
          <Text selectable>{recovery.join('\n')}</Text>
          <Field label={t('رمز تطبيق المصادقة', 'Code d’authentification', 'Authenticator code')}
            value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6}/>
          <Button label={t('تأكيد', 'Confirmer', 'Confirm')} disabled={busy || code.length !== 6} onPress={() => void perform(async () => {
            await call('/auth/mfa/confirm', { code });
            setSetupSecret('');
            setRecovery([]);
            setCode('');
            setFeedback(t('تفعّل التحقق بخطوتين.', 'Authentification à deux facteurs activée.', 'Two-factor authentication is enabled.'));
          })}/>
        </> : <>
          <Field label={t('كلمة المرور لإعداد المصادقة', 'Mot de passe pour activer la protection', 'Password to set up an authenticator')}
            value={password} onChangeText={setPassword} secureTextEntry maxLength={128}/>
          <Button label={t('إعداد التحقق بخطوتين', 'Configurer la double authentification', 'Set up two-factor authentication')}
            disabled={busy || !password} onPress={() => void perform(async () => {
              const setup = await call<{ secret: string; recovery: string[] }>('/auth/mfa/setup', { password });
              setSetupSecret(setup.secret);
              setRecovery(setup.recovery);
              setPassword('');
            })}/>
        </>}
        <Button label={t('خروج الأجهزة الأخرى', 'Déconnecter les autres appareils', 'Sign out other devices')} variant="outline" disabled={busy}
          onPress={() => void perform(async () => {
            await call('/auth/sessions/revoke-others', {});
            setFeedback(t('أُغلقت الجلسات الأخرى.', 'Autres sessions fermées.', 'Other sessions signed out.'));
          })}/>
      </Card>
      <Button variant="outline" disabled={busy} label={t('تسجيل الخروج', 'Se déconnecter', 'Sign out')} onPress={() => void perform(async () => {
        await call('/auth/logout', {});
        if (await SecureStore.isAvailableAsync()) await SecureStore.deleteItemAsync(sessionKey);
        setToken('');
        setIssuedCode('');
        setFamily(undefined);
        setAccess(undefined);
        setMemories([]);
        setRemainingBytes(undefined);
        setSetupSecret('');
        setRecovery([]);
      })} />
    </Card>}
    {!!feedback && <Text accessibilityRole="alert">{feedback}</Text>}
  </Screen>;
}
