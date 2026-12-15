/**
 * Ask Athar — free-text search over the verified register. The website adds a
 * fuller parser on top; here a governorate or a month becomes a filter and the
 * rest is searched, so answers are always real records, never generated prose.
 */

import React, { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  PageHeader,
  Screen,
  Text,
} from '../components/ui';
import { MartyrRow, InfoNote } from '../components/rows';
import { colors, spacing } from '../lib/design-tokens';
import { SITE_BASE, api, ApiError } from '../lib/api';
import { formatNumber } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { readQuestion, type QuestionFilters } from '../lib/question';
import { translate } from '../lib/translate';
import { useResource } from '../hooks/useResource';
import { useAppNavigation } from '../navigation/types';
import type { MartyrSummary } from '../types/api';

const EXAMPLES = [
  'القصرين',
  'سيدي بوزيد',
  'ثالة',
  'عماد',
  'جانفي 2011',
];

export default function AskScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const [question, setQuestion] = useState('');
  const [results, setResults] = useState<MartyrSummary[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [asked, setAsked] = useState('');
  const [filters, setFilters] = useState<QuestionFilters>({});
  const regions = useResource('regions', () => api.listRegions().then((r) => r.data), { cacheKey: 'regions' });

  const ask = useCallback(
    async (value: string) => {
      const clean = value.trim();
      if (clean.length === 0) return;

      setLoading(true);
      setError(null);
      setAsked(clean);

      try {
        const understood = readQuestion(clean, regions.data ?? []);
        const response = await api.searchMartyrs({ ...understood, page_size: 10, sort: 'relevance' });
        setFilters(understood);
        setResults(response.data);
        setTotal(response.meta.total);
      } catch (caught) {
        setError(caught instanceof ApiError ? caught : new ApiError('تعذّر البحث.', 'http'));
        setResults(null);
      } finally {
        setLoading(false);
      }
    },
    [regions.data],
  );

  return (
    <Screen
      header={
        <PageHeader
          title="اسأل الأثر"
          eyebrow="بحث في السجل"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={loading}
      onRefresh={() => void ask(question)}
    >
      <Text variant="body" style={styles.lede}>
        اكتب سؤالك بكلماتك: اسم، جهة، مكان أو تاريخ. الجواب هو ملفّات حقيقية من السجل، لا
        جُمل يكتبها برنامج.
      </Text>

      <Field
        label="سؤالك"
        value={question}
        onChangeText={setQuestion}
        placeholder="مثال: شهداء القصرين في جانفي"
        returnKeyType="search"
        multiline
        numberOfLines={2}
        onSubmitEditing={() => void ask(question)}
        style={styles.questionInput}
      />

      <Button
        label="ابحث في السجل"
        fullWidth
        loading={loading}
        onPress={() => void ask(question)}
        disabled={question.trim().length === 0}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.exampleRow}
        style={styles.exampleScroll}
      >
        {EXAMPLES.map((example) => (
          <Chip
            key={example}
            label={example}
            onPress={() => {
              setQuestion(example);
              void ask(example);
            }}
          />
        ))}
      </ScrollView>

      {loading ? (
        <LoadingState label="جارٍ البحث…" />
      ) : error ? (
        <ErrorState error={error} onRetry={() => void ask(question)} />
      ) : results === null ? (
        <InfoNote>
          <Text variant="caption">
            الأسئلة المركّبة («شهداء أقلّ من 20 سنة في ثالة») تُفهم على الموقع. هنا يمكنك
            البحث بالاسم أو الجهة أو المكان، أو تصفية النتائج في تبويب السجل.
          </Text>
        </InfoNote>
      ) : results.length === 0 ? (
        <EmptyState
          title="لم نجد شيئاً"
          message={translate('لم نعثر في السجل الموثّق على ما يطابق «{q}».', locale, { q: asked })}
          actionLabel="جرّب على الموقع"
          onAction={() => void Linking.openURL(`${SITE_BASE}/${locale}/ask`)}
        />
      ) : (
        <View style={styles.results}>
          <Card style={styles.summaryCard}>
            <Text variant="body">
              {translate('{n} ملفّاً مطابقاً لـ«{q}»', locale, { n: formatNumber(total), q: asked })}
            </Text>
            {total > results.length ? (
              <Text variant="caption">تُعرض النتائج الأولى فقط.</Text>
            ) : null}
          </Card>

          {results.map((martyr) => (
            <MartyrRow
              key={martyr.id}
              martyr={martyr}
              onPress={() => navigation.navigate('Martyr', { id: martyr.id, name: localized(martyr.name, locale) })}
            />
          ))}

          <Button
            label="فتح تبويب السجل"
            variant="outline"
            fullWidth
            onPress={() =>
              navigation.navigate('Tabs', { screen: 'Register', params: filters })
            }
            style={styles.registerButton}
          />
        </View>
      )}

      <InfoNote>
        <Text variant="caption">
          الأجوبة ملفّات موثّقة كما هي. لا تُكتب أيّ جملة عن الشهداء آلياً.
        </Text>
      </InfoNote>

      <Button
        label="اسأل بلغة طبيعية على الموقع"
        variant="ghost"
        fullWidth
        icon="external"
        onPress={() => void Linking.openURL(`${SITE_BASE}/${locale}/ask`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  questionInput: { minHeight: 64, textAlignVertical: 'top' },
  exampleScroll: { marginHorizontal: -20, marginVertical: spacing.md },  exampleRow: { gap: spacing.sm, paddingHorizontal: 20 },
  results: { marginTop: spacing.sm },
  summaryCard: { padding: spacing.md, backgroundColor: colors.soft, marginBottom: spacing.md },
  registerButton: { marginTop: spacing.sm, marginBottom: spacing.md },
});
