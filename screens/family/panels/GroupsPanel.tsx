/**
 * Groups directory — only groups visible to verified members. A group's posts
 * and members stay hidden until membership is approved.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Badge, Card, Icon, Text } from '../../../components/ui';
import { colors, spacing } from '../../../lib/design-tokens';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import { SectionLabel } from '../../../features/family-community/components/primitives';
import { GroupRow } from '../../../features/family-community/components/cards';

export function GroupsPanel() {
  const navigation = useAppNavigation();
  const { snapshot } = useFamily();
  if (!snapshot) return null;

  const joined = snapshot.groups.filter((group) => group.joinStatus === 'joined');
  const pending = snapshot.groups.filter((group) => group.joinStatus === 'pending');
  const discoverable = snapshot.groups.filter((group) => group.joinStatus === 'none');

  return (
    <View>
      <Card style={styles.intro}>
        <View style={styles.introHead}>
          <View style={styles.introIcon}>
            <Icon name="lock" size={17} color={colors.flame2} />
          </View>
          <View style={styles.introText}>
            <Text variant="h3" style={styles.introTitle}>
              مجموعات هادئة، بأبواب واضحة
            </Text>
            <Text variant="bodySm">
              لكلّ مجموعة غرضها وقواعدها ومشرفوها. لا يظهر محتوى المجموعة ولا أعضاؤها
              قبل الموافقة على الانضمام.
            </Text>
          </View>
        </View>
        <View style={styles.badges}>
          <Badge label="لا تظهر خارج المساحة" tone="neutral" />
          <Badge label="انضمام بموافقة" tone="gold" />
        </View>
      </Card>

      {joined.length > 0 ? (
        <>
          <SectionLabel hint="يمكنك قراءة المشاركات والمشاركة ضمن قواعد المجموعة.">
            مجموعاتي
          </SectionLabel>
          {joined.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              onPress={() => navigation.navigate('FamilyGroup', { groupId: group.id })}
            />
          ))}
        </>
      ) : null}

      {pending.length > 0 ? (
        <>
          <SectionLabel hint="لا يظهر المحتوى قبل قبول المشرفين.">طلبات قيد المراجعة</SectionLabel>
          {pending.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              onPress={() => navigation.navigate('FamilyGroup', { groupId: group.id })}
            />
          ))}
        </>
      ) : null}

      {discoverable.length > 0 ? (
        <>
          <SectionLabel hint="تظهر الوصية والقواعد فقط قبل الانضمام.">
            مجموعات يمكنك طلب الانضمام إليها
          </SectionLabel>
          {discoverable.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              onPress={() => navigation.navigate('FamilyGroup', { groupId: group.id })}
            />
          ))}
        </>
      ) : null}

      <Text variant="bodySm" style={styles.foot}>
        لا يمكن للزوار رؤية أسماء المجموعات. ولا تُعرض عضوية مجموعة لأعضاء مجموعة أخرى
        إلا إذا نصّت قواعدها على غير ذلك.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.md },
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
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  foot: { marginTop: spacing.xl, textAlign: 'center' },
});
