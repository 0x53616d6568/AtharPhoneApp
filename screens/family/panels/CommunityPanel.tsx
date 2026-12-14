/**
 * Community feed — private stories shared with verified members or a group.
 * No popularity ranking, no infinite scroll: an explicit "load more".
 */

import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Card, EmptyState, Icon, Text } from '../../../components/ui';
import { colors, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import { ArchPanel, SectionLabel, UserText } from '../../../features/family-community/components/primitives';
import { StoryCard } from '../../../features/family-community/components/cards';

export function CommunityPanel() {
  const navigation = useAppNavigation();
  const { snapshot } = useFamily();
  const { locale } = useLocale();
  const [visible, setVisible] = useState(5);

  const posts = useMemo(() => {
    if (!snapshot) return [];
    return [...snapshot.posts]
      .filter((post) => post.status !== 'removed')
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [snapshot]);

  const pendingMine = snapshot?.posts.filter(
    (post) => post.mine && post.status === 'pending_review',
  ).length;

  return (
    <View>
      <ArchPanel style={styles.welcome}>
        <Text variant="h3">أهلاً بك بين أهلك</Text>
        <Text variant="body">
          مساحة خاصة للعائلات الموثّقة. اقرأ ما يشاركه الآخرون، أو اكتب ذكرى تخصّك.
        </Text>
        <Button
          label="شارك ذكرى"
          icon="plus"
          fullWidth
          onPress={() => navigation.navigate('FamilyComposer')}
          style={styles.shareButton}
        />
      </ArchPanel>

      {pendingMine ? (
        <Card style={styles.pendingCard}>
          <Text variant="bodySm">
            {translate(
              'لديك {n} مشاركة في انتظار مراجعة المشرفين. تظهر لك وحدك حتى تُعتمد داخل المساحة.',
              locale,
              { n: pendingMine },
            )}
          </Text>
        </Card>
      ) : null}

      <SectionLabel>آخر ما شاركته العائلات</SectionLabel>

      {posts.length === 0 ? (
        <EmptyState
          title="لا مشاركات هنا بعد"
          message="عندما تشارك العائلات ذكرى، تظهر هنا بالترتيب الزمني."
          actionLabel="شارك ذكرى"
          onAction={() => navigation.navigate('FamilyComposer')}
        />
      ) : (
        <>
          {posts.slice(0, visible).map((post, index) => (
            <StoryCard
              key={post.id}
              post={post}
              index={index}
              onPress={() => navigation.navigate('FamilyStory', { postId: post.id })}
            />
          ))}
          {visible < posts.length ? (
            <Button
              label="تحميل المزيد"
              variant="ghost"
              fullWidth
              onPress={() => setVisible((count) => count + 4)}
              style={styles.more}
            />
          ) : (
            <Text variant="bodySm" style={styles.end}>
              نهاية المشاركات
            </Text>
          )}
        </>
      )}

      <View style={styles.privacy}>
        <Icon name="lock" size={13} color={colors.mute} />
        <UserText variant="bodySm" style={styles.privacyText}>
          ما تكتبه هنا لا يظهر للزوار ولا في صفحات الشهداء. نقل أيّ مشاركة إلى السجل
          العام يحتاج موافقة منفصلة ومراجعة المؤسسة.
        </UserText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { gap: spacing.sm },
  shareButton: { marginTop: spacing.xs },

  pendingCard: {
    marginTop: spacing.md,
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
    gap: spacing.xs,
  },

  more: { marginTop: spacing.sm },
  end: { textAlign: 'center', marginTop: spacing.md },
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
