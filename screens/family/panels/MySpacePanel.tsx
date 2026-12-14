/**
 * My space — own stories, privacy controls and the honest boundary between
 * this private room and the public archive.
 */

import React from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Divider,
  Icon,
  Text,
} from '../../../components/ui';
import { colors, radius, spacing } from '../../../lib/design-tokens';
import { useLocale } from '../../../lib/locale';
import { translate } from '../../../lib/translate';
import { formatShortDate } from '../../../lib/format';
import { confirmAction } from '../../../features/family-community/confirm';
import { useAppNavigation } from '../../../navigation/types';
import { useFamily } from '../../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  Monogram,
  PrivateSeal,
  SectionLabel,
  UserText,
} from '../../../features/family-community/components/primitives';
import { PostStatus } from '../../../features/family-community/components/cards';

const LINKS: Array<{
  key: string;
  label: string;
  hint: string;
  icon: string;
  route: 'FamilySettings' | 'FamilyBlocked' | 'FamilyGuidelines';
}> = [
  {
    key: 'settings',
    label: 'الخصوصية والإشعارات',
    hint: 'معاينة الرسائل، الظهور للأعضاء، التنبيهات',
    icon: 'settings',
    route: 'FamilySettings',
  },
  {
    key: 'blocked',
    label: 'الأعضاء المحظورون',
    hint: 'إدارة الحظر وفكّه',
    icon: 'ban',
    route: 'FamilyBlocked',
  },
  {
    key: 'guidelines',
    label: 'قواعد المجتمع والمساعدة',
    hint: 'الإشراف، الإبلاغ، والخصوصية',
    icon: 'book',
    route: 'FamilyGuidelines',
  },
];

export function MySpacePanel() {
  const navigation = useAppNavigation();
  const { snapshot, signOut } = useFamily();
  const { locale } = useLocale();
  if (!snapshot) return null;

  const member = snapshot.access.member;
  const mine = snapshot.posts.filter((post) => post.mine);

  const leave = async () => {
    const confirmed = await confirmAction(
      translate('ستخرج من مساحة العائلات. سيبقى محتواك محفوظاً للأعضاء وفق سياسة النشر.', locale),
      translate('تسجيل الخروج', locale),
    );
    if (!confirmed) return;
    await signOut();
    await AccessibilityInfo.announceForAccessibility(
      translate('تمّ تسجيل الخروج من مساحة العائلات.', locale),
    );
    navigation.navigate('FamilyGate');
  };

  return (
    <View>
      <ArchPanel style={styles.profile}>
        <View style={styles.profileHead}>
          <Monogram name={member?.displayName ?? 'عضو'} size={56} tone="olive" />
          <View style={styles.profileText}>
            <UserText variant="h3" style={styles.profileName}>
              {member?.displayName ?? 'عضو'}
            </UserText>
            {member?.relationship ? (
              <Text variant="bodySm">{member.relationship}</Text>
            ) : null}
            <View style={styles.profileBadges}>
              <Badge label="موثّق" tone="ok" />
              <PrivateSeal light={false} />
            </View>
          </View>
        </View>
        {member?.verifiedAt ? (
          <Text variant="bodySm">
            {translate('عضو منذ {date}', locale, {
              date: formatShortDate(member.verifiedAt),
            })}
          </Text>
        ) : null}
        <Text variant="bodySm" style={styles.profileNote}>
          هويتك الحقيقية لا تظهر للأعضاء. يظهر اسم العرض الذي اخترته داخل المساحة فقط.
        </Text>
      </ArchPanel>

      <SectionLabel
        hint="تظهر لك وحدك حتى تعتمدها المراجعة، ثم داخل الجمهور الذي اخترته."
      >
        قصصي
      </SectionLabel>
      {mine.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text variant="bodySm">لم تنشر ذكرى بعد.</Text>
          <Button
            label="شارك ذكرى"
            variant="outline"
            onPress={() => navigation.navigate('FamilyComposer')}
          />
        </Card>
      ) : (
        mine.map((post) => (
          <Pressable
            key={post.id}
            onPress={() => navigation.navigate('FamilyStory', { postId: post.id })}
            accessibilityRole="button"
            accessibilityLabel={post.title || post.body.slice(0, 40)}
            style={({ pressed }) => [styles.storyRow, pressed && styles.pressed]}
          >
            <View style={styles.storyText}>
              <Text variant="bodySm">
                {formatShortDate(post.createdAt)} ·{' '}
                {post.audience.type === 'group' ? 'مجموعة' : 'المجتمع الموثّق'}
              </Text>
              <UserText variant="body" numberOfLines={2}>
                {post.title || post.body}
              </UserText>
            </View>
            <View style={styles.storyEnd}>
              <PostStatus status={post.status} />
              <Icon name="forward" size={17} color={colors.mute} />
            </View>
          </Pressable>
        ))
      )}

      <SectionLabel>إعدادات المساحة</SectionLabel>
      <Card style={styles.linksCard}>
        {LINKS.map((link, index) => (
          <View key={link.key}>
            {index > 0 ? <Divider style={styles.linkDivider} /> : null}
            <Pressable
              onPress={() => navigation.navigate(link.route)}
              accessibilityRole="button"
              accessibilityLabel={link.label}
              style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
            >
              <View style={styles.linkIcon}>
                <Icon name={link.icon} size={17} color={colors.flame2} />
              </View>
              <View style={styles.linkText}>
                <Text variant="title" style={styles.linkLabel}>
                  {link.label}
                </Text>
                <Text variant="bodySm" numberOfLines={2}>
                  {link.hint}
                </Text>
              </View>
              <Icon name="forward" size={18} color={colors.mute} />
            </Pressable>
          </View>
        ))}
      </Card>

      <SectionLabel hint="مسار منفصل تماماً، بموافقة صريحة ومراجعة المؤسسة.">
        من المساحة الخاصة إلى السجل العام
      </SectionLabel>
      <Card style={styles.publicCard}>
        <View style={styles.publicHead}>
          <Icon name="shield" size={18} color={colors.goldInk} />
          <Text variant="title" style={styles.publicTitle}>
            لا يُنشر شيء تلقائياً
          </Text>
        </View>
        <Text variant="bodySm">
          مشاركاتك هنا لا تنتقل إلى سجل الشهداء العام. إن أردت لاحقاً اقتراح نصّ أو
          صورة للأرشيف العام، فالمسار منفصل ويوضّح بالضبط ما سيُنشر، ومن سيظهر اسمه،
          وكيف يمكن سحب الموافقة.
        </Text>
        <Button
          label="قراءة خطوات الموافقة"
          variant="outline"
          onPress={() => navigation.navigate('FamilyGuidelines')}
        />
      </Card>

      <Button
        label="تسجيل الخروج"
        variant="ghost"
        icon="logOut"
        fullWidth
        onPress={() => void leave()}
        style={styles.logout}
      />
      <Text variant="bodySm" style={styles.foot}>
        مساحة العائلات — مؤسسة فداء. لا تُستخدم هذه المساحة لطلب تبرّعات أو للدعاية
        الحزبية.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { gap: spacing.sm },
  profileHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  profileText: { flex: 1, gap: 2 },
  profileName: { fontSize: 21 },
  profileBadges: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  profileNote: { color: colors.mute },

  emptyCard: { gap: spacing.sm, alignItems: 'flex-start' },
  storyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.lineSoft,
    minHeight: 56,
  },
  storyText: { flex: 1, gap: 2 },
  storyEnd: { alignItems: 'flex-end', gap: spacing.xs },

  linksCard: { padding: 0, overflow: 'hidden' },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 70,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkText: { flex: 1, gap: 1 },
  linkLabel: { fontSize: 17 },
  linkDivider: { marginVertical: 0, marginHorizontal: spacing.md },

  publicCard: { gap: spacing.sm, backgroundColor: colors.soft },
  publicHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  publicTitle: { flex: 1 },

  logout: { marginTop: spacing.xl },
  foot: { marginTop: spacing.md, textAlign: 'center' },
  pressed: { backgroundColor: colors.soft },
});
