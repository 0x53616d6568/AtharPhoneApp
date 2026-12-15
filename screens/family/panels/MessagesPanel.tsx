/**
 * Messages — a Messenger-familiar chat list.
 *
 * One list, like Messenger: search on top, three simple filters
 * (الكل / مجموعات / غير مقروء), then conversations and joined groups
 * together, newest first. Conversation requests stay at the top because
 * a first contact is always a request the recipient accepts.
 * The community feed is one big entry card; composing is the sticky
 * bottom bar. Nothing here needs explaining to someone who knows chats.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Field,
  Icon,
  Text,
} from '../../../components/ui';
import { colors, radius, shadows, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import { formatWhen } from '../../../features/family-community/utils';
import { confirmAction } from '../../../features/family-community/confirm';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import {
  InlineError,
  UserText,
} from '../../../features/family-community/components/primitives';
import {
  ConversationRow,
  GroupRow,
  RequestCard,
} from '../../../features/family-community/components/cards';
import type { FamilyConversationRequest } from '../../../features/family-community/types';

type Filter = 'all' | 'groups' | 'unread';

export function MessagesPanel({ onOpenCommunity }: { onOpenCommunity: () => void }) {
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
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showArchived, setShowArchived] = useState(false);
  const insets = useSafeAreaInsets();

  if (!snapshot) return null;

  const requests = snapshot.conversationRequests;
  const incoming = requests.filter((item) => item.direction === 'incoming');
  const outgoing = requests.filter((item) => item.direction === 'outgoing');
  const active = [...snapshot.conversations]
    .filter((item) => !item.archived)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  const archived = snapshot.conversations.filter((item) => item.archived);

  const q = query.trim();
  const matches = (title: string, sub: string) =>
    !q || title.includes(q) || sub.includes(q);

  const visibleConversations = active.filter(
    (item) =>
      matches(item.title, item.lastMessage) &&
      (filter === 'all' ||
        (filter === 'groups' && item.kind === 'group') ||
        (filter === 'unread' && item.unread > 0)),
  );
  const groupConversationIds = new Set(
    active.filter((item) => item.groupId).map((item) => item.groupId),
  );
  const joinedGroups =
    filter === 'unread'
      ? []
      : snapshot.groups.filter(
          (group) =>
            group.joinStatus === 'joined' &&
            !groupConversationIds.has(group.id) &&
            matches(group.name, group.description),
        );
  const otherGroups =
    filter === 'groups'
      ? snapshot.groups.filter(
          (group) => group.joinStatus !== 'joined' && matches(group.name, group.description),
        )
      : [];
  const visibleArchived = archived.filter((item) => matches(item.title, item.lastMessage));
  const hasResults =
    visibleConversations.length > 0 || joinedGroups.length > 0 || otherGroups.length > 0;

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
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* the community, one big familiar entry */}
        <Card
          onPress={onOpenCommunity}
          accessibilityLabel="مجتمع العائلات"
          style={styles.communityCard}
        >
          <View style={styles.communityRow}>
            <View style={styles.communityIcon}>
              <Icon name="users" size={22} color={colors.onFlame} />
            </View>
            <View style={styles.communityText}>
              <Text variant="title">مجتمع العائلات</Text>
              <Text variant="bodySm">آخر ما شاركته العائلات</Text>
            </View>
            <Icon name="forward" size={20} color={colors.mute} />
          </View>
        </Card>

        <Field
          label="بحث"
          value={query}
          onChangeText={setQuery}
          placeholder="ابحث باسم شخص أو مجموعة…"
          returnKeyType="search"
          style={styles.searchField}
        />

        <View style={styles.pills}>
          <Chip label="الكل" active={filter === 'all'} onPress={() => setFilter('all')} />
          <Chip label="مجموعات" active={filter === 'groups'} onPress={() => setFilter('groups')} />
          <Chip label="غير مقروء" active={filter === 'unread'} onPress={() => setFilter('unread')} />
        </View>

        {error ? <InlineError message={error} /> : null}

        {incoming.length > 0 ? (
          <>
            <Text variant="title" style={styles.sectionTitle}>طلبات محادثة جديدة</Text>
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
            {incoming.length > 2 ? (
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
            <Text variant="title" style={styles.sectionTitle}>طلبات أرسلتها</Text>
            {outgoing.map((request) => (
              <Card key={request.id} style={styles.outgoing}>
                <View style={styles.outgoingHead}>
                  <Icon name="send" size={14} color={colors.goldInk} />
                  <Text variant="bodySm" style={styles.outgoingTitle} numberOfLines={2}>
                    {translate('طلب إلى {name}', locale, {
                      name: request.to?.displayName ?? '',
                    })}
                  </Text>
                  <Badge label="في انتظار القبول" tone="gold" />
                </View>
                <Text variant="bodySm">{formatWhen(request.createdAt, locale)}</Text>
              </Card>
            ))}
          </>
        ) : null}

        {hasResults ? (
          <>
            <Text variant="title" style={styles.sectionTitle}>المحادثات</Text>
            {visibleConversations.map((conversation) => (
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
            {joinedGroups.map((group) => (
              <GroupRow
                key={group.id}
                group={group}
                onPress={() => navigation.navigate('FamilyGroup', { groupId: group.id })}
              />
            ))}

            {otherGroups.length > 0 ? (
              <>
                <Text variant="title" style={styles.sectionTitle}>مجموعات أخرى يمكنك الانضمام إليها</Text>
                {otherGroups.map((group) => (
                  <GroupRow
                    key={group.id}
                    group={group}
                    onPress={() => navigation.navigate('FamilyGroup', { groupId: group.id })}
                  />
                ))}
              </>
            ) : null}
          </>
        ) : (
          <EmptyState
            title="لا نتائج هنا"
            message="جرّب كلمة أخرى، أو ابدأ محادثة جديدة مع من تعرفه من العائلات."
            actionLabel="رسالة جديدة"
            onAction={() => navigation.navigate('FamilyNewConversation', {})}
          />
        )}

        {archived.length > 0 ? (
          <>
            <Button
              label={translate('{n} محادثات مؤرشفة', locale, { n: archived.length })}
              variant="ghost"
              fullWidth
              onPress={() => setShowArchived((value) => !value)}
            />
            {showArchived
              ? visibleArchived.map((conversation) => (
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
              : null}
          </>
        ) : null}

        <View style={styles.privacy}>
          <Icon name="lock" size={13} color={colors.mute} />
          <UserText variant="bodySm" style={styles.privacyText}>
            الرسائل خاصة بالمشاركين، وقد يطّلع عليها المشرفون المخوّلون عند الضرورة.
            لا ندّعي تشفيراً طرفاً لطرف.
          </UserText>
        </View>
      </ScrollView>

      {/* sticky compose bar: the two things you come here to do */}
      <View style={[styles.composeBar, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.composeAction}>
          <Button
            label="رسالة جديدة"
            icon="compose"
            fullWidth
            onPress={() => navigation.navigate('FamilyNewConversation', {})}
          />
        </View>
        <View style={styles.composeAction}>
          <Button
            label="شارك ذكرى"
            icon="testimony"
            variant="outline"
            fullWidth
            onPress={() => navigation.navigate('FamilyComposer')}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.lg },

  sectionTitle: { marginTop: spacing.lg, marginBottom: spacing.sm },
  communityCard: { marginBottom: spacing.md, padding: spacing.md },
  communityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  communityIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.red,
  },
  communityText: { flex: 1, gap: 2 },

  searchField: { marginBottom: spacing.md },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.xs },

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

  composeBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  composeAction: { flex: 1 },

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
