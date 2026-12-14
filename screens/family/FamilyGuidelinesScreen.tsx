/**
 * Community guidelines and the boundaries of the private space.
 * Written as institutional copy, not product marketing: what is allowed, what
 * moderation can see, how to report, and how the public archive differs.
 */

import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { SITE_BASE } from '../../lib/api';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  PrivateHeader,
  PrivateSeal,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import { useAppNavigation } from '../../navigation/types';

const EXPECTATIONS = [
  {
    icon: 'shield',
    title: 'الموافقة قبل المشاركة',
    body: 'لا تنشر صورة أو خبراً أو تفصيلاً يخصّ عائلة أخرى دون إذنها. الموافقة الصامتة ليست موافقة.',
  },
  {
    icon: 'users',
    title: 'الاستماع قبل الردّ',
    body: 'لكلّ عائلة روايتها ووتيرتها. لا تصحّح ذكرى أحد أو تفرض تفسيراً واحداً للفقد.',
  },
  {
    icon: 'ban',
    title: 'لا حزب ولا تبرّع',
    body: 'المساحة للتواصل العائلي. لا دعوة حزبية، ولا جمع أموال، ولا تسويق، ولا استعمال سياسي.',
  },
  {
    icon: 'lock',
    title: 'الخصوصية ليست خياراً',
    body: 'لا تُخرج نصّاً أو صورة من المساحة إلى شبكة عامة أو مجموعة خارجية دون موافقة واضحة.',
  },
] as const;

export default function FamilyGuidelinesScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot } = useFamily();
  const approved = snapshot?.access.status === 'approved';

  return (
    <Screen
      header={
        <PrivateHeader
          title="قواعد المجتمع"
          eyebrow="مساحة العائلات"
          subtitle="الإشراف، الخصوصية، والفرق عن السجل العام"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <ArchPanel arch style={styles.intro}>
        <View style={styles.introHead}>
          <PrivateSeal light={false} />
          <Text variant="label" style={styles.introLabel}>
            {translate('وثيقة توجيهية', locale)}
          </Text>
        </View>
        <Text variant="h2" style={styles.introTitle}>
          {translate('مساحة للعائلات، لا منصّة عامة', locale)}
        </Text>
        <UserText variant="body" style={styles.introBody}>
          {translate(
            'هذه المساحة خاصّة بالعائلات التي تتحقّق المؤسسة من صلتها بالشهيد. القواعد هنا تحمي الخصوصية وتضمن مراجعة ما يُنشر. وهي لا تُغيّر حقوقك في السجل العام ولا تُلزمك بالمشاركة.',
            locale,
          )}
        </UserText>
      </ArchPanel>

      <SectionLabel hint="أربع توقّعات أساسية.">ما نتوقّعه من كل عضو</SectionLabel>
      <View style={styles.expectations}>
        {EXPECTATIONS.map((item) => (
          <Card key={item.title} style={styles.expectation}>
            <View style={styles.expectationHead}>
              <View style={styles.expectationIcon}>
                <Icon name={item.icon} size={16} color={colors.flame2} />
              </View>
              <Text variant="title" style={styles.expectationTitle}>
                {translate(item.title, locale)}
              </Text>
            </View>
            <Text variant="bodySm">{translate(item.body, locale)}</Text>
          </Card>
        ))}
      </View>

      <SectionLabel>الإشراف وما يمكن أن يراه</SectionLabel>
      <Card style={styles.section}>
        <Text variant="bodySm">
          {translate(
            'يراجع المشرفون المشاركات قبل اعتمادها داخل المجتمع أو المجموعة، وقد يطّلعون على المحادثات عند وجود بلاغ أو ضرورة تتعلّق بالسلامة أو القانون. الوصول محدود بالمشرفين المخوّلين ومسجّل في سجل تدقيق.',
            locale,
          )}
        </Text>
        <View style={styles.statement}>
          <Icon name="info" size={14} color={colors.warn} />
          <Text variant="bodySm" style={styles.statementText}>
            {translate(
              'لا ندّعي تشفيراً طرفاً لطرف. الرسائل محميّة أثناء النقل وفي التخزين، لكنّها ليست غير قابلة للوصول من طرف المؤسسة.',
              locale,
            )}
          </Text>
        </View>
      </Card>

      <SectionLabel>الإبلاغ والحظر</SectionLabel>
      <Card style={styles.section}>
        <Text variant="bodySm">
          {translate(
            'يمكنك الإبلاغ عن مشاركة أو تعليق أو محادثة أو مجموعة. البلاغ سرّي ولا يحذف المحتوى تلقائياً؛ القرار لفريق الإشراف. ويمكنك حظر عضو بنفسك في أيّ وقت، وفكّ الحظر لاحقاً.',
            locale,
          )}
        </Text>
        <View style={styles.sectionActions}>
          <Button
            label="الأعضاء المحظورون"
            variant="ghost"
            icon="ban"
            fullWidth
            onPress={() => navigation.navigate('FamilyBlocked')}
          />
          <Button
            label="الخصوصية والإشعارات"
            variant="ghost"
            icon="settings"
            fullWidth
            onPress={() => navigation.navigate('FamilySettings')}
          />
        </View>
      </Card>

      <SectionLabel>المغادرة والانسحاب</SectionLabel>
      <Card style={styles.section}>
        <Text variant="bodySm">
          {translate(
            'يمكنك مغادرة أيّ مجموعة أو محادثة في أيّ وقت. المغادرة لا تحذف ما شاركته سابقاً من أرشيف المجموعة، لكنّها توقف وصولك إلى محتواها الجديد. ويمكن للمؤسسة إيقاف عضوية أو إنهاؤها عند مخالفة القواعد أو بناءً على طلب العائلة.',
            locale,
          )}
        </Text>
      </Card>

      <SectionLabel>من المساحة الخاصة إلى السجل العام</SectionLabel>
      <Card style={styles.public}>
        <View style={styles.publicHead}>
          <Icon name="archive" size={17} color={colors.goldInk} />
          <Text variant="title" style={styles.publicTitle}>
            {translate('مساران منفصلان', locale)}
          </Text>
        </View>
        <Text variant="bodySm">
          {translate(
            'ما تكتبه هنا لا يُنشر في سجل الشهداء العام ولا في الصفحة الرئيسية. اقتراح نصّ أو صورة للأرشيف العام مسار منفصل: يوضّح ما سيُنشر، ومن سيظهر اسمه، ويطلب موافقة صريحة، ثم يراجعه فريق المؤسسة قبل أيّ نشر.',
            locale,
          )}
        </Text>
        <Button
          label="الموقع الرسمي"
          variant="outline"
          icon="forward"
          fullWidth
          onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/about`)}
        />
      </Card>

      <SectionLabel>البيانات والاحتفاظ</SectionLabel>
      <Card style={styles.section}>
        <Text variant="bodySm">
          {translate(
            'تُحفظ بيانات العضوية والمشاركات والرسائل على خوادم المؤسسة وفق مدد احتفاظ معلنة. لا تُستخدم قصص العائلات لتدريب نماذج آلية ولا لأيّ غرض تسويقي. ويمكنك طلب حذف حسابك أو تصحيح معلوماتك عبر المؤسسة.',
            locale,
          )}
        </Text>
      </Card>

      <Text variant="bodySm" style={styles.foot}>
        {approved
          ? translate(
              'أنت عضو موثّق. تبقى هذه الصفحة متاحة من «مساحتي» في أيّ وقت.',
              locale,
            )
          : translate(
              'يمكن قراءة هذه القواعد قبل الانضمام. لا تكشف أيّ أسماء أو محتوى خاص.',
              locale,
            )}
      </Text>
      <Button
        label="العودة"
        variant="ghost"
        fullWidth
        onPress={() => navigation.goBack()}
        style={styles.back}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.sm },
  introHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  introLabel: { color: colors.goldInk },
  introTitle: { fontSize: 25, lineHeight: 38 },
  introBody: { lineHeight: 29 },

  expectations: { gap: spacing.sm },
  expectation: { gap: spacing.sm },
  expectationHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  expectationIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expectationTitle: { flex: 1 },

  section: { gap: spacing.sm },
  statement: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.bgWarn,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  statementText: { flex: 1, color: colors.warn },
  sectionActions: { gap: spacing.sm, marginTop: spacing.xs },

  public: { gap: spacing.sm, backgroundColor: colors.soft },
  publicHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  publicTitle: { flex: 1 },

  foot: { marginTop: spacing.xl, textAlign: 'center' },
  back: { marginTop: spacing.sm },
});
