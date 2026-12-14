/**
 * Private-space preferences. Each control describes exactly what changes, and
 * nothing here strengthens or weakens the server's access rule.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Chip,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  InlineError,
  PrivateHeader,
  SectionLabel,
  ToggleRow,
} from '../../features/family-community/components/primitives';
import { useAppNavigation } from '../../navigation/types';
import type { FamilyPreferences } from '../../features/family-community/types';

export default function FamilySettingsScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, setPreferences } = useFamily();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!snapshot) return null;

  const preferences = snapshot.preferences;

  const update = async (key: string, patch: Partial<FamilyPreferences>, note: string) => {
    setBusy(key);
    setError(null);
    try {
      await setPreferences(patch);
      await AccessibilityInfo.announceForAccessibility(translate(note, locale));
    } catch {
      setError(translate('تعذّر حفظ الإعداد. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen
      header={
        <PrivateHeader
          title="الخصوصية والإشعارات"
          eyebrow="مساحة العائلات"
          subtitle="إعدادات المساحة الخاصة فقط"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Card style={styles.scopeCard}>
        <View style={styles.scopeHead}>
          <Icon name="lock" size={16} color={colors.flame2} />
          <Text variant="title" style={styles.scopeTitle}>
            {translate('هذه الإعدادات لا تغيّر من يمكنه الدخول', locale)}
          </Text>
        </View>
        <Text variant="bodySm">
          {translate(
            'العضوية والتحقّق يقرّرهما الخادم والمؤسسة. ما هنا يخصّ الإشعارات والظهور داخل المساحة فقط.',
            locale,
          )}
        </Text>
      </Card>

      {error ? <InlineError message={error} /> : null}

      <SectionLabel hint="ما يظهر على شاشة القفل أو في مركز الإشعارات.">
        معاينة الإشعارات
      </SectionLabel>
      <Card style={styles.previewCard}>
        <Text variant="bodySm">
          {translate(
            'المعاينة العامة لا تُظهر اسم المرسل ولا نصّ الرسالة. المعاينة الكاملة تُظهر النصّ على شاشة القفل.',
            locale,
          )}
        </Text>
        <View style={styles.chips}>
          <Chip
            label="معاينة عامة"
            active={preferences.notificationPreview === 'generic'}
            onPress={() =>
              void update(
                'preview',
                { notificationPreview: 'generic' },
                'ضُبطت المعاينة العامة.',
              )
            }
          />
          <Chip
            label="معاينة كاملة"
            active={preferences.notificationPreview === 'full'}
            onPress={() =>
              void update(
                'preview',
                { notificationPreview: 'full' },
                'ضُبطت المعاينة الكاملة.',
              )
            }
          />
        </View>
        <Badge
          label={
            preferences.notificationPreview === 'generic'
              ? 'المعاينة العامة موصى بها'
              : 'النصّ قد يظهر على شاشة القفل'
          }
          tone={preferences.notificationPreview === 'generic' ? 'ok' : 'warn'}
        />
      </Card>

      <SectionLabel>التنبيهات</SectionLabel>
      <Card style={styles.toggles}>
        <ToggleRow
          label="إشعارات المساحة"
          hint="تنبيه عند وصول طلب محادثة أو رسالة جديدة."
          value={preferences.push}
          disabled={busy === 'push'}
          onPress={() =>
            void update(
              'push',
              { push: !preferences.push },
              preferences.push ? 'أُوقفت إشعارات المساحة.' : 'فُعّلت إشعارات المساحة.',
            )
          }
        />
        <ToggleRow
          label="إشعارات المجموعات"
          hint="تنبيه عند مشاركة جديدة في مجموعة انضممت إليها."
          value={preferences.groupNotifications}
          disabled={busy === 'groups'}
          onPress={() =>
            void update(
              'groups',
              { groupNotifications: !preferences.groupNotifications },
              preferences.groupNotifications
                ? 'أُوقفت إشعارات المجموعات.'
                : 'فُعّلت إشعارات المجموعات.',
            )
          }
        />
      </Card>

      <SectionLabel hint="يخصّ ظهورك للأعضاء الآخرين داخل المساحة.">
        الظهور
      </SectionLabel>
      <Card style={styles.toggles}>
        <ToggleRow
          label="يمكن للأعضاء إيجادي"
          hint="عند الإيقاف، لا يظهر اسمك في دليل بدء المحادثة. لا يمكن إخفاء مشاركاتك عن جمهورها."
          value={preferences.discoverable}
          disabled={busy === 'discoverable'}
          onPress={() =>
            void update(
              'discoverable',
              { discoverable: !preferences.discoverable },
              preferences.discoverable
                ? 'أُخفي اسمك من الدليل.'
                : 'أصبح اسمك ظاهراً في الدليل.',
            )
          }
        />
      </Card>

      <SectionLabel>الإدارة</SectionLabel>
      <View style={styles.links}>
        <Button
          label="الأعضاء المحظورون"
          variant="ghost"
          icon="ban"
          fullWidth
          onPress={() => navigation.navigate('FamilyBlocked')}
        />
        <Button
          label="قواعد المجتمع والمساعدة"
          variant="ghost"
          icon="book"
          fullWidth
          onPress={() => navigation.navigate('FamilyGuidelines')}
        />
      </View>

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'لا تُخزَّن نسخة من المحتوى الخاص في ذاكرة تخزين عامة أو في خدمة عامل (service worker). تُحفظ التفضيلات على هذا الجهاز ثم في حسابك.',
            locale,
          )}
        </Text>
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scopeCard: { gap: spacing.xs, backgroundColor: colors.soft },
  scopeHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  scopeTitle: { flex: 1 },
  previewCard: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  toggles: { paddingVertical: 0 },
  links: { gap: spacing.sm },
});
