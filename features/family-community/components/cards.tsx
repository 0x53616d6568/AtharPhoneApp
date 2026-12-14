/**
 * Cards for the private family space. Each one is a paper sheet with an
 * archival index edge, never a generic social card: no like counts, no scores,
 * no engagement badges.
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Button, Card, Icon, Text } from '../../../components/ui';
import { colors, radius, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import type { Locale } from '../../../lib/i18n';
import { formatWhen } from '../utils';
import { Monogram, UserText } from './primitives';
import type {
  FamilyConversation,
  FamilyConversationRequest,
  FamilyGroup,
  FamilyMember,
  FamilyMessage,
  FamilyPost,
} from '../types';

/* ----------------------------------------------------------- audience */

export function audienceLabel(
  audience: FamilyPost['audience'],
  locale: Locale,
): string {
  if (audience.type === 'group') {
    return translate('مجموعة · {name}', locale, {
      name: audience.groupName ?? translate('مجموعة محدّدة', locale),
    });
  }
  return translate('المجتمع الموثّق', locale);
}

export function PostStatus({ status }: { status: FamilyPost['status'] }) {
  if (status === 'pending_review') {
    return <Badge label="قيد المراجعة" tone="gold" />;
  }
  if (status === 'removed') {
    return <Badge label="محجوب" tone="flame" />;
  }
  return null;
}

/* -------------------------------------------------------------- story */

export function StoryCard({
  post,
  onPress,
  index,
}: {
  post: FamilyPost;
  onPress: () => void;
  index: number;
}) {
  const { locale } = useLocale();
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${post.author.displayName}، ${audienceLabel(post.audience, locale)}`}
      style={styles.storyCard}
    >
      <View style={styles.storyEdge} pointerEvents="none" />
      <View style={styles.storyHead}>
        <Monogram name={post.author.displayName} size={44} />
        <View style={styles.storyHeadText}>
          <UserText variant="title" numberOfLines={1} style={styles.authorName}>
            {post.author.displayName}
          </UserText>
          <Text variant="bodySm" numberOfLines={1}>
            {post.author.relationship ? `${post.author.relationship} · ` : ''}
            {formatWhen(post.createdAt, locale)}
          </Text>
        </View>
        <View style={styles.folio}>
          <Text variant="caption" style={styles.folioText}>
            {String(index + 1).padStart(2, '0')}
          </Text>
        </View>
      </View>

      {post.audience.type === 'group' || post.mine ? (
        <View style={styles.audienceRow}>
          <Icon
            name={post.audience.type === 'group' ? 'users' : 'shield'}
            size={12}
            color={colors.goldInk}
          />
          <Text variant="caption" style={styles.audienceText} numberOfLines={2}>
            {audienceLabel(post.audience, locale)}
          </Text>
          {post.mine ? <PostStatus status={post.status} /> : null}
        </View>
      ) : null}

      {post.title ? (
        <UserText variant="h3" style={styles.storyTitle} numberOfLines={2}>
          {post.title}
        </UserText>
      ) : null}

      <UserText variant="body" numberOfLines={5} style={styles.storyBody}>
        {post.body}
      </UserText>

      {post.contentNote ? (
        <View style={styles.contentNote}>
          <Icon name="info" size={12} color={colors.warn} />
          <Text variant="caption" style={styles.contentNoteText} numberOfLines={2}>
            {post.contentNote}
          </Text>
        </View>
      ) : null}

      <View style={styles.storyFoot}>
        <View style={styles.storyMeta}>
          <Icon name="message" size={15} color={colors.mute} />
          <Text variant="bodySm">
            {post.commentsCount > 0
              ? translate('{n} تعليقاً', locale, { n: post.commentsCount })
              : translate('لا تعليقات بعد', locale)}
          </Text>
        </View>
        <View style={styles.readLink}>
          <Text variant="bodySm" style={styles.readLinkText}>
            قراءة
          </Text>
          <Icon name="forward" size={16} color={colors.flame2} />
        </View>
      </View>
    </Card>
  );
}

/* -------------------------------------------------------------- groups */

export function GroupRow({ group, onPress }: { group: FamilyGroup; onPress: () => void }) {
  const { locale } = useLocale();
  return (
    <Card onPress={onPress} accessibilityLabel={group.name} style={styles.groupCard}>
      <View style={styles.groupHead}>
        <Monogram name={group.name} size={42} tone="soft" />
        <View style={styles.groupHeadText}>
          <UserText variant="title" numberOfLines={2}>
            {group.name}
          </UserText>
          <Text variant="caption">
            {translate('{n} عضواً · {m} مشاركة', locale, {
              n: group.memberCount,
              m: group.postCount,
            })}
          </Text>
        </View>
        <Icon name="forward" size={18} color={colors.mute} />
      </View>
      <UserText variant="bodySm" numberOfLines={3} style={styles.groupBody}>
        {group.description}
      </UserText>
      <View style={styles.groupFoot}>
        {group.joinStatus === 'joined' ? (
          <Badge label="منضم" tone="ok" />
        ) : group.joinStatus === 'pending' ? (
          <Badge label="طلب قيد المراجعة" tone="gold" />
        ) : (
          <Badge label="متاحة للانضمام" tone="neutral" />
        )}
        {group.joinPolicy === 'approval_required' ? (
          <Text variant="caption">الانضمام بموافقة المشرفين</Text>
        ) : (
          <Text variant="caption">مفتوحة للأعضاء الموثّقين</Text>
        )}
      </View>
    </Card>
  );
}

/* -------------------------------------------------------- conversations */

export function ConversationRow({
  conversation,
  onPress,
}: {
  conversation: FamilyConversation;
  onPress: () => void;
}) {
  const { locale } = useLocale();
  const unread = conversation.unread > 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${conversation.title}${
        unread ? `، ${translate('{n} رسائل غير مقروءة', locale, { n: conversation.unread })}` : ''
      }${conversation.muted ? `، ${translate('مكتومة', locale)}` : ''}`}
      style={({ pressed }) => [styles.conversationRow, pressed && styles.pressed]}
    >
      <Monogram
        name={conversation.title}
        size={54}
        tone={conversation.kind === 'group' ? 'soft' : 'olive'}
      />
      <View style={styles.conversationText}>
        <View style={styles.conversationTop}>
          <UserText variant="title" numberOfLines={1} style={styles.conversationTitle}>
            {conversation.title}
          </UserText>
          <Text variant="bodySm" style={styles.conversationWhen}>
            {formatWhen(conversation.updatedAt, locale)}
          </Text>
        </View>
        <View style={styles.conversationBottom}>
          {conversation.kind === 'group' ? (
            <Icon name="users" size={13} color={colors.mute} />
          ) : null}
          {conversation.muted ? <Icon name="bell" size={13} color={colors.mute} /> : null}
          <UserText variant="bodySm" numberOfLines={1} style={styles.preview}>
            {conversation.lastMessage || translate('محادثة جديدة — لم تُبدأ بعد.', locale)}
          </UserText>
          {unread ? (
            <View style={styles.unread}>
              <Text variant="caption" style={styles.unreadText}>
                {conversation.unread}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/* -------------------------------------------------------------- request */

export function RequestCard({
  request,
  onAccept,
  onDecline,
  onBlock,
  busy,
}: {
  request: FamilyConversationRequest;
  onAccept: () => void;
  onDecline: () => void;
  onBlock: () => void;
  busy?: boolean;
}) {
  const { locale } = useLocale();
  return (
    <Card style={styles.requestCard}>
      <View style={styles.requestHead}>
        <Monogram name={request.from.displayName} size={48} tone="olive" />
        <View style={styles.requestHeadText}>
          <UserText variant="title">{request.from.displayName}</UserText>
          <Text variant="bodySm">
            {request.from.relationship ? `${request.from.relationship} · ` : ''}
            {formatWhen(request.createdAt, locale)}
          </Text>
        </View>
      </View>
      {request.note ? (
        <UserText variant="body" style={styles.requestNote}>
          {request.note}
        </UserText>
      ) : null}
      <Text variant="bodySm" style={styles.requestHint}>
        لا تبدأ المحادثة إلا بعد قبولك.
      </Text>
      <View style={styles.requestActions}>
        <Button
          label="قبول المحادثة"
          fullWidth
          loading={busy}
          onPress={onAccept}
          style={styles.requestPrimary}
        />
        <View style={styles.requestSecondary}>
          <Button label="رفض" variant="ghost" onPress={onDecline} style={styles.flex} />
          <Button label="حظر" variant="danger" onPress={onBlock} style={styles.flex} />
        </View>
      </View>
    </Card>
  );
}

/* -------------------------------------------------------------- message */

export function MessageBubble({
  message,
  mine,
  showAuthor,
  onRetry,
}: {
  message: FamilyMessage;
  mine: boolean;
  showAuthor: boolean;
  onRetry?: () => void;
}) {
  const { locale } = useLocale();
  const failed = message.status === 'failed';
  return (
    <View style={[styles.bubbleRow, mine ? styles.bubbleRowMine : styles.bubbleRowTheirs]}>
      {showAuthor && !mine ? (
        <UserText variant="caption" style={styles.bubbleAuthor} numberOfLines={1}>
          {message.senderName}
        </UserText>
      ) : null}
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <UserText variant="body" style={styles.bubbleBody}>
          {message.body}
        </UserText>
        <View style={styles.bubbleMeta}>
          <Text variant="caption" style={styles.bubbleTime}>
            {new Date(message.createdAt).toLocaleTimeString('en-GB', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {mine ? (
            <Text
              variant="caption"
              style={[styles.bubbleTime, failed && styles.bubbleFailed]}
              accessibilityLiveRegion="polite"
            >
              {message.status === 'sending'
                ? translate('جارٍ الإرسال…', locale)
                : failed
                  ? translate('لم تُرسل', locale)
                  : translate('أُرسلت', locale)}
            </Text>
          ) : null}
        </View>
      </View>
      {failed && mine ? (
        <Pressable
          onPress={onRetry}
          accessibilityRole="button"
          accessibilityLabel="إعادة محاولة إرسال الرسالة"
          style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
        >
          <Icon name="send" size={13} color={colors.err} />
          <Text variant="caption" style={styles.retryText}>
            إعادة المحاولة
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* --------------------------------------------------------------- member */

export function MemberRow({
  member,
  action,
  onPress,
  selected,
}: {
  member: FamilyMember;
  action?: React.ReactNode;
  onPress?: () => void;
  selected?: boolean;
}) {
  const content = (
    <>
      <Monogram name={member.displayName} size={36} />
      <View style={styles.memberText}>
        <UserText variant="title" numberOfLines={1}>
          {member.displayName}
        </UserText>
        {member.relationship ? (
          <Text variant="caption" numberOfLines={1}>
            {member.relationship}
          </Text>
        ) : null}
      </View>
      {action}
      {selected ? <Icon name="check" size={20} color={colors.flame} /> : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.memberRow}>{content}</View>;
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={member.displayName}
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.memberRow, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

/* --------------------------------------------------------------- styles */

const styles = StyleSheet.create({
  storyCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  storyEdge: {
    position: 'absolute',
    start: 0,
    top: spacing.lg,
    bottom: spacing.lg,
    width: 2,
    backgroundColor: colors.line,
    borderTopEndRadius: 2,
    borderBottomEndRadius: 2,
  },
  storyHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  storyHeadText: { flex: 1, gap: 1 },
  authorName: { fontSize: 15 },
  folio: {
    alignSelf: 'flex-start',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: colors.lineSoft,
  },
  folioText: { color: colors.goldInk, fontSize: 10, letterSpacing: 0.6 },
  audienceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    marginTop: spacing.sm,
  },
  audienceText: { color: colors.goldInk, flexShrink: 1 },
  storyTitle: { marginTop: spacing.sm, fontSize: 19, lineHeight: 30 },
  storyBody: { marginTop: spacing.xs },
  contentNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bgWarn,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    marginTop: spacing.sm,
  },
  contentNoteText: { color: colors.warn, flex: 1 },
  storyFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.lineSoft,
  },
  storyMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  readLink: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  readLinkText: { color: colors.flame2, fontWeight: '600' },

  groupCard: { marginBottom: spacing.md, gap: spacing.sm },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  groupHeadText: { flex: 1, gap: 2 },
  groupBody: { marginTop: 2 },
  groupFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },

  conversationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 84,
    marginBottom: spacing.sm,
  },
  conversationText: { flex: 1, gap: 2 },
  conversationTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  conversationTitle: { flex: 1, fontSize: 18, lineHeight: 26 },
  conversationWhen: { flexShrink: 0 },
  conversationBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  preview: { flex: 1, color: colors.mute, fontSize: 15, lineHeight: 23 },
  unread: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.flame,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: { color: colors.onFlame, fontSize: 11, fontWeight: '700' },

  requestCard: { gap: spacing.sm, marginBottom: spacing.md },
  requestHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  requestHeadText: { flex: 1, gap: 1 },
  requestNote: {
    backgroundColor: colors.soft,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  requestHint: { color: colors.mute },
  requestActions: { gap: spacing.sm, marginTop: spacing.xs },
  requestPrimary: {},
  requestSecondary: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },

  bubbleRow: { marginBottom: spacing.md, maxWidth: '100%' },
  bubbleRowMine: { alignItems: 'flex-end' },
  bubbleRowTheirs: { alignItems: 'flex-start' },
  bubbleAuthor: { color: colors.goldInk, marginBottom: 2 },
  bubble: {
    maxWidth: '88%',
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  bubbleMine: {
    backgroundColor: colors.soft,
    borderColor: colors.line,
    borderBottomEndRadius: radius.sm,
  },
  bubbleTheirs: {
    backgroundColor: colors.panel,
    borderColor: colors.line,
    borderBottomStartRadius: radius.sm,
  },
  bubbleBody: { fontSize: 17, lineHeight: 30 },
  bubbleMeta: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  bubbleTime: { fontSize: 12, color: colors.mute },
  bubbleFailed: { color: colors.err, fontWeight: '600' },
  retry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
  },
  retryText: { color: colors.err, fontWeight: '600' },

  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    minHeight: 54,
  },
  memberText: { flex: 1, gap: 1 },

  pressed: { opacity: 0.76 },
});
