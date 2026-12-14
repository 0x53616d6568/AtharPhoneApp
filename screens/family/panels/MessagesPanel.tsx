/**
 * Messages — conversation requests first, then accepted private conversations.
 * A first contact is always a request; no unsolicited active thread is shown.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Text,
} from '../../../components/ui';
import { colors, radius, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import { formatWhen } from '../../../features/family-community/utils';
import { confirmAction } from '../../../features/family-community/confirm';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import {
  InlineError,
  SectionLabel,
  UserText,
} from '../../../features/family-community/components/primitives';
import {
  ConversationRow,
  RequestCard,
} from '../../../features/family-community/components/cards';
import type { FamilyConversationRequest } from '../../../features/family-community/types';

export function MessagesPanel() {
  const navigation = useAppNavigation();
  const {
    snapshot,
    acceptRequest,
    declineRequest,
    block,
  } = useFamily();
  const { locale } = useLocale();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!snapshot) return null;

  const requests = snapshot.conversationRequests;
  const incoming = requests.filter((item) => item.direction === 'incoming');
  const outgoing = requests.filter((item) => item.direction === 'outgoing');
  const active = [...snapshot.conversations]
    .filter((item) => !item.archived)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  const archived = snapshot.conversations.filter((item) => item.archived);
  const unread = active.reduce((sum, item) => sum + item.unread, 0);
  const offline = snapshot.network === 'offline';

  const openChat = (request: FamilyConversationRequest) => {
    void (async () => {
      setBusy(request.id);
      setError(null);
      try {
        const conversationId = await acceptRequest(request.id);
        await AccessibilityInfo.announceForAccessibility(
          translate('تمّ قبول طلب المحادثة.', locale),
        );
        navigation.navigate('FamilyChat', {
          conversationId,
          title: request.from.displayName,
        });
      } catch {
        setError(translate('تعذّر قبول الطلب. أعد المحاولة.', locale));
      } finally {
        setBusy(null);
      }
    })();
  };

  const decline = (request: FamilyConversationRequest) => {
    void (async () => {
      setBusy(request.id);
      setError(null);
      try {
        await declineRequest(request.id);
        await AccessibilityInfo.announceForAccessibility(
          translate('تمّ رفض طلب المحادثة.', locale),
        );
      } catch {
        setError(translate('تعذّر رفض الطلب. أعد المحاولة.', locale));
      } finally {
        setBusy(null);
      }
    })();
  };

  const blockPerson = async (request: FamilyConversationRequest) => {
    const confirmed = await confirmAction(
      translate('سيُحظر {name}. لن يتمكّن من مراسلتك أو إرسال طلب جديد.', locale, {
        name: request.from.displayName,
      }),
      translate('حظر', locale),
    );
    if (!confirmed) return;
    setBusy(request.id);
    setError(null);
    try {
      await block(request.from.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ حظر العضو.', locale),
      );
    } catch {
      setError(translate('تعذّر حظر العضو. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  return (
    <View>
      <Card style={styles.intro}>
        <View style={styles.introHead}>
          <View style={styles.introIcon}>
            <Icon name="message" size={18} color={colors.flame2} />
          </View>
          <View style={styles.introText}>
            <Text variant="h3" style={styles.introTitle}>
              محادثات خاصة
            </Text>
            <Text variant="bodySm">
              لا تبدأ المحادثة إلا بعد قبول الطرف الآخر. لا تظهر معاينات الرسائل على
              شاشة القفل.
            </Text>
          </View>
        </View>
        <View style={styles.stateRow}>
          <View style={[styles.dot, offline ? styles.dotOff : styles.dotOn]} />
          <Text variant="bodySm">
            {offline
              ? translate('غير متصل — لن تُرسل الرسائل حتى تعود الشبكة.', locale)
              : translate('متصل. آخر حالة محفوظة على هذا الجهاز.', locale)}
          </Text>
        </View>
      </Card>

      {error ? <InlineError message={error} /> : null}

      {incoming.length > 0 ? (
        <>
          <SectionLabel hint="يمكنك القبول أو الرفض أو الحظر. لا يُبلَّغ الطرف الآخر بالرفض.">
            طلبات محادثة
          </SectionLabel>
          {incoming.slice(0, 2).map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              busy={busy === request.id}
              onAccept={() => openChat(request)}
              onDecline={() => decline(request)}
              onBlock={() => void blockPerson(request)}
            />
          ))}
          {incoming.length > 0 ? (
            <Button
              label={translate('كل الطلبات ({n})', locale, { n: incoming.length })}
              variant="ghost"
              fullWidth
              onPress={() => navigation.navigate('FamilyRequests')}
            />
          ) : null}
        </>
      ) : null}

      {outgoing.length > 0 ? (
        <>
          <SectionLabel hint="لا تتحوّل إلى محادثة حتى يقبل الطرف الآخر.">
            طلبات أرسلتها
          </SectionLabel>
          {outgoing.map((request) => (
            <Card key={request.id} style={styles.outgoing}>
              <View style={styles.outgoingHead}>
                <Icon name="send" size={14} color={colors.goldInk} />
                <Text variant="bodySm" style={styles.outgoingTitle} numberOfLines={2}>
                  {translate('طلب إلى {name}', locale, {
                    name: request.to?.displayName ?? '',
                  })}
                </Text>
                <Badge label="في انتظار الردّ" tone="gold" />
              </View>
              <Text variant="bodySm">{formatWhen(request.createdAt, locale)}</Text>
            </Card>
          ))}
        </>
      ) : null}

      <Button
        label="بدء محادثة"
        icon="plus"
        variant="outline"
        fullWidth
        onPress={() => navigation.navigate('FamilyNewConversation', {})}
        style={styles.start}
      />

      <SectionLabel
        hint={
          unread > 0
            ? translate('{n} رسائل غير مقروءة', locale, { n: unread })
            : 'لا رسائل غير مقروءة.'
        }
      >
        المحادثات
      </SectionLabel>

      {active.length === 0 ? (
        <EmptyState
          title="لا محادثات بعد"
          message="ابدأ بطلب محادثة إلى عضو تعرفه من مساحة العائلات. لا يمكن لزائر مراسلتك."
          actionLabel="بدء محادثة"
          onAction={() => navigation.navigate('FamilyNewConversation', {})}
        />
      ) : (
        active.map((conversation) => (
          <ConversationRow
            key={conversation.id}
            conversation={conversation}
            onPress={() =>
              navigation.navigate('FamilyChat', {
                conversationId: conversation.id,
                title: conversation.title,
              })
            }
          />
        ))
      )}

      {archived.length > 0 ? (
        <>
          <SectionLabel hint="الأرشفة تخصّك وحدك، ولا تحذف المحادثة عند الطرف الآخر.">
            المؤرشفة
          </SectionLabel>
          {archived.map((conversation) => (
            <ConversationRow
              key={conversation.id}
              conversation={conversation}
              onPress={() =>
                navigation.navigate('FamilyChat', {
                  conversationId: conversation.id,
                  title: conversation.title,
                })
              }
            />
          ))}
        </>
      ) : null}

      <View style={styles.privacy}>
        <Icon name="lock" size={13} color={colors.mute} />
        <UserText variant="bodySm" style={styles.privacyText}>
          الرسائل خاصة بالمشاركين، وقد يطّلع عليها المشرفون المخوّلون عند الضرورة ووفق
          سياسة الإشراف. لا ندّعي تشفيراً طرفاً لطرف.
        </UserText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.sm },
  introHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  introIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: { flex: 1, gap: 2 },
  introTitle: { fontSize: 20 },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotOn: { backgroundColor: colors.ok },
  dotOff: { backgroundColor: colors.err },

  outgoing: {
    marginBottom: spacing.sm,
    gap: spacing.xs,
    backgroundColor: colors.soft,
  },
  outgoingHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  outgoingTitle: { flex: 1, color: colors.ink, minWidth: 120 },

  start: { marginTop: spacing.md },
  privacy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  privacyText: { flex: 1 },
});
