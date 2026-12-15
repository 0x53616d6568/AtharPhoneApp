/**
 * Reusable list rows and notices shared by several screens.
 */

import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Card, Icon, Text } from './ui';
import { MosaicMark } from './identity/MosaicMark';
import { JasmineGarland } from './identity/JasmineChain';
import { colors, radius, spacing } from '../lib/design-tokens';
import { ageAt, formatDate, formatNumber } from '../lib/format';
import { isRTL, localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import type { MartyrSummary, MonumentSummary } from '../types/api';

export function MartyrRow({
  martyr,
  onPress,
}: {
  martyr: MartyrSummary;
  onPress: () => void;
}) {
  const { locale } = useLocale();
  const age = ageAt(martyr.birth_date, martyr.death_date);
  const name = localized(martyr.name, locale);
  const place =
    localized(martyr.death_place, locale) || localized(martyr.region?.name, locale);

  // Screen readers announce the whole row, not just the name.
  const dateLabel = formatDate(martyr.death_date, locale);
  const ageLabel = age !== null ? translate('{n} سنة', locale, { n: age }) : null;
  const rowLabel = [name, dateLabel, ageLabel, place]
    .filter(Boolean)
    .join(locale === 'ar' ? '، ' : ', ');

  // Horizontal jasmine strand in the space between the data and the arrow,
  // narrower on small screens so it never reaches the date line.
  const { width: windowWidth } = useWindowDimensions();
  const garlandWidth = Math.round(Math.min(92, Math.max(56, windowWidth * 0.2)));

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={rowLabel}
      style={styles.rowCard}
    >
      {/* Horizontal jasmine strand in the middle of the card, in the space
          between the data and the arrow, just inside the arrow. Absolutely
          positioned (and drawn first, so text paints above it) so the card
          keeps its height, the name stays first, and the text keeps its
          full width on narrow screens. */}
      {windowWidth >= 340 ? (
        <View
          style={[styles.garlandSide, isRTL(locale) ? { left: 38 } : { right: 38 }]}
          pointerEvents="none"
        >
          <JasmineGarland width={garlandWidth} />
        </View>
      ) : null}
      <View style={styles.rowInner}>
        <MosaicMark size={30} />
        <View style={styles.rowBody}>
          <Text variant="title" numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.metaRow}>
            <Icon name="calendar" size={15} color={colors.mute} />
            <Text variant="bodySm" style={styles.metaText} numberOfLines={1}>
              {formatDate(martyr.death_date, locale)}
              {age !== null ? `  ·  ${translate('{n} سنة', locale, { n: age })}` : ''}
            </Text>
          </View>
          {place ? (
            <View style={styles.metaRow}>
              <Icon name="pin" size={15} color={colors.mute} />
              <Text variant="bodySm" style={styles.metaText} numberOfLines={1}>
                {place}
              </Text>
            </View>
          ) : null}
        </View>
        <Icon name="forward" size={22} color={colors.mute} />
      </View>
    </Card>
  );
}

export function MonumentRow({
  monument,
  onPress,
}: {
  monument: MonumentSummary;
  onPress: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const { locale } = useLocale();
  const showImage = Boolean(monument.photo_url) && !imageFailed;
  const name = localized(monument.name, locale);

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={name}
      style={styles.rowCard}
    >
      <View style={styles.monumentInner}>
        {showImage ? (
          <Image
            source={{ uri: monument.photo_url as string }}
            style={styles.thumb}
            onError={() => setImageFailed(true)}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <View style={[styles.thumb, styles.thumbFallback]}>
            <Icon name="pin" size={22} color={colors.flame2} />
          </View>
        )}
        <View style={styles.rowBody}>
          <Text variant="title" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="bodySm" numberOfLines={1}>
            {localized(monument.address, locale) || localized(monument.region?.name, locale)}
          </Text>
          <Text variant="caption" style={styles.countLine}>
            {translate('{n} من الشهداء', locale, { n: formatNumber(monument.martyr_count) })}
          </Text>
        </View>
        <Icon name="forward" size={22} color={colors.mute} />
      </View>
    </Card>
  );
}

export function DemoNote({ text }: { text?: string }) {
  return (
    <View style={styles.demoNote} accessibilityRole="alert">
      <Icon name="info" size={14} color={colors.err} />
      <Text variant="caption" style={styles.demoText}>
        {text ??
          'نسخة تجريبية: الأسماء والسير المعروضة وهميّة ولا تخصّ أشخاصاً حقيقيين.'}
      </Text>
    </View>
  );
}

export function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.infoNote}>
      <Icon name="info" size={14} color={colors.ink2} />
      <View style={styles.infoText}>{children}</View>
    </View>
  );
}

export function BarRow({
  label,
  count,
  max,
  onPress,
  selected = false,
}: {
  label: string;
  count: number;
  max: number;
  onPress?: () => void;
  selected?: boolean;
}) {
  const ratio = max > 0 ? Math.max(0.04, count / max) : 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? `${label}، ${count}` : undefined}
      accessibilityState={onPress ? { selected } : undefined}
      style={({ pressed }) => [styles.barRow, pressed && onPress && styles.barPressed]}
    >
      <View style={styles.barHeader}>
        <Text variant="bodySm" numberOfLines={1} style={[styles.barLabel, selected && styles.barLabelSelected]}>
          {label}
        </Text>
        <Text variant="bodySm" style={styles.barCount}>
          {formatNumber(count)}
        </Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  garlandSide: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },

  metaText: { fontSize: 15, lineHeight: 24 },
  rowCard: { padding: spacing.md, marginBottom: spacing.md },
  rowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowBody: { flex: 1, gap: 3 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  monumentInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: radius.md,
    backgroundColor: colors.soft,
  },
  thumbFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.line,
  },
  thumbGlyph: { fontSize: 22, color: colors.flame2 },
  countLine: { marginTop: 2 },

  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.bgErr,
    borderWidth: 1,
    borderColor: colors.err,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },
  demoText: { flex: 1, color: colors.err },

  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.md,
    marginVertical: spacing.md,
  },
  infoText: { flex: 1 },

  barRow: { marginBottom: spacing.md, minHeight: 48, justifyContent: 'center' },
  barPressed: { opacity: 0.75 },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 4,
  },
  barLabel: { flex: 1, color: colors.ink },
  barCount: { color: colors.flame2, fontWeight: '700', fontSize: 16, lineHeight: 24 },
  barLabelSelected: { color: colors.flame2, fontWeight: '700' },
  barTrack: {
    height: 10,
    backgroundColor: colors.lineSoft,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.flame,
    borderRadius: radius.pill,
  },
});
