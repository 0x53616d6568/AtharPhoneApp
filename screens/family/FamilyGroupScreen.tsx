/**
 * Group detail — purpose, rules and (only after membership is approved)
 * members and the group's own stories. Discovery never leaks member lists.
 */

import React, { useMemo, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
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
import { MemberRow, StoryCard } from '../../features/family-community/components/cards';
import { ME_ID } from '../../features/family-community/mock';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';

type GroupRoute = RouteProp<RootStackParamList, 'FamilyGroup'>;

export default function FamilyGroupScreen() {
  const route = useRoute<GroupRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, joinGroup, leaveGroup } = useFamily();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const group = snapshot?.groups.find((item) => item.id === route.params.groupId);

  const posts = useMemo(() => {
    if (!group || !snapshot) return [];
    return snapshot.posts
      .filter((post) => post.audience.type === 'group' && post.audience.groupId === group.id)
      .filter((post) => post.status === 'published')
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  }, [group, snapshot]);

  if (!snapshot || !group) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="المجموعة"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.navigate('FamilySpace', { tab: 'groups' })}
          />
        }
      >
        <EmptyState
          title="المجموعة غير متاحة"
          message="قد تكون أُغلقت أو لم تعد ظاهرة لعضويتك."
          actionLabel="العودة إلى المجموعات"
          onAction={() => navigation.navigate('FamilySpace', { tab: 'groups' })}
        />
      </Screen>
    );
  }

  const joined = group.joinStatus === 'joined';
  const pending = group.joinStatus === 'pending';
  const otherMembers = group.members.filter((member) => member.id !== ME_ID);

  const join = async () => {
    setBusy(true);
    setError(null);
    try {
      await joinGroup(group.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('أُرسل طلب الانضمام. يُعرض المحتوى بعد قبول المشرفين.', locale),
      );
    } catch {
      setError(translate('تعذّر إرسال طلب الانضمام. أعد المحاولة.', locale));
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    const confirmed = await confirmAction(
      translate('ستغادر {name}. ستحتاج موافقة جديدة إن أردت العودة.', locale, {
        name: group.name,
      }),
      translate('مغادرة المجموعة', locale),
    );
    if (!confirmed) return;
    setBusy(true);
    setError(null);
    try {
      await leaveGroup(group.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('غادرت المجموعة.', locale),
      );
      navigation.navigate('FamilySpace', { tab: 'groups' });
    } catch {
      setError(translate('تعذّرت المغادرة. أعد المحاولة.', locale));
      setBusy(false);
    }
  };

  return (
    <Screen
      header={
        <PrivateHeader
          title={group.name}
          eyebrow="مساحة العائلات — مجموعة"
          subtitle={translate('{n} عضواً · {m} مشاركة', locale, {
            n: group.memberCount,
            m: group.postCount,
          })}
          onBack={() => navigation.navigate('FamilySpace', { tab: 'groups' })}
        />
      }
    >
      <ArchPanel style={styles.about}>
        <View style={styles.aboutHead}>
          <Monogram name={group.name} size={50} tone="olive" />
          <View style={styles.aboutHeadText}>
            <UserText variant="h3" style={styles.name}>
              {group.name}
            </UserText>
            <View style={styles.badges}>
              {joined ? (
                <Badge label="منضم" tone="ok" />
              ) : pending ? (
                <Badge label="طلب قيد المراجعة" tone="gold" />
              ) : (
                <Badge label="متاحة للانضمام" tone="neutral" />
              )}
              {group.joinPolicy === 'approval_required' ? (
                <Badge label="بموافقة المشرفين" tone="gold" />
              ) : (
                <Badge label="مفتوحة للموثّقين" tone="neutral" />
              )}
            </View>
          </View>
        </View>
        <UserText variant="body" style={styles.description}>
          {group.description}
        </UserText>
      </ArchPanel>

      {error ? <InlineError message={error} /> : null}

      {!joined ? (
        <>
          <SectionLabel hint="لا يظهر المحتوى ولا الأعضاء قبل الموافقة.">
            قواعد المجموعة
          </SectionLabel>
          <Card style={styles.rules}>
            {group.rules.map((rule, index) => (
              <View key={rule} style={styles.ruleRow}>
                <Text variant="caption" style={styles.ruleIndex}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
                <UserText variant="bodySm" style={styles.ruleText}>
                  {rule}
                </UserText>
              </View>
            ))}
          </Card>

          <Card style={styles.hidden}>
            <View style={styles.hiddenHead}>
              <Icon name="eyeOff" size={16} color={colors.mute} />
              <Text variant="title" style={styles.hiddenTitle}>
                المحتوى مخفي حتى الموافقة
              </Text>
            </View>
            <Text variant="bodySm">
              {translate(
                'لا تُعرض المشاركات ولا أسماء الأعضاء قبل قبول طلب الانضمام. هذا يحمي خصوصية كل عائلة.',
                locale,
              )}
            </Text>
          </Card>

          {pending ? (
            <Button
              label="طلب الانضمام قيد المراجعة"
              variant="ghost"
              fullWidth
              disabled
              onPress={() => {}}
            />
          ) : (
            <Button
              label="طلب الانضمام إلى المجموعة"
              fullWidth
              loading={busy}
              onPress={() => void join()}
            />
          )}
        </>
      ) : (
        <>
          <Button
            label="شارك في هذه المجموعة"
            icon="plus"
            fullWidth
            onPress={() =>
              navigation.navigate('FamilyComposer', { groupId: group.id })
            }
            style={styles.compose}
          />

          <SectionLabel hint="الترتيب الزمني فقط.">مشاركات المجموعة</SectionLabel>
          {posts.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text variant="bodySm">
                {translate('لا مشاركات بعد في هذه المجموعة.', locale)}
              </Text>
            </Card>
          ) : (
            posts.map((post, index) => (
              <StoryCard
                key={post.id}
                post={post}
                index={index}
                onPress={() =>
                  navigation.navigate('FamilyStory', { postId: post.id })
                }
              />
            ))
          )}

          <SectionLabel hint="تظهر الأسماء لأعضاء المجموعة فقط.">
            الأعضاء ({group.members.length})
          </SectionLabel>
          <Card style={styles.members}>
            {otherMembers.map((member, index) => (
              <View key={member.id}>
                {index > 0 ? <View style={styles.memberDivider} /> : null}
                <MemberRow
                  member={member}
                  action={
                    <Button
                      label={translate('رسالة', locale)}
                      variant="ghost"
                      onPress={() =>
                        navigation.navigate('FamilyNewConversation', {
                          memberId: member.id,
                        })
                      }
                    />
                  }
                />
              </View>
            ))}
          </Card>

          <Card style={styles.rulesCard}>
            <Text variant="title">{translate('قواعد المجموعة', locale)}</Text>
            {group.rules.map((rule, index) => (
              <View key={rule} style={styles.ruleRow}>
                <Text variant="caption" style={styles.ruleIndex}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
                <UserText variant="bodySm" style={styles.ruleText}>
                  {rule}
                </UserText>
              </View>
            ))}
          </Card>

          <View style={styles.groupActions}>
            <Button
              label="الإبلاغ عن المجموعة"
              variant="outline"
              icon="flag"
              fullWidth
              onPress={() =>
                navigation.navigate('FamilyReport', {
                  targetType: 'group',
                  targetId: group.id,
                })
              }
            />
            <Button
              label="مغادرة المجموعة"
              variant="danger"
              icon="logOut"
              fullWidth
              loading={busy}
              onPress={() => void leave()}
            />
          </View>
        </>
      )}

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'المجموعة جزء من المساحة الخاصة ولا تظهر للزوار. قواعدها يضعها المشرفون وتُطبَّق بالمراجعة.',
            locale,
          )}
        </Text>
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  about: { gap: spacing.md },
  aboutHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  aboutHeadText: { flex: 1, gap: spacing.xs },
  name: { fontSize: 21, lineHeight: 32 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  description: { lineHeight: 30 },

  rules: { gap: spacing.md },
  ruleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  ruleIndex: { color: colors.goldInk, marginTop: 2, letterSpacing: 0.5 },
  ruleText: { flex: 1 },

  hidden: { gap: spacing.xs, marginVertical: spacing.md, backgroundColor: colors.soft },
  hiddenHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hiddenTitle: { flex: 1 },

  compose: { marginTop: spacing.md },
  emptyCard: { alignItems: 'flex-start' },

  members: { padding: 0, paddingHorizontal: spacing.sm },
  memberDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.lineSoft,
    marginHorizontal: spacing.sm,
  },
  rulesCard: { gap: spacing.sm, marginTop: spacing.lg },
  groupActions: { gap: spacing.sm, marginTop: spacing.lg },
});
