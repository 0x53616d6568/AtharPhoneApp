/**
 * DateRange — pick a period without a calendar: one tap for the usual
 * periods, or two typed dates. Shared by the register and the map.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Chip, Field, Text } from './index';
import { spacing } from '../../lib/design-tokens';
import { formatShortDate } from '../../lib/format';
import { parseDateInput } from '../../lib/date-input';
import { translate } from '../../lib/translate';
import { useLocale } from '../../lib/locale';

export type Period = { from?: string; to?: string };

const PRESETS: { label: string; period: Period }[] = [
  { label: 'كل التواريخ', period: {} },
  { label: 'أيام الثورة', period: { from: '2010-12-17', to: '2011-01-14' } },
  { label: 'ديسمبر 2010', period: { from: '2010-12-01', to: '2010-12-31' } },
  { label: 'جانفي 2011', period: { from: '2011-01-01', to: '2011-01-31' } },
];

/** 24/12/2010 */
const DATE_LENGTH = 10;

const shown = (iso?: string) => (iso ? formatShortDate(iso) : '');

export function DateRange({ value, onChange }: { value: Period; onChange: (period: Period) => void }) {
  const { locale } = useLocale();

  return (
    <View
      style={styles.wrap}
      accessibilityRole="group"
      accessibilityLabel={translate('تاريخ الاستشهاد', locale)}
    >
      <Text variant="label">تاريخ الاستشهاد</Text>
      <View style={styles.row}>
        {PRESETS.map(({ label, period }) => (
          <Chip
            key={label}
            label={label}
            active={period.from === value.from && period.to === value.to}
            onPress={() => onChange(period)}
          />
        ))}
      </View>
      <View style={styles.row}>
        {/* A new key resets the typed text when the period is set from elsewhere. */}
        <DateField
          key={`from-${value.from ?? ''}`}
          label="من"
          iso={value.from}
          onCommit={(from) => onChange({ ...value, from })}
        />
        <DateField
          key={`to-${value.to ?? ''}`}
          label="إلى"
          iso={value.to}
          onCommit={(to) => onChange({ ...value, to })}
        />
      </View>
      {value.from && value.to && value.from > value.to ? (
        <Text variant="caption" accessibilityRole="alert">
          تاريخ البداية بعد تاريخ النهاية.
        </Text>
      ) : null}
    </View>
  );
}

function DateField({
  label,
  iso,
  onCommit,
}: {
  label: string;
  iso?: string;
  onCommit: (iso?: string) => void;
}) {
  const { locale } = useLocale();
  const [text, setText] = useState(shown(iso));
  const [error, setError] = useState<string | null>(null);

  const commit = (value: string) => {
    const typed = value.trim();
    const parsed = typed ? parseDateInput(typed) : undefined;
    if (parsed === null) {
      setError('اكتب التاريخ هكذا: 24/12/2010');
      return;
    }
    setError(null);
    if (parsed !== iso) onCommit(parsed);
  };

  return (
    <View style={styles.field}>
      <Field
        label={label}
        value={text}
        onChangeText={(value) => {
          setText(value);
          // A complete date applies at once: closing the keyboard does not count as leaving the field.
          if (value.trim().length === DATE_LENGTH) commit(value);
        }}
        onBlur={() => commit(text)}
        onSubmitEditing={() => commit(text)}
        placeholder="يوم/شهر/سنة"
        accessibilityLabel={`${translate('تاريخ الاستشهاد', locale)}: ${translate(label, locale)}`}
        keyboardType="numbers-and-punctuation"
        returnKeyType="done"
        maxLength={DATE_LENGTH}
        error={error}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, marginBottom: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  field: { flex: 1, minWidth: 130 },
});
