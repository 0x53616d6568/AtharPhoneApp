/**
 * More — every secondary destination, plus what the app stores on the device.
 */

import React, { useState } from 'react';
import { Alert, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { Card, Divider, Icon, PageHeader, Screen, Text } from '../components/ui';
import { ArchMark } from '../components/identity/ArchMark';
import { DemoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { API_BASE } from '../lib/api';
import { storage } from '../lib/storage';
import { appT } from '../lib/strings';
import { FONTS } from '../lib/fonts';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';

type Row = {
  label: string;
  hint?: string;
  icon: string;
  screen?: keyof RootStackParamList;
  url?: string;
};

const SECTIONS: Array<{ title: string; rows: Row[] }> = [
  {
    title: 'مساحة خاصة',
    rows: [
      {
        label: 'مساحة العائلات',
        hint: 'للأعضاء الموثّقين — لا تظهر للزوار',
        icon: 'lock',
        screen: 'FamilyGate',
      },
    ],
  },
  {
    title: 'اللغة وإمكانية الوصول',
    rows: [
      {
        label: 'الإعدادات',
        hint: 'اللغة، حجم النص، التباعد، تقليل الحركة',
        icon: 'settings',
        screen: 'Settings',
      },
    ],
  },
  {
    title: 'الذاكرة',
    rows: [
      {
        label: 'النصب التذكارية',
        hint: 'الأماكن التي تحفظ الأسماء',
        icon: 'pin',
        screen: 'Monuments',
      },
      {
        label: 'الخط الزمني',
        hint: 'الأيام التسعة والعشرون',
        icon: 'calendar',
        screen: 'Timeline',
      },
      {
        label: 'إحصائيات',
        hint: 'السجل بالأرقام',
        icon: 'register',
        screen: 'Stats',
      },
    ],
  },
  {
    title: 'المشاركة',
    rows: [
      {
        label: 'شارك شهادة',
        hint: 'للعائلات، بموافقة صريحة',
        icon: 'testimony',
        screen: 'Testify',
      },
      {
        label: 'متابعة شهادة',
        hint: 'بحسب رمز التتبّع',
        icon: 'search',
        screen: 'Track',
      },
      {
        label: 'كيف تساهم',
        hint: 'دون أيّ تبرّع مالي',
        icon: 'users',
        screen: 'Contribute',
      },
    ],
  },
  {
    title: 'المنصّة',
    rows: [
      {
        label: 'اسأل الأثر',
        hint: 'سؤال بلغتك عن السجل',
        icon: 'info',
        screen: 'Ask',
      },
      {
        label: 'البيانات المفتوحة',
        hint: 'API وملفّات للتحميل',
        icon: 'code',
        screen: 'Developers',
      },
      {
        label: 'حماية المعطيات الشخصية',
        hint: 'ما نحفظه وما لا ننشره',
        icon: 'shield',
        screen: 'Privacy',
      },
    ],
  },
];

export default function MoreScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const app = appT(locale);
  const [cleared, setCleared] = useState(false);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const clearNow = () => {
    void storage.clear().then(() => setCleared(true));
  };

  const confirmClear = () => {
    // `Alert` is a no-op in react-native-web; fall back to the browser dialog.
    if (Platform.OS === 'web') {
      const dialog = (globalThis as { confirm?: (message: string) => boolean }).confirm;
      if (typeof dialog === 'function') {
        if (dialog(translate('سيُحذف آخر محتوى محفوظ على هذا الجهاز، بما في ذلك شموعك المحلّية.', locale))) {
          clearNow();
        }
        return;
      }
    }

    Alert.alert(
      translate('مسح المحتوى المحفوظ', locale),
      translate('سيُحذف آخر محتوى محفوظ على هذا الجهاز، بما في ذلك شموعك المحلّية. لن يؤثّر ذلك في السجل.', locale),
      [
        { text: translate('إلغاء', locale), style: 'cancel' },
        { text: translate('مسح', locale), style: 'destructive', onPress: clearNow },
      ],
    );
  };

  return (
    <Screen header={<PageHeader title="المزيد" eyebrow="المنصّة" />}>
      <DemoNote />

      {SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text variant="label" style={styles.sectionLabel}>
            {section.title}
          </Text>
          <Card style={styles.menuCard}>
            {section.rows.map((row, index) => (
              <View key={row.label}>
                {index > 0 ? <Divider style={styles.menuDivider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={translate(row.label, locale)}
                  onPress={() => {
                    if (row.screen) navigation.navigate(row.screen as never);
                    else if (row.url) void Linking.openURL(row.url);
                  }}
                  style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
                >
                  <View style={styles.menuIcon}>
                    <Icon name={row.icon} size={17} color={colors.flame} />
                  </View>
                  <View style={styles.menuText}>
                    <Text variant="title" style={styles.menuLabel}>
                      {row.label}
                    </Text>
                    {row.hint ? (
                      <Text variant="caption" numberOfLines={1}>
                        {row.hint}
                      </Text>
                    ) : null}
                  </View>
                  <Icon name="forward" size={20} color={colors.mute} />
                </Pressable>
              </View>
            ))}
          </Card>
        </View>
      ))}

      <View style={styles.section}>
        <Text variant="label" style={styles.sectionLabel}>
          الجهاز
        </Text>
        <Card style={styles.menuCard}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={translate('مسح المحتوى المحفوظ', locale)}
            onPress={confirmClear}
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
          >
            <View style={styles.menuIcon}>
              <Icon name="close" size={16} color={colors.err} />
            </View>
            <View style={styles.menuText}>
              <Text variant="title" style={styles.menuLabel}>
                {cleared ? 'تمّ المسح' : 'مسح المحتوى المحفوظ'}
              </Text>
              <Text variant="caption">البيانات المحفوظة للعمل دون اتصال</Text>
            </View>
            <Icon name="forward" size={20} color={colors.mute} />
          </Pressable>
        </Card>
      </View>

      <View style={styles.about}>
        <ArchMark size={38} />
        <Text style={[styles.aboutName, locale !== 'ar' && styles.aboutNameLatin]}>
          {locale === 'ar' ? app('name') : 'ATHAR'}
        </Text>
        <Text variant="caption" style={styles.aboutLine}>
          {app('longName')}
        </Text>
        <Text variant="caption" style={styles.aboutLine}>
          {translate('الإصدار {version}', locale, { version })}
        </Text>
        <Text variant="caption" style={styles.aboutLine} numberOfLines={2} ellipsizeMode="middle" selectable>
          {API_BASE}
        </Text>
        <Text variant="caption" style={styles.aboutLine}>
          {app('owner')}
        </Text>
        <Text variant="caption" style={[styles.aboutLine, styles.aboutDim]}>
          كل الأسماء والسير المعروضة في هذه النسخة التجريبية وهميّة.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.lg },
  sectionLabel: { marginBottom: spacing.sm },
  menuCard: { padding: 0, overflow: 'hidden' },
  menuDivider: { marginVertical: 0, marginHorizontal: spacing.md },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 58,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: { flex: 1, gap: 2 },
  menuLabel: { fontSize: 15 },
  pressed: { backgroundColor: colors.soft },

  about: { alignItems: 'center', gap: 4, marginTop: spacing.md, paddingHorizontal: spacing.md },
  aboutName: { fontSize: 26, lineHeight: 36, fontFamily: FONTS.wordmark, color: colors.ink, letterSpacing: 0 },
  aboutNameLatin: { fontFamily: FONTS.cinzel, fontSize: 18, letterSpacing: 4 },
  aboutLine: { textAlign: 'center', color: colors.mute, maxWidth: '100%' },
  aboutDim: { marginTop: spacing.sm, color: colors.ink2 },
});
