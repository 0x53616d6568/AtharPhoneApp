/**
 * A private conversation. Messages are private to the participants, but the
 * screen states plainly that authorised moderators may access them when policy
 * requires it — no end-to-end-encryption claim is made.
 */

import React, { useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { confirmAction } from '../../features/family-community/confirm';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  InlineError,
  Monogram,
  PrivateHeader,
  SectionLabel,
} from '../../features/family-community/components/primitives';
import { MessageBubble } from '../../features/family-community/components/cards';
import { newClientMessageId } from '../../features/family-community/utils';
import { isFamilyApiError, ME_ID } from '../../features/family-community/mock';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';

type ChatRoute = RouteProp<RootStackParamList, 'FamilyChat'>;

const MAX_MESSAGE = 2000;

export default function FamilyChatScreen() {
  const route = useRoute<ChatRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const {
    snapshot,
    sendMessage,
    setConversationFlags,
    leaveConversation,
    block,
  } = useFamily();

  const conversation = snapshot?.conversations.find(
    (item) => item.id === route.params.conversationId,
  );
  const messages = useMemo(
    () => snapshot?.messages[route.params.conversationId] ?? [],
    [snapshot?.messages, route.params.conversationId],
  );

  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingId = useRef<string | null>(null);

  if (!snapshot || !conversation) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="المحادثة"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
          />
        }
      >
        <EmptyState
          title="المحادثة غير متاحة"
          message="قد تكون أُرشفت أو حُذفت. لا يمكن عرضها الآن."
          actionLabel="العودة إلى الرسائل"
          onAction={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
        />
      </Screen>
    );
  }

  const title = route.params.title || conversation.title;
  const other = conversation.participants.find((member) => member.id !== ME_ID);
  const isGroup = conversation.kind === 'group';
  const offline = snapshot.network === 'offline';

  const submit = async (retryBody?: string) => {
    const text = (retryBody ?? body).trim();
    if (!text) return;
    setError(null);
    setBusy(true);
    const clientMessageId = retryBody ? pendingId.current ?? newClientMessageId() : newClientMessageId();
    pendingId.current = clientMessageId;
    try {
      await sendMessage(conversation.id, { body: text, clientMessageId });
      if (!retryBody) setBody('');
      pendingId.current = null;
      await AccessibilityInfo.announceForAccessibility(
        translate('أُرسلت الرسالة.', locale),
      );
    } catch (caught) {
      setError(
        isFamilyApiError(caught, 'OFFLINE')
          ? translate('لم تُرسل الرسالة: لا اتصال. يمكنك إعادة المحاولة.', locale)
          : translate('لم تُرسل الرسالة. أعد المحاولة.', locale),
      );
    } finally {
      setBusy(false);
    }
  };

  const toggleMute = async () => {
    await setConversationFlags(conversation.id, { muted: !conversation.muted });
    await AccessibilityInfo.announceForAccessibility(
      translate(conversation.muted ? 'أُلغي كتم المحادثة.' : 'كُتمت المحادثة.', locale),
    );
  };

  const toggleArchive = async () => {
    await setConversationFlags(conversation.id, { archived: !conversation.archived });
    await AccessibilityInfo.announceForAccessibility(
      translate(
        conversation.archived ? 'أُخرجت المحادثة من الأرشيف.' : 'أُرشفت المحادثة.',
        locale,
      ),
    );
    if (!conversation.archived) navigation.navigate('FamilySpace', { tab: 'messages' });
  };

  const leave = async () => {
    const confirmed = await confirmAction(
      translate('ستغادر هذه المحادثة. لا يمكن التراجع، ولا تُحذف عند الطرف الآخر.', locale),
      translate('مغادرة المحادثة', locale),
    );
    if (!confirmed) return;
    await leaveConversation(conversation.id);
    navigation.navigate('FamilySpace', { tab: 'messages' });
  };

  const blockOther = async () => {
    if (!other) return;
    const confirmed = await confirmAction(
      translate('سيُحظر {name}. لن تتمكّن من مراسلته.', locale, {
        name: other.displayName,
      }),
      translate('حظر', locale),
    );
    if (!confirmed) return;
    await block(other.id);
    navigation.navigate('FamilySpace', { tab: 'messages' });
  };

  return (
    <Screen
      header={
        <PrivateHeader
          title={title}
          eyebrow={isGroup ? 'محادثة مجموعة خاصة' : 'محادثة خاصة'}
          subtitle={
            isGroup
              ? translate('{n} مشاركاً', locale, { n: conversation.participants.length })
              : other?.relationship
          }
          onBack={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
          right={
            <View style={styles.headerRight}>
              <Monogram
                name={title}
                size={40}
                tone="soft"
              />
            </View>
          }
        />
      }
    >
      <View style={styles.statusRow}>
        <Badge
          label={conversation.muted ? 'مكتومة' : 'الإشعارات مفعّلة'}
          tone={conversation.muted ? 'neutral' : 'ok'}
        />
        {conversation.archived ? <Badge label="مؤرشفة" tone="gold" /> : null}
        {offline ? <Badge label="غير متصل" tone="flame" /> : null}
      </View>

      {offline ? (
        <InfoNote>
          <Text variant="bodySm">
            {translate(
              'لا اتصال. لا تُرسل الرسائل الآن، ولا تُحفظ نسخة من المحادثة في ذاكرة عامة.',
              locale,
            )}
          </Text>
        </InfoNote>
      ) : null}

      {messages.length === 0 ? (
        <Card style={styles.empty}>
          <Text variant="title">{translate('بدأت المحادثة', locale)}</Text>
          <Text variant="bodySm">
            {translate(
              'لا رسائل بعد. اكتب تحية قصيرة، أو انتظر الطرف الآخر.',
              locale,
            )}
          </Text>
        </Card>
      ) : (
        <View style={styles.messages}>
          {messages.map((message, index) => {
            const mine = message.senderId === ME_ID;
            const previous = messages[index - 1];
            const showAuthor =
              isGroup && (!previous || previous.senderId !== message.senderId);
            return (
              <MessageBubble
                key={message.id}
                message={message}
                mine={mine}
                showAuthor={showAuthor}
                onRetry={() => void submit(message.body)}
              />
            );
          })}
        </View>
      )}

      {error ? <InlineError message={error} /> : null}

      <Card style={styles.composer}>
        <Field
          label={translate('رسالة', locale)}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={3}
          maxLength={MAX_MESSAGE}
          placeholder="اكتب رسالة قصيرة…"
          help={`${body.length}/${MAX_MESSAGE}`}
          style={styles.input}
          editable={!offline}
        />
        <Button
          label="إرسال"
          icon="send"
          fullWidth
          loading={busy}
          disabled={offline || body.trim().length === 0}
          onPress={() => void submit()}
        />
        <View style={styles.attachmentNote}>
          <Icon name="image" size={14} color={colors.mute} />
          <Text variant="bodySm" style={styles.attachmentText}>
            {translate('المرفقات غير مفعّلة في هذه المرحلة.', locale)}
          </Text>
        </View>
      </Card>

      <SectionLabel>خيارات المحادثة</SectionLabel>
      <View style={styles.actions}>
        <Button
          label={conversation.muted ? 'إلغاء كتم المحادثة' : 'كتم المحادثة'}
          variant="ghost"
          icon="bell"
          fullWidth
          onPress={() => void toggleMute()}
        />
        <Button
          label={conversation.archived ? 'إخراج من الأرشيف' : 'أرشفة المحادثة'}
          variant="ghost"
          icon="archive"
          fullWidth
          onPress={() => void toggleArchive()}
        />
        {other ? (
          <Button
            label={translate('حظر {name}', locale, { name: other.displayName })}
            variant="danger"
            icon="ban"
            fullWidth
            onPress={() => void blockOther()}
          />
        ) : null}
        <Button
          label="الإبلاغ عن المحادثة"
          variant="outline"
          icon="flag"
          fullWidth
          onPress={() =>
            navigation.navigate('FamilyReport', {
              targetType: 'message',
              targetId: conversation.id,
            })
          }
        />
        <Button
          label={isGroup ? 'مغادرة المحادثة' : 'إنهاء المحادثة'}
          variant="ghost"
          icon="logOut"
          fullWidth
          onPress={() => void leave()}
        />
      </View>

      <Text variant="bodySm" style={styles.moderation}>
        {translate(
          'الرسائل خاصة بالمشاركين، وقد يطّلع عليها المشرفون المخوّلون عند الضرورة ووفق سياسة الإشراف. لا ندّعي تشفيراً طرفاً لطرف.',
          locale,
        )}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { alignItems: 'center', justifyContent: 'center' },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  empty: { gap: spacing.xs, marginBottom: spacing.md },
  messages: { marginTop: spacing.xs },

  composer: { gap: spacing.sm, marginTop: spacing.sm },
  input: { minHeight: 90, textAlignVertical: 'top' },
  attachmentNote: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  attachmentText: { flex: 1, color: colors.mute },

  actions: { gap: spacing.sm },
  moderation: {
    marginTop: spacing.xl,
    color: colors.mute,
    textAlign: 'center',
    lineHeight: 24,
  },
});
