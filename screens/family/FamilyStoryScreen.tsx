/**
 * One private story, its comments, and the controls a member needs:
 * delete your own text, report a post, or block its author. Nothing here can
 * publish to the public archive.
 */

import { FONTS } from '../../lib/fonts';
import React, { useMemo, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Button,
  Card,
  EmptyState,
  Field,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { confirmAction } from '../../features/family-community/confirm';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  InlineError,
  Monogram,
  PrivateHeader,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import {
  PostStatus,
  audienceLabel,
} from '../../features/family-community/components/cards';
import { formatWhen } from '../../features/family-community/utils';
import { isFamilyApiError, ME_ID } from '../../features/family-community/mock';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';

type StoryRoute = RouteProp<RootStackParamList, 'FamilyStory'>;

const MAX_COMMENT = 800;

export default function FamilyStoryScreen() {
  const route = useRoute<StoryRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, addComment, deleteComment, deletePost, block } = useFamily();

  const [body, setBody] = useState('');
  const [busy, setBusy] = useState<'comment' | 'delete' | 'block' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const post = snapshot?.posts.find((item) => item.id === route.params.postId) ?? null;
  const comments = useMemo(
    () => (post ? snapshot?.comments[post.id] ?? [] : []),
    [post, snapshot?.comments],
  );

  if (!snapshot || !post) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="الذكرى"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.goBack()}
          />
        }
      >
        <EmptyState
          title="المشاركة غير متاحة"
          message="قد تكون حُذفت أو أُزيلت من المساحة. لا يمكن عرضها الآن."
          actionLabel="العودة إلى المجتمع"
          onAction={() => navigation.navigate('FamilySpace', { tab: 'community' })}
        />
      </Screen>
    );
  }

  const offline = snapshot.network === 'offline';
  const canComment = post.status === 'published' && !offline;

  const submitComment = async () => {
    setError(null);
    if (body.trim().length === 0) {
      setError(translate('اكتب تعليقاً قبل الإرسال.', locale));
      return;
    }
    setBusy('comment');
    try {
      await addComment(post.id, body.trim());
      setBody('');
      await AccessibilityInfo.announceForAccessibility(
        translate('أُضيف تعليقك.', locale),
      );
    } catch (caught) {
      setError(
        isFamilyApiError(caught, 'OFFLINE')
          ? translate('أنت غير متصل. لم يُرسل التعليق.', locale)
          : translate('تعذّر إضافة التعليق. أعد المحاولة.', locale),
      );
    } finally {
      setBusy(null);
    }
  };

  const removePost = async () => {
    const confirmed = await confirmAction(
      translate('سيُحذف النصّ وكل تعليقاته من المساحة الخاصة. لا يمكن التراجع.', locale),
      translate('حذف المشاركة', locale),
    );
    if (!confirmed) return;
    setBusy('delete');
    setError(null);
    try {
      await deletePost(post.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('حُذفت المشاركة.', locale),
      );
      navigation.navigate('FamilySpace', { tab: 'community' });
    } catch {
      setError(translate('تعذّر حذف المشاركة. أعد المحاولة.', locale));
      setBusy(null);
    }
  };

  const removeComment = async (commentId: string) => {
    const confirmed = await confirmAction(
      translate('سيُحذف تعليقك فقط. لا يمكن التراجع.', locale),
      translate('حذف التعليق', locale),
    );
    if (!confirmed) return;
    setError(null);
    try {
      await deleteComment(post.id, commentId);
    } catch {
      setError(translate('تعذّر حذف التعليق. أعد المحاولة.', locale));
    }
  };

  const blockAuthor = async () => {
    const confirmed = await confirmAction(
      translate('سيُحظر {name}. لن تتمكّن من رؤية مشاركاته أو مراسلته.', locale, {
        name: post.author.displayName,
      }),
      translate('حظر', locale),
    );
    if (!confirmed) return;
    setBusy('block');
    setError(null);
    try {
      await block(post.author.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ حظر العضو.', locale),
      );
      navigation.navigate('FamilySpace', { tab: 'community' });
    } catch {
      setError(translate('تعذّر حظر العضو. أعد المحاولة.', locale));
      setBusy(null);
    }
  };

  const isMine = post.mine === true || post.author.id === ME_ID;

  return (
    <Screen
      header={
        <PrivateHeader
          title="الذكرى"
          eyebrow="مساحة العائلات"
          subtitle={audienceLabel(post.audience, locale)}
          onBack={() => navigation.goBack()}
        />
      }
    >
      {offline ? (
        <InfoNote>
          <Text variant="bodySm">
            {translate('أنت غير متصل. يمكنك القراءة، لكن التعليق يحتاج اتصالاً.', locale)}
          </Text>
        </InfoNote>
      ) : null}

      <ArchPanel style={styles.story}>
        <View style={styles.storyHead}>
          <Monogram name={post.author.displayName} size={48} />
          <View style={styles.storyHeadText}>
            <UserText variant="h3" style={styles.author}>
              {post.author.displayName}
            </UserText>
            <Text variant="bodySm">
              {post.author.relationship ? `${post.author.relationship} · ` : ''}
              {formatWhen(post.createdAt, locale)}
            </Text>
          </View>
          {isMine ? <PostStatus status={post.status} /> : null}
        </View>

        <View style={styles.audienceRow}>
          <Icon
            name={post.audience.type === 'group' ? 'users' : 'shield'}
            size={13}
            color={colors.goldInk}
          />
          <Text variant="bodySm" style={styles.audience}>
            {audienceLabel(post.audience, locale)}
          </Text>
        </View>

        {post.contentNote ? (
          <View style={styles.contentNote}>
            <Icon name="info" size={13} color={colors.warn} />
            <Text variant="bodySm" style={styles.contentNoteText}>
              {post.contentNote}
            </Text>
          </View>
        ) : null}

        {post.title ? (
          <UserText variant="title" style={styles.title}>
            {post.title}
          </UserText>
        ) : null}

        <UserText variant="body" style={styles.body}>
          {post.body}
        </UserText>

        <Text variant="bodySm" style={styles.ownership}>
          {isMine
            ? translate('تكتبها أنت. يمكنك حذفها من هنا في أيّ وقت.', locale)
            : translate('بقلم {name}. النصّ يبقى ملك صاحبه.', locale, {
                name: post.author.displayName,
              })}
        </Text>
      </ArchPanel>

      {error ? <InlineError message={error} /> : null}

      <SectionLabel hint="تبقى داخل المساحة الخاصة ولا تُنشر في السجل العام.">
            {`${translate('التعليقات', locale)} (${comments.length})`}
          </SectionLabel>

      {comments.length === 0 ? (
        <Card style={styles.emptyComments}>
          <Text variant="bodySm">
            {translate('لا تعليقات بعد. يمكنك أن تكون أول من يكتب.', locale)}
          </Text>
        </Card>
      ) : (
        comments.map((comment) => {
          const mine = comment.author.id === ME_ID;
          return (
            <Card key={comment.id} style={styles.comment}>
              <View style={styles.commentHead}>
                <Monogram name={comment.author.displayName} size={32} />
                <View style={styles.commentHeadText}>
                  <UserText variant="title" numberOfLines={1}>
                    {comment.author.displayName}
                  </UserText>
                  <Text variant="bodySm">{formatWhen(comment.createdAt, locale)}</Text>
                </View>
                {mine ? (
                  <Button
                    label={translate('حذف', locale)}
                    variant="ghost"
                    onPress={() => void removeComment(comment.id)}
                  />
                ) : null}
              </View>
              <UserText variant="body" style={styles.commentBody}>
                {comment.body}
              </UserText>
            </Card>
          );
        })
      )}

      <Card style={styles.composer}>
        <Field
          label="أضف تعليقاً"
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={3}
          maxLength={MAX_COMMENT}
          placeholder="اكتب بلغتك، دون ترجمة آلية."
          help={`${body.length}/${MAX_COMMENT}`}
          editable={canComment}
          style={styles.commentInput}
        />
        <Button
          label="إرسال التعليق"
          icon="send"
          fullWidth
          loading={busy === 'comment'}
          disabled={!canComment || body.trim().length === 0}
          onPress={() => void submitComment()}
        />
        {post.status === 'pending_review' ? (
          <Text variant="bodySm" style={styles.pendingNote}>
            {translate(
              'لا يمكن التعليق قبل اعتماد المشاركة داخل المساحة.',
              locale,
            )}
          </Text>
        ) : null}
      </Card>

      <SectionLabel>إجراءات</SectionLabel>
      {isMine ? (
        <Button
          label="حذف المشاركة"
          variant="danger"
          fullWidth
          icon="ban"
          loading={busy === 'delete'}
          onPress={() => void removePost()}
        />
      ) : (
        <>
          <Button
            label="الإبلاغ عن المشاركة"
            variant="outline"
            fullWidth
            icon="flag"
            onPress={() =>
              navigation.navigate('FamilyReport', {
                targetType: 'post',
                targetId: post.id,
              })
            }
            style={styles.action}
          />
          <Button
            label={translate('حظر {name}', locale, { name: post.author.displayName })}
            variant="danger"
            fullWidth
            icon="ban"
            loading={busy === 'block'}
            onPress={() => void blockAuthor()}
            style={styles.action}
          />
        </>
      )}

      <Text variant="bodySm" style={styles.foot}>
        {translate(
          'كل مشاركة تُراجع وفق قواعد المجتمع. الإبلاغ لا يحذف النصّ تلقائياً؛ القرار للمشرفين.',
          locale,
        )}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  story: { gap: spacing.md },
  storyHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  storyHeadText: { flex: 1, gap: 2 },
  author: { fontSize: 19, lineHeight: 29 },
  audienceRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  audience: { color: colors.goldInk, flexShrink: 1 },
  contentNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    backgroundColor: colors.bgWarn,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  contentNoteText: { color: colors.warn, flex: 1 },
  title: { fontFamily: FONTS.sansBold, fontSize: 24, lineHeight: 38 },
  body: { lineHeight: 31 },
  ownership: { color: colors.mute },

  emptyComments: { alignItems: 'flex-start' },
  comment: { gap: spacing.sm, marginBottom: spacing.sm },
  commentHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  commentHeadText: { flex: 1, gap: 1 },
  commentBody: { lineHeight: 29 },

  composer: { gap: spacing.sm, marginTop: spacing.sm },
  commentInput: { minHeight: 90, textAlignVertical: 'top' },
  pendingNote: { color: colors.warn },

  action: { marginTop: spacing.sm },
  foot: { marginTop: spacing.xl, textAlign: 'center' },
});
