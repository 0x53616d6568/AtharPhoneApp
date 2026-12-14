/**
 * Community feed — private stories shared with verified members or a group.
 * No popularity ranking, no infinite scroll: an explicit "load more".
 */

import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  Text,
} from '../../../components/ui';
import { colors, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  SectionLabel,
  UserText,
} from '../../../features/family-community/components/primitives';
import { StoryCard } from '../../../features/family-community/components/cards';

type Filter = 'all' | 'groups' | 'mine';

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'groups', label: 'مجموعاتي' },
  { key: 'mine', label: 'قصصي' },
];

export function CommunityPanel() {
  const navigation = useAppNavigation();
  const { snapshot } = useFamily();
  const { locale } = useLocale();
  const [filter, setFilter] = useState<Filter>('all');
  const [visible, setVisible] = useState(5);

  const posts = useMemo(() => {
    if (!snapshot) return [];
    return [...snapshot.posts]
      .filter((post) => post.status !== 'removed')
      .filter((post) => {
        if (filter === 'groups') return post.audience.type === 'group';
        if (filter === 'mine') return post.mine === true;
        return true;
      })
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [snapshot, filter]);

  const pendingMine = snapshot?.posts.filter(
    (post) => post.mine && post.status === 'pending_review',
  ).length;

  return (
    <View>
      <ArchPanel style={styles.intro}>
        <View style={styles.introHead}>
          <View style={styles.introIcon}>
            <Icon name="testimony" size={18} color={colors.flame2} />
          </View>
          <View style={styles.introHeadText}>
            <Text variant="h3" style={styles.introTitle}>
              مجتمع العائلات
            </Text>
            <Text variant="bodySm">
              مساحة خاصة للتواصل وتبادل الذكريات بين العائلات الموثّقة.
            </Text>
          </View>
        </View>
        <View style={styles.scopeRow}>
          <Badge label="خاص — للأعضاء الموثّقين" tone="neutral" />
        </View>
        <Button
          label="شارك ذكرى"
          icon="plus"
          fullWidth
          onPress={() => navigation.navigate('FamilyComposer')}
        />
      </ArchPanel>

      {pendingMine ? (
        <Card style={styles.pendingCard}>
          <View style={styles.pendingHead}>
            <Icon name="info" size={14} color={colors.goldInk} />
            <Text variant="label" style={styles.pendingLabel}>
              مشاركة قيد المراجعة
            </Text>
          </View>
          <Text variant="bodySm">
            {translate(
              'لديك {n} مشاركة في انتظار مراجعة المشرفين. تظهر لك وحدك حتى تُعتمد داخل المساحة.',
              locale,
              { n: pendingMine },
            )}
          </Text>
        </Card>
      ) : null}

      <SectionLabel hint="لا عدّادات إعجاب ولا ترتيب تنافسي. الترتيب الزمني فقط.">
        آخر ما شاركته العائلات
      </SectionLabel>

      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            active={filter === item.key}
            onPress={() => {
              setFilter(item.key);
              setVisible(5);
            }}
          />
        ))}
      </View>

      {posts.length === 0 ? (
        <EmptyState
          title="لا مشاركات هنا بعد"
          message={
            filter === 'mine'
              ? 'لم تنشر شيئاً بعد. ما تكتبه يبقى داخل المساحة الخاصة.'
              : 'عندما تشارك العائلات ذكرى، تظهر هنا بالترتيب الزمني.'
          }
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
  introHeadText: { flex: 1, gap: 2 },
  introTitle: { fontSize: 20 },
  scopeRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.xs },

  pendingCard: {
    marginTop: spacing.md,
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
    gap: spacing.xs,
  },
  pendingHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pendingLabel: { color: colors.goldInk },

  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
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
