/**
 * Settings — language and reading preferences in one calm place.
 * Everything here is stored on this device and changes the whole app live.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  PageHeader,
  Screen,
  SectionTitle,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, spacing } from '../lib/design-tokens';
import { useLocale } from '../lib/locale';
import { useA11y, type TextSize } from '../lib/a11y';
import { LOCALE_LABEL, LOCALES, type Locale } from '../lib/i18n';
import { loadThemeMode, saveThemeMode, type ThemeMode } from '../lib/theme';
import { useAppNavigation } from '../navigation/types';

const SIZES: TextSize[] = ['normal', 'large', 'larger', 'largest'];
const SIZE_LABEL: Record<TextSize, string> = {
  normal: 'عادي',
  large: 'كبير',
  larger: 'أكبر',
  largest: 'أكبر جداً',
};

const THEMES: Array<{ mode: ThemeMode; label: string }> = [
  { mode: 'light', label: 'فاتح' },
  { mode: 'dark', label: 'داكن' },
  { mode: 'system', label: 'حسب الجهاز' },
];

export default function SettingsScreen() {
  const navigation = useAppNavigation();
  const { locale, setLocale } = useLocale();
  const { settings, set, reset } = useA11y();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  useEffect(() => {
    void loadThemeMode().then(setThemeMode);
  }, []);

  return (
    <Screen
      header={
        <PageHeader
          title="الإعدادات"
          eyebrow="اللغة وإمكانية الوصول"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <SectionTitle title="المظهر" hint="فاتح أو داكن أو حسب الجهاز" />
      <View style={styles.chipRow}>
        {THEMES.map((item) => (
          <Chip
            key={item.mode}
            label={item.label}
            active={themeMode === item.mode}
            onPress={() => {
              setThemeMode(item.mode);
              void saveThemeMode(item.mode);
            }}
          />
        ))}
      </View>
      <Text variant="bodySm" style={styles.themeNote}>
        اختيار المظهر يعيد تحميل التطبيق لتطبيقه على كل الشاشات.
      </Text>
      <SectionTitle title="اللغة" hint="تُحفظ على هذا الجهاز فقط" />
      <View style={styles.chipRow}>
        {LOCALES.map((item: Locale) => (
          <Chip
            key={item}
            label={LOCALE_LABEL[item]}
            active={locale === item}
            onPress={() => setLocale(item)}
          />
        ))}
      </View>
      <Card style={styles.noteCard}>
        <Text variant="title">التونسية (دارجة)</Text>
        <Text variant="bodySm" style={styles.noteText}>
          قيد المراجعة التحريرية — غير متاحة بعد. لا تُضاف ترجمة آلية للنصوص التاريخية
          ولا للشهادات.
        </Text>
      </Card>

      <SectionTitle title="حجم النص" hint="يكبّر كل نصوص التطبيق" />
      <View style={styles.chipRow}>
        {SIZES.map((size) => (
          <Chip
            key={size}
            label={SIZE_LABEL[size]}
            active={settings.textSize === size}
            onPress={() => set('textSize', size)}
          />
        ))}
      </View>

      <SectionTitle title="القراءة والحركة" hint="إعدادات إضافية، لا تعوّض إمكانية الوصول الافتراضية" />
      <Card style={styles.optionsCard}>
        <Option
          label="تباعد مريح"
          hint="يزيد تباعد السطور والفقرات."
          active={settings.spacing === 'comfortable'}
          onPress={() =>
            set('spacing', settings.spacing === 'comfortable' ? 'normal' : 'comfortable')
          }
        />
        <Option
          label="إبراز الروابط"
          hint="يُظهر كل رابط داخل النصوص بخطّ تحت."
          active={settings.links === 'always'}
          onPress={() => set('links', settings.links === 'always' ? 'normal' : 'always')}
        />
        <Option
          label="تقليل الحركة"
          hint="يوقف الحركات والانتقالات غير الضرورية."
          active={settings.motion === 'reduce'}
          onPress={() => set('motion', settings.motion === 'reduce' ? 'system' : 'reduce')}
        />
      </Card>

      <Button
        label="استعادة الإعدادات الافتراضية"
        variant="ghost"
        fullWidth
        onPress={reset}
        style={styles.reset}
      />

      <InfoNote>
        <Text variant="bodySm">
          تُحفظ هذه الإعدادات على هذا الجهاز فقط ولا تُرسل إلى أيّ خدمة. يمكنك دائماً
          استعمال تكبير المتصفّح وإعدادات النظام (حجم الخط، التباين، تقليل الحركة)، وهي
          تبقى فعّالة إلى جانب هذه الخيارات.
        </Text>
      </InfoNote>
    </Screen>
  );
}

function Option({
  label,
  hint,
  active,
  onPress,
}: {
  label: string;
  hint: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.option}>
      <View style={styles.optionText}>
        <Text variant="title">{label}</Text>
        <Text variant="bodySm" style={styles.optionHint}>{hint}</Text>
      </View>
      <Chip label={active ? 'مفعّل' : 'متوقّف'} active={active} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  themeNote: { marginTop: spacing.sm, marginBottom: spacing.md },
  noteCard: { marginTop: spacing.md, gap: spacing.xs, backgroundColor: colors.soft },
  noteText: { fontSize: 15, lineHeight: 24 },
  optionsCard: { gap: spacing.lg },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flexWrap: 'wrap',
  },
  optionText: { flex: 1, minWidth: 180, gap: 2 },
  optionHint: { fontSize: 15, lineHeight: 23 },
  reset: { marginTop: spacing.lg },
});
