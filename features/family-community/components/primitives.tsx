/**
 * Private family space — visual primitives.
 *
 * The private area is visibly a room inside the archive, not a second product:
 * an olive threshold header with the horseshoe arch, ember index rules, paper
 * sheets, and monogram seals instead of photographs. Nothing here floats or
 * glows, and every control is labelled.
 */

import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text as RNText,
  View,
  type StyleProp,
  type TextProps as RNTextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Button,
  Card,
  Icon,
  LoadingState,
  Text,
} from '../../../components/ui';
import { ArchMark } from '../../../components/identity/ArchMark';
import {
  colors,
  fontSize,
  layout,
  radius,
  spacing,
  typography,
  type TextVariant,
} from '../../../lib/design-tokens';
import { FONTS, resolveFont } from '../../../lib/fonts';
import { useA11y } from '../../../lib/a11y';
import { useLocale } from '../../../lib/locale';
import { DEMO_MODE } from '../mock';
import { useFamily } from '../FamilyProvider';
import { initials } from '../utils';
import type { FamilyAccessStatus, FamilyTab } from '../types';
import { useAppNavigation } from '../../../navigation/types';

/* --------------------------------------------------------- raw user text */

/**
 * User-generated content keeps its own language, punctuation and direction.
 * It is rendered as-is: no translation, no rewriting, no auto-capitalisation.
 */
export function UserText({
  children,
  variant = 'body',
  style,
  ...rest
}: RNTextProps & { variant?: TextVariant }) {
  const { rtl } = useLocale();
  const { scale, settings } = useA11y();
  const base = typography[variant];
  const isDisplay =
    variant === 'display' ||
    variant === 'h1' ||
    variant === 'h2' ||
    variant === 'h3' ||
    variant === 'title';
  return (
    <RNText
      maxFontSizeMultiplier={2}
      style={[
        base,
        {
          fontSize: base.fontSize ? base.fontSize * scale : undefined,
          lineHeight: base.lineHeight
            ? base.lineHeight * scale * (settings.spacing === 'comfortable' ? 1.18 : 1)
            : undefined,
          fontFamily: isDisplay
            ? resolveFont(true, base.fontWeight)
            : resolveFont(false, base.fontWeight),
          textAlign: rtl ? 'right' : 'left',
          writingDirection: 'auto',
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}

/* ----------------------------------------------------------------- seal */

export function PrivateSeal({ light = true }: { light?: boolean }) {
  const tint = light ? colors.onFlame : colors.flame2;
  return (
    <View
      style={[styles.seal, { borderColor: tint }]}
      accessibilityLabel="خاص — للأعضاء الموثّقين"
      accessible
    >
      <Icon name="lock" size={12} color={tint} />
      <Text style={[styles.sealLabel, { color: tint }]}>خاص</Text>
    </View>
  );
}

/* --------------------------------------------------------------- header */

export function PrivateHeader({
  title,
  eyebrow = 'مساحة العائلات',
  subtitle,
  onBack,
  right,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.headerArch} pointerEvents="none">
        <ArchMark size={104} color={colors.onFlame} flameColor={colors.gold} />
      </View>
      <View style={styles.headerRow}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="رجوع"
            hitSlop={12}
            style={({ pressed }) => [styles.headerBack, pressed && styles.pressed]}
          >
            <Icon name="back" size={18} color={colors.onFlame} />
            <Text style={styles.headerBackLabel}>رجوع</Text>
          </Pressable>
        ) : (
          <View style={styles.headerBackSpacer} />
        )}
        {right ?? <PrivateSeal />}
      </View>
      <View style={styles.headerText}>
        <View style={styles.headerEyebrowRow}>
          <Icon name="lock" size={12} color={colors.onFlame} />
          <Text style={styles.headerEyebrow}>{eyebrow}</Text>
        </View>
        <Text style={styles.headerTitle} accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.headerSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------ inner nav */

const TABS: Array<{ key: FamilyTab; label: string; icon: string }> = [
  { key: 'community', label: 'المجتمع', icon: 'users' },
  { key: 'groups', label: 'المجموعات', icon: 'lock' },
  { key: 'messages', label: 'الرسائل', icon: 'message' },
  { key: 'space', label: 'مساحتي', icon: 'person' },
];

export function PrivateNav({
  active,
  onChange,
}: {
  active: FamilyTab;
  onChange: (tab: FamilyTab) => void;
}) {
  return (
    <View style={styles.nav} accessibilityLabel="أقسام المساحة الخاصة">
      {TABS.map((tab) => {
        const selected = tab.key === active;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={tab.label}
            style={({ pressed }) => [styles.navItem, pressed && styles.navPressed]}
          >
            <Icon name={tab.icon} size={22} color={selected ? colors.flame2 : colors.mute} />
            <Text style={[styles.navLabel, selected && styles.navLabelActive]} numberOfLines={1}>
              {tab.label}
            </Text>
            <View style={[styles.navRule, selected && styles.navRuleActive]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/* --------------------------------------------------------------- panels */

export function ArchPanel({
  children,
  arch = false,
  style,
}: {
  children: React.ReactNode;
  arch?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return <Card style={[styles.archPanel, arch && styles.archTop, style]}>{children}</Card>;
}

export function SectionLabel({
  children,
  hint,
  style,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.sectionLabel, style]}>
      <View style={styles.sectionRule} />
      <View style={styles.sectionLabelText}>
        <Text variant="title" style={styles.sectionLabelTitle}>
          {children}
        </Text>
        {hint ? (
          <Text variant="bodySm" style={styles.sectionLabelHint}>
            {hint}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export function Monogram({
  name,
  size = 40,
  tone = 'soft',
}: {
  name: string;
  size?: number;
  tone?: 'soft' | 'olive';
}) {
  const latin = /[A-Za-z]/.test(name);
  return (
    <View
      style={[
        styles.monogram,
        {
          width: size,
          height: size,
          borderTopLeftRadius: Math.round(size * 0.42),
          borderTopRightRadius: Math.round(size * 0.42),
          borderBottomLeftRadius: radius.sm,
          borderBottomRightRadius: radius.sm,
          backgroundColor: tone === 'olive' ? colors.flame : colors.soft,
          borderColor: tone === 'olive' ? colors.flame : colors.line,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <RNText
        style={{
          color: tone === 'olive' ? colors.onFlame : colors.flame2,
          fontFamily: latin ? FONTS.cinzel : FONTS.display,
          fontSize: Math.round(size * 0.34),
          lineHeight: Math.round(size * 0.46),
        }}
      >
        {initials(name)}
      </RNText>
    </View>
  );
}

export function IndexNumber({ value }: { value: string }) {
  return (
    <RNText style={styles.indexNumber} accessibilityElementsHidden importantForAccessibility="no">
      {value}
    </RNText>
  );
}

/* -------------------------------------------------------------- toggle */

export function ToggleRow({
  label,
  hint,
  value,
  onPress,
  disabled = false,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.toggleRow, pressed && !disabled && styles.pressed]}
    >
      <View style={styles.toggleText}>
        <Text variant="title">{label}</Text>
        {hint ? <Text variant="bodySm">{hint}</Text> : null}
      </View>
      <View style={styles.toggleState}>
        <Text variant="caption" style={value ? styles.toggleOn : undefined}>
          {value ? 'مفعّل' : 'متوقّف'}
        </Text>
        <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
          <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
        </View>
      </View>
    </Pressable>
  );
}

/* --------------------------------------------------------------- errors */

export function InlineError({ message }: { message: string }) {
  return (
    <View style={styles.errorNotice} accessibilityRole="alert">
      <Icon name="info" size={14} color={colors.err} />
      <Text variant="bodySm" style={styles.errorText}>
        {message}
      </Text>
    </View>
  );
}

/* ----------------------------------------------------------- demo panel */

const ACCESS_LABELS: Array<{ status: FamilyAccessStatus; label: string }> = [
  { status: 'not_authenticated', label: 'غير مسجّل' },
  { status: 'not_started', label: 'لم يبدأ' },
  { status: 'pending_review', label: 'قيد المراجعة' },
  { status: 'needs_information', label: 'يحتاج معلومات' },
  { status: 'approved', label: 'موثّق' },
  { status: 'rejected', label: 'مرفوض' },
  { status: 'suspended', label: 'موقوف' },
];

/**
 * Review-only control. It is clearly marked, lives behind `DEMO_MODE`, and is
 * not a client-side role: it only tells the demo adapter which server state to
 * imitate so every screen can be reviewed.
 */
export function DemoPanel() {
  const { snapshot, setDemoAccess, setNetwork, resetDemo } = useFamily();
  if (!DEMO_MODE || !snapshot) return null;
  const activeStatus = snapshot.access.status;
  const offline = snapshot.network === 'offline';

  return (
    <View style={styles.demo} accessibilityLabel="أدوات العرض التجريبي">
      <View style={styles.demoHead}>
        <Icon name="code" size={14} color={colors.goldInk} />
        <Text variant="caption" style={styles.demoTitle}>
          عرض تجريبي فقط — بيانات وهمية. هذا الشريط لا يظهر في المنتج النهائي.
        </Text>
      </View>
      <Text variant="caption" style={styles.demoLabel}>
        حالة الوصول التي يفترضها العرض
      </Text>
      <View style={styles.demoChips}>
        {ACCESS_LABELS.map((item) => {
          const active = item.status === activeStatus;
          return (
            <Pressable
              key={item.status}
              onPress={() => void setDemoAccess(item.status)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`محاكاة الحالة: ${item.label}`}
              style={[styles.demoChip, active && styles.demoChipActive]}
            >
              <Text variant="caption" style={[styles.demoChipLabel, active && styles.demoChipLabelActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.demoRow}>
        <Pressable
          onPress={() => void setNetwork(offline ? 'online' : 'offline')}
          accessibilityRole="button"
          accessibilityState={{ selected: offline }}
          accessibilityLabel="محاكاة انقطاع الشبكة"
          style={[styles.demoChip, offline && styles.demoChipActive]}
        >
          <Text variant="caption" style={[styles.demoChipLabel, offline && styles.demoChipLabelActive]}>
            {offline ? 'محاكاة الانقطاع: مفعّلة' : 'محاكاة الانقطاع: متوقّفة'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void resetDemo()}
          accessibilityRole="button"
          accessibilityLabel="إعادة تعيين بيانات العرض"
          style={styles.demoChip}
        >
          <Text variant="caption" style={styles.demoChipLabel}>
            إعادة التعيين
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

/* --------------------------------------------------------------- guard */

export function PrivateGuard({ children }: { children: React.ReactNode }) {
  const { snapshot, loading } = useFamily();
  const navigation = useAppNavigation();

  if (loading || !snapshot) {
    return (
      <View style={styles.guard}>
        <LoadingState label="جارٍ التحقّق من العضوية…" />
      </View>
    );
  }

  if (snapshot.access.status !== 'approved') {
    return (
      <View style={styles.guard}>
        <ArchPanel arch style={styles.guardPanel}>
          <View style={styles.guardIcon}>
            <Icon name="lock" size={22} color={colors.flame2} />
          </View>
          <Text variant="h3" style={styles.guardTitle}>
            هذه المساحة خاصة
          </Text>
          <Text variant="body" style={styles.guardBody}>
            لا يظهر محتوى مساحة العائلات إلا للأعضاء الموثّقين. تابع حالة طلبك أو
            اقرأ كيف يعمل التحقّق.
          </Text>
          <Button
            label="متابعة حالة الطلب"
            fullWidth
            onPress={() => navigation.replace('FamilyAccess')}
            style={styles.guardAction}
          />
          <Button
            label="العودة إلى المساحة التعريفية"
            variant="ghost"
            fullWidth
            onPress={() => navigation.replace('FamilyGate')}
          />
        </ArchPanel>
      </View>
    );
  }

  return <>{children}</>;
}

/* -------------------------------------------------------------- styles */

const styles = StyleSheet.create({
  seal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  sealLabel: { fontSize: 12, fontWeight: '700', lineHeight: 17 },

  header: {
    backgroundColor: colors.flame,
    paddingHorizontal: layout.gutter,
    paddingBottom: spacing.lg,
    borderBottomWidth: 3,
    borderBottomColor: colors.gold,
    overflow: 'hidden',
  },
  headerArch: {
    position: 'absolute',
    top: -14,
    end: -18,
    opacity: 0.22,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    gap: spacing.sm,
  },
  headerBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    marginStart: -spacing.sm,
    borderRadius: radius.sm,
  },
  headerBackSpacer: { minHeight: 48 },
  headerBackLabel: { fontSize: 17, fontWeight: '700', color: colors.onFlame },
  headerText: { marginTop: spacing.xs },
  headerEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  headerEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.onFlame,
    textAlign: 'right',
    lineHeight: 17,
  },
  headerTitle: {
    fontSize: 30,
    lineHeight: 44,
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: colors.onFlame,
    textAlign: 'right',
  },
  headerSubtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.onFlame,
    opacity: 0.95,
    textAlign: 'right',
    marginTop: 2,
  },

  nav: {
    flexDirection: 'row',
    backgroundColor: colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  navItem: {
    flex: 1,
    minHeight: 70,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 2,
    paddingTop: spacing.sm,
  },
  navPressed: { backgroundColor: colors.soft },
  navLabel: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: colors.mute,
    textAlign: 'center',
  },
  navLabelActive: { color: colors.flame2 },
  navRule: {
    width: 22,
    height: 2,
    backgroundColor: 'transparent',
    marginTop: 2,
    borderRadius: 1,
  },
  navRuleActive: { backgroundColor: colors.flame },

  archPanel: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  archTop: {
    borderTopLeftRadius: 86,
    borderTopRightRadius: 86,
    paddingTop: spacing.xxl,
  },

  sectionLabel: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionRule: {
    width: 16,
    height: 2,
    marginTop: 8,
    backgroundColor: colors.gold,
    borderRadius: 1,
  },
  sectionLabelText: { flex: 1 },
  sectionLabelTitle: { color: colors.ink2 },
  sectionLabelHint: { marginTop: 2 },

  monogram: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  indexNumber: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: colors.goldInk,
    letterSpacing: 0.5,
    textAlign: 'left',
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.lineSoft,
    minHeight: 64,
  },
  toggleText: { flex: 1, gap: 2 },
  toggleState: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  toggleOn: { color: colors.flame2, fontWeight: '700' },
  switchTrack: {
    width: 56,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.soft,
    padding: 2,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  switchTrackOn: { backgroundColor: colors.flame, borderColor: colors.flame },
  switchThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
  },
  switchThumbOn: { borderColor: colors.flame, alignSelf: 'flex-end' },

  errorNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.bgErr,
    borderWidth: 1,
    borderColor: colors.err,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  errorText: { flex: 1, color: colors.err },

  demo: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.gold,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.xl,
    backgroundColor: colors.goldSoft,
  },
  demoHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  demoTitle: { flex: 1, color: colors.goldInk },
  demoLabel: { color: colors.goldInk, fontWeight: '600' },
  demoChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  demoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  demoChip: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    minHeight: 34,
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  demoChipActive: { backgroundColor: colors.flame, borderColor: colors.flame },
  demoChipLabel: { color: colors.goldInk, fontWeight: '600' },
  demoChipLabelActive: { color: colors.onFlame },

  guard: { flex: 1, backgroundColor: colors.bg, padding: layout.gutter },
  guardPanel: { marginTop: spacing.xl },
  guardIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guardTitle: { marginTop: spacing.sm },
  guardBody: { marginBottom: spacing.sm },
  guardAction: { marginTop: spacing.sm },

  pressed: { opacity: 0.78 },
});
