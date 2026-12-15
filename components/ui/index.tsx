/**
 * Athar UI kit — the only place where visual primitives are defined.
 * Every screen composes these components so spacing, colour and type stay
 * consistent with the web design system.
 *
 * "The Living Memory Archive": flat paper surfaces, olive actions, ember
 * indexing accents. No ornament, no elevation, no decorative glyphs.
 */

import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text as RNText,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps as RNTextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import {
  colors,
  fontSize,
  layout,
  radius,
  shadows,
  spacing,
  typography,
  type TextVariant,
} from '../../lib/design-tokens';
import { commonT } from '../../lib/strings';
import { startAlign, useLocale } from '../../lib/locale';
import { useA11y } from '../../lib/a11y';
import { FONTS, resolveFont } from '../../lib/fonts';
import { translate } from '../../lib/translate';
import type { ApiError } from '../../lib/api';

/* ----------------------------------------------------------------- Text */

export type TextProps = RNTextProps & { variant?: TextVariant };

export function Text({ children, variant = 'body', style, ...rest }: TextProps) {
  const { locale, rtl } = useLocale();
  const { scale, settings } = useA11y();
  const base = typography[variant];
  const isMono = variant === 'mono';

  // Reading preferences multiply the type scale; the OS font size still applies
  // on top through allowFontScaling.
  const readable: TextStyle = {
    fontSize: base.fontSize ? base.fontSize * scale : undefined,
    lineHeight: base.lineHeight
      ? base.lineHeight * scale * (settings.spacing === 'comfortable' ? 1.18 : 1)
      : undefined,
  };

  // The same typefaces as the web: Reem Kufi for display, Readex Pro for text.
  // A style that names its own family (the hand epigraph, a wordmark) wins.
  const flat = StyleSheet.flatten([base, style]);
  // Kufi is for large display sizes only; the 18px 'title' size reads in
  // Readex Pro, which is far more legible for settings rows and list names.
  const isDisplay =
    variant === 'display' || variant === 'h1' || variant === 'h2' || variant === 'h3';
  const family = isMono
    ? undefined
    : flat?.fontFamily ?? resolveFont(isDisplay, flat?.fontWeight);
  const familyStyle = family
    ? { fontFamily: family, fontWeight: 'normal' as const }
    : null;

  // Explicit alignment follows the reading direction, except for centred text
  // and monospaced identifiers, which stay LTR.
  const requested = flat?.textAlign;
  const textAlign =
    requested === 'center' ? 'center' : isMono ? 'left' : startAlign(rtl);

  // "Always underline links": only text that actually acts as a link.
  const actsAsLink =
    !!rest.onPress ||
    rest.accessibilityRole === 'link' ||
    rest.accessibilityRole === 'button';
  const underline =
    settings.links === 'always' && actsAsLink
      ? { textDecorationLine: 'underline' as const }
      : null;

  const content = typeof children === 'string' ? translate(children, locale) : children;

  return (
    <RNText
      maxFontSizeMultiplier={2}
      style={[
        base,
        readable,
        style,
        underline,
        familyStyle,
        { textAlign, writingDirection: isMono ? 'ltr' : rtl ? 'rtl' : 'ltr' },
      ]}
      {...rest}
    >
      {content}
    </RNText>
  );
}

/* ---------------------------------------------------------------- Icons */

/** One icon language for the whole app: outlined Ionicons, always labelled. */
const ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  home: 'home-outline',
  register: 'library-outline',
  map: 'map-outline',
  candle: 'flame-outline',
  more: 'ellipsis-horizontal',
  back: 'chevron-forward',
  forward: 'chevron-back',
  search: 'search-outline',
  pin: 'location-outline',
  calendar: 'calendar-outline',
  heart: 'heart-outline',
  testimony: 'chatbox-ellipses-outline',
  share: 'share-outline',
  info: 'information-circle-outline',
  check: 'checkmark-circle-outline',
  external: 'open-outline',
  close: 'close',
  star: 'sparkles-outline',
  flame: 'flame-outline',
  users: 'people-outline',
  code: 'code-slash-outline',
  shield: 'shield-checkmark-outline',
  doc: 'document-text-outline',
  settings: 'options-outline',
  language: 'language-outline',
  accessibility: 'accessibility-outline',
  plus: 'add',
  minus: 'remove',
  fit: 'expand-outline',
  lock: 'lock-closed-outline',
  message: 'chatbubble-ellipses-outline',
  compose: 'create-outline',
  send: 'send-outline',
  dots: 'ellipsis-horizontal',
  flag: 'flag-outline',
  ban: 'ban-outline',
  bell: 'notifications-outline',
  eyeOff: 'eye-off-outline',
  book: 'book-outline',
  archive: 'archive-outline',
  checkmark: 'checkmark-outline',
  chevronDown: 'chevron-down',
  logOut: 'log-out-outline',
  mail: 'mail-outline',
  person: 'person-outline',
  scan: 'qr-code-outline',
  walk: 'walk-outline',
  attach: 'attach-outline',
};

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color = colors.ink,
}: {
  name: IconName | string;
  size?: number;
  color?: string;
}) {
  const { rtl } = useLocale();
  // Directional arrows follow the reading direction; everything else is fixed.
  const glyph: React.ComponentProps<typeof Ionicons>['name'] =
    name === 'back'
      ? rtl
        ? 'chevron-forward'
        : 'chevron-back'
      : name === 'forward'
        ? rtl
          ? 'chevron-back'
          : 'chevron-forward'
        : ICONS[name] ?? 'ellipse-outline';

  return <Ionicons name={glyph} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no" />;
}

/* --------------------------------------------------------------- Screen */

export function Screen({
  children,
  header,
  background,
  scroll = true,
  padded = true,
  refreshing = false,
  onRefresh,
  contentStyle,
}: {
  children: React.ReactNode;
  header?: React.ReactNode;
  background?: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const { rtl } = useLocale();
  const direction = Platform.OS === 'web' ? {} : { direction: rtl ? ('rtl' as const) : ('ltr' as const) };

  const body = (
    <View
      style={[
        styles.screenBody,
        padded && { paddingHorizontal: layout.gutter },
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <View style={[styles.screen, direction]}>
      {background}
      {header}
      {scroll ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: insets.bottom + spacing.huge }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.flame}
                colors={[colors.flame]}
                progressBackgroundColor={colors.panel}
              />
            ) : undefined
          }
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </View>
  );
}

/* ----------------------------------------------------------- PageHeader */

export function PageHeader({
  title,
  eyebrow,
  onBack,
  right,
  subtitle,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { locale } = useLocale();
  const tc = commonT(locale);

  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      {(onBack || right) && (
        <View style={styles.headerRow}>
          {onBack ? (
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel={tc('back')}
              hitSlop={12}
              style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}
            >
              <Icon name="back" size={18} color={colors.flame2} />
              <Text style={styles.backLabel}>{tc('back')}</Text>
            </Pressable>
          ) : (
            <View />
          )}
          {right}
        </View>
      )}
      <View style={styles.headerText}>
        {eyebrow ? <Text style={styles.headerEyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.headerTitle} numberOfLines={2} accessibilityRole="header">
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

/* ---------------------------------------------------------------- Card */

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const { locale } = useLocale();
  const label = accessibilityLabel ? translate(accessibilityLabel, locale) : undefined;
  if (!onPress) {
    return (
      <View style={[styles.card, style]} accessibilityLabel={label}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.card, style, pressed && styles.cardPressed]}
    >
      {children}
    </Pressable>
  );
}

/* -------------------------------------------------------------- Button */

export type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  fullWidth = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName | string;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;
  const tone = BUTTON_TONES[variant];
  const { locale } = useLocale();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={translate(label, locale)}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        tone.container,
        fullWidth && styles.buttonFull,
        pressed && !isDisabled && styles.buttonPressed,
        isDisabled && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={tone.text.color} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={16} color={tone.text.color as string} /> : null}
          <Text style={[styles.buttonLabel, tone.text]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const BUTTON_TONES: Record<
  ButtonVariant,
  { container: ViewStyle; text: TextStyle }
> = {
  primary: {
    container: { backgroundColor: colors.flame, borderColor: colors.flame, ...shadows.red },
    text: { color: colors.onFlame },
  },
  outline: {
    container: { backgroundColor: 'transparent', borderColor: colors.flame },
    text: { color: colors.flame2 },
  },
  ghost: {
    container: { backgroundColor: 'transparent', borderColor: colors.line },
    text: { color: colors.ink },
  },
  danger: {
    container: { backgroundColor: 'transparent', borderColor: colors.err },
    text: { color: colors.err },
  },
};

/* --------------------------------------------------------------- Field */

export function Field({
  label,
  error,
  help,
  style,
  ...rest
}: TextInputProps & { label?: string; error?: string | null; help?: string }) {
  const [focused, setFocused] = React.useState(false);
  const { locale, rtl } = useLocale();
  const { placeholder, accessibilityLabel, ...inputProps } = rest;

  return (
    <View style={styles.field}>
      {label ? (
        <Text variant="label" style={styles.fieldLabel}>
          {label}
        </Text>
      ) : null}
      <TextInput
        style={[
          styles.input,
          focused && styles.inputFocused,
          error ? styles.inputError : null,
          style,
        ]}
        placeholderTextColor={colors.mute}
        textAlign={rtl ? 'right' : 'left'}
        placeholder={placeholder ? translate(placeholder, locale) : undefined}
        accessibilityLabel={
          accessibilityLabel ? translate(accessibilityLabel, locale) : undefined
        }
        {...inputProps}
        onFocus={(event) => {
          setFocused(true);
          rest.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          rest.onBlur?.(event);
        }}
      />
      {error ? (
        <Text variant="caption" style={styles.fieldError}>
          {error}
        </Text>
      ) : help ? (
        <Text variant="caption" style={styles.fieldHelp}>
          {help}
        </Text>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- Chip */

export function Chip({
  label,
  active = false,
  onPress,
  count,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
  count?: number;
}) {
  const { locale } = useLocale();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={
        typeof count === 'number'
          ? `${translate(label, locale)} · ${count}`
          : translate(label, locale)
      }
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
        {typeof count === 'number'
          ? `${translate(label, locale)}  ${count}`
          : translate(label, locale)}
      </Text>
    </Pressable>
  );
}

/* --------------------------------------------------------- SectionTitle */

export function SectionTitle({
  title,
  hint,
  actionLabel,
  onAction,
}: {
  title: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { settings } = useA11y();
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionTitleText}>
        <Text variant="h3" accessibilityRole="header">{title}</Text>
        {hint ? (
          <Text variant="bodySm" style={styles.sectionHint}>
            {hint}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text
            style={[
              styles.link,
              settings.links === 'always' && { textDecorationLine: 'underline' },
            ]}
          >
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------ Stat / KV */

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <RNText style={styles.statValue}>{value}</RNText>
      <Text variant="bodySm" style={styles.statLabel}>
        {label}
      </Text>
    </View>
  );
}

export function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kvRow}>
      <Text variant="bodySm" style={styles.kvLabel}>
        {label}
      </Text>
      <Text variant="body" style={styles.kvValue}>
        {value}
      </Text>
    </View>
  );
}

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'neutral' | 'flame' | 'gold' | 'ok' | 'warn';
}) {
  return (
    <View style={[styles.badge, BADGE_TONES[tone]]}>
      <Text style={[styles.badgeLabel, BADGE_TONES[tone].color ? { color: BADGE_TONES[tone].color as string } : null]}>
        {label}
      </Text>
    </View>
  );
}

const BADGE_TONES: Record<string, ViewStyle & { color?: string }> = {
  neutral: { backgroundColor: colors.soft, borderColor: colors.line, color: colors.ink2 },
  flame: { backgroundColor: colors.bgErr, borderColor: colors.err, color: colors.err },
  gold: { backgroundColor: colors.goldSoft, borderColor: colors.gold, color: colors.goldInk },
  ok: { backgroundColor: colors.bgOk, borderColor: colors.ok, color: colors.ok },
  warn: { backgroundColor: colors.bgWarn, borderColor: colors.warn, color: colors.warn },
};

/* -------------------------------------------------------------- Divider */

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

export function Spacer({ size = spacing.lg }: { size?: number }) {
  return <View style={{ height: size }} />;
}

/* --------------------------------------------------------- State views */

export function LoadingState({ label }: { label?: string }) {
  const { locale } = useLocale();
  return (
    <View style={styles.stateView}>
      <ActivityIndicator size="large" color={colors.flame} />
      <Text variant="bodySm" style={styles.stateMessage}>
        {label ?? commonT(locale)('loading')}
      </Text>
    </View>
  );
}

export function ErrorState({
  error,
  onRetry,
  message,
}: {
  error?: ApiError | null;
  onRetry?: () => void;
  message?: string;
}) {
  const offline = error?.isOffline === true;
  const { locale } = useLocale();
  const tc = commonT(locale);
  const title = offline ? tc('offline') : 'تعذّر تحميل المحتوى';
  const body = message ?? error?.message ?? errors_fallback;

  return (
    <View style={styles.stateCard}>
      <Text variant="h3" style={styles.stateTitle}>
        {title}
      </Text>
      <Text variant="body" style={styles.stateMessage}>
        {body}
      </Text>
      {onRetry ? (
        <Button label={tc('retry')} onPress={onRetry} variant="outline" style={styles.stateAction} />
      ) : null}
    </View>
  );
}

const errors_fallback = 'حدث خطأ غير متوقّع. أعد المحاولة.';

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.stateCard}>
      <View style={styles.emptyRule} />
      <Text variant="h3" style={styles.stateTitle}>
        {title}
      </Text>
      {message ? (
        <Text variant="body" style={styles.stateMessage}>
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="outline" style={styles.stateAction} />
      ) : null}
    </View>
  );
}

export function OfflineBanner({ text }: { text?: string }) {
  const { locale } = useLocale();
  return (
    <View style={styles.offlineBanner} accessibilityRole="alert">
      <Icon name="info" size={14} color={colors.warn} />
      <Text variant="bodySm" style={styles.offlineText}>
        {text ?? commonT(locale)('offline')}
      </Text>
    </View>
  );
}

export function StaleBanner() {
  const { locale } = useLocale();
  return (
    <View style={styles.staleBanner} accessibilityRole="alert">
      <Icon name="info" size={14} color={colors.goldInk} />
      <Text variant="bodySm" style={styles.staleText}>
        {commonT(locale)('staleBanner')}
      </Text>
    </View>
  );
}

/* --------------------------------------------------------------- styles */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  screenBody: {
    width: '100%',
    maxWidth: layout.maxWidth,
    alignSelf: 'center',
    paddingTop: spacing.lg,
  },
  scroll: { flex: 1 },

  header: {
    backgroundColor: colors.night,
    paddingHorizontal: layout.gutter,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 40,
    gap: spacing.sm,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    marginStart: -spacing.sm,
    borderRadius: radius.sm,
  },
  backLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.flame2 },
  headerText: { marginTop: spacing.xs },
  headerEyebrow: {
    fontSize: fontSize.xs,
    letterSpacing: 0,
    color: colors.goldInk,
    textAlign: 'right',
    fontWeight: '600',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: fontSize.h2,
    lineHeight: 40,
    fontWeight: '700',
    fontFamily: FONTS.display,
    color: colors.ink,
    textAlign: 'right',
    letterSpacing: 0,
  },
  headerSubtitle: {
    fontSize: fontSize.md,
    lineHeight: 22,
    color: colors.mute,
    textAlign: 'right',
    marginTop: 2,
  },

  card: {
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
  },
  cardPressed: { borderColor: colors.flame, backgroundColor: colors.soft },

  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  buttonFull: { alignSelf: 'stretch', width: '100%' },
  buttonPressed: { opacity: 0.86 },
  buttonDisabled: { opacity: 0.48 },
  buttonLabel: {
    fontSize: fontSize.base,
    fontWeight: '600',
    textAlign: 'center',
    letterSpacing: 0,
  },

  field: { marginBottom: spacing.lg },
  fieldLabel: { marginBottom: spacing.xs, textAlign: 'right' },
  input: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.ink,
    fontSize: fontSize.base,
    minHeight: 50,
  },
  inputFocused: { borderColor: colors.flame },
  inputError: { borderColor: colors.err },
  fieldError: { color: colors.err, marginTop: spacing.xs, textAlign: 'right' },
  fieldHelp: { marginTop: spacing.xs, textAlign: 'right' },

  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    minHeight: 48,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: colors.flame, borderColor: colors.flame },
  chipLabel: { fontSize: fontSize.md, fontWeight: '600', color: colors.ink2, textAlign: 'center' },
  chipLabelActive: { color: colors.onFlame },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
    marginTop: spacing.xl,
  },
  sectionTitleText: { flex: 1 },
  sectionHint: { marginTop: 2 },
  link: { color: colors.flame2, fontWeight: '600', fontSize: fontSize.md, textAlign: 'left' },

  stat: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm },
  statValue: {
    fontSize: 30,
    lineHeight: 38,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: 0,
    textAlign: 'center',
  },
  statLabel: { textAlign: 'center', marginTop: 2 },

  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.lineSoft,
  },
  kvLabel: { width: 110 },
  kvValue: { flex: 1 },

  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  badgeLabel: { fontSize: fontSize.xs, fontWeight: '600' },

  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginVertical: spacing.lg,
  },

  stateView: { paddingVertical: spacing.huge, alignItems: 'center', gap: spacing.md },
  stateCard: {
    backgroundColor: colors.panel,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.xxl,
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  stateTitle: { textAlign: 'center', marginBottom: spacing.sm },
  stateMessage: { textAlign: 'center', marginBottom: spacing.md },
  stateAction: { marginTop: spacing.sm, minWidth: 180 },
  emptyRule: { width: 40, height: 2, backgroundColor: colors.flame, marginBottom: spacing.lg },

  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgWarn,
    borderWidth: 1,
    borderColor: colors.warn,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  offlineText: { flex: 1, color: colors.warn },
  staleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  staleText: { flex: 1, color: colors.goldInk },

  pressed: { opacity: 0.75 },
});
