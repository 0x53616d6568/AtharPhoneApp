/** The family's private chat. Newest message at the bottom, refreshed while open. */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Field, PageHeader, Screen, Text } from '../../components/ui';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import type { Copy } from './relationships';

type Message = { id: string; body: string; createdAt: string; senderName: string; mine: boolean; canDelete: boolean };
type Page = { more: boolean; messages: Message[] };
type Props = {
  familyName: string;
  call: <T>(path: string, body?: object) => Promise<T>;
  /** Also called when the server says this person no longer has access. */
  onClose: () => void;
};

const REFRESH_MS = 5000;
const MAX_LENGTH = 2000;
/** Only marks retries of one message, so it does not need secure randomness. */
const messageId = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
const status = (error: unknown) => error instanceof Error ? error.message : '';

export function FamilyChat({ familyName, call, onClose }: Props) {
  const { locale } = useLocale();
  const insets = useSafeAreaInsets();
  const t = (...copy: Copy) => copy[locale === 'ar' ? 0 : locale === 'fr' ? 1 : 2];
  // The newest page is replaced on each refresh, so deletions show up. Older pages are added above it.
  const [latest, setLatest] = useState<Page>();
  const [older, setOlder] = useState<Page>();
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [offline, setOffline] = useState(false);
  const [confirming, setConfirming] = useState('');
  const draft = useRef({ body: '', id: '' });
  const latestCall = useRef(call);
  const latestClose = useRef(onClose);
  useEffect(() => {
    latestCall.current = call;
    latestClose.current = onClose;
  });

  const load = useCallback(async () => {
    try {
      setLatest(await latestCall.current<Page>('/family/messages'));
      setOffline(false);
    } catch (error) {
      if (['401', '403'].includes(status(error))) latestClose.current();
      else setOffline(true);
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let open = true;
    const run = async () => {
      if (AppState.currentState !== 'background') await load();
      if (open) timer = setTimeout(() => void run(), REFRESH_MS);
    };
    void run();
    const back = BackHandler.addEventListener('hardwareBackPress', () => { latestClose.current(); return true; });
    return () => { open = false; clearTimeout(timer); back.remove(); };
  }, [load]);

  const shown = new Set(latest?.messages.map(item => item.id));
  const messages = [...(latest?.messages ?? []), ...(older?.messages ?? []).filter(item => !shown.has(item.id))];
  const more = older ? older.more : latest?.more;

  async function perform(task: () => Promise<void>) {
    setBusy(true);
    setFeedback('');
    try { await task(); } catch (error) {
      setFeedback(status(error) === '429' ? t('حاول لاحقاً.', 'Réessayez plus tard.', 'Please try again later.')
        : t('تعذّر إتمام الطلب. أعد المحاولة.', 'Échec. Réessayez.', 'That did not work. Please try again.'));
    } finally { setBusy(false); }
  }
  const send = () => perform(async () => {
    const text = body.trim();
    // The same text keeps its id, so a retry after a lost reply cannot post twice.
    if (draft.current.body !== text) draft.current = { body: text, id: messageId() };
    await call('/family/messages', { body: text, clientMessageId: draft.current.id });
    draft.current = { body: '', id: '' };
    setBody('');
    await load();
  });
  const loadOlder = () => perform(async () => {
    const last = messages[messages.length - 1];
    if (!last) return;
    const page = await call<Page>('/family/messages?before=' + last.id);
    // Everything shown so far is kept, so new messages never open a gap.
    setOlder({ more: page.more, messages: [...messages, ...page.messages] });
  });
  const remove = (id: string) => perform(async () => {
    if (confirming !== id) { setConfirming(id); return; }
    setConfirming('');
    await call('/family/messages/delete', { id });
    setOlder(current => current && { ...current, messages: current.messages.filter(item => item.id !== id) });
    await load();
  });

  return <Screen scroll={false} contentStyle={styles.body} header={<PageHeader title={familyName} onBack={onClose} />}>
    <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {offline && <Text variant="bodySm" accessibilityRole="alert">{t('لا اتصال. تُعاد المحاولة تلقائياً.',
        'Hors ligne. Nouvelle tentative automatique.', 'Offline. Retrying automatically.')}</Text>}
      {latest && !messages.length ? <View style={styles.empty}>
        <Text>{t('لا رسائل بعد. ابدأ بتحية لعائلتك.', 'Aucun message. Saluez votre famille.', 'No messages yet. Say hello to your family.')}</Text>
      </View> : <FlatList inverted style={styles.list} data={messages} keyExtractor={item => item.id} keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.messages}
        ListFooterComponent={more ? <Button variant="ghost" disabled={busy} onPress={() => void loadOlder()}
          label={t('رسائل أقدم', 'Messages précédents', 'Older messages')} /> : undefined}
        renderItem={({ item }) => <View style={[styles.bubble, item.mine ? styles.mine : styles.theirs]}>
          {!item.mine && <Text variant="label">{item.senderName}</Text>}
          <Text selectable>{item.body}</Text>
          <Text variant="caption">{new Date(item.createdAt).toLocaleString(locale === 'ar' ? 'ar-TN' : locale,
            { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
          {item.canDelete && <Button variant="ghost" disabled={busy} onPress={() => void remove(item.id)} label={confirming === item.id
            ? t('اضغط مرة ثانية للحذف', 'Appuyez encore pour supprimer', 'Tap again to delete') : t('حذف', 'Supprimer', 'Delete')} />}
        </View>} />}
      <View style={[styles.composer, { paddingBottom: insets.bottom + spacing.md }]}>
        {!!feedback && <Text accessibilityRole="alert">{feedback}</Text>}
        <Field label={t('رسالتك', 'Votre message', 'Your message')} value={body} onChangeText={setBody} multiline maxLength={MAX_LENGTH} />
        <Button label={t('إرسال', 'Envoyer', 'Send')} disabled={busy || !body.trim()} onPress={() => void send()} />
      </View>
    </KeyboardAvoidingView>
  </Screen>;
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { flex: 1 },
  messages: { gap: spacing.md, paddingVertical: spacing.md },
  bubble: { maxWidth: '85%', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, gap: spacing.xs },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.goldSoft },
  theirs: { alignSelf: 'flex-start', backgroundColor: colors.panel },
  composer: { gap: spacing.sm, paddingTop: spacing.sm },
});
