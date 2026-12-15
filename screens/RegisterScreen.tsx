/**
 * Register — search the 109 records by name, governorate, date range and place.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Button,
  Chip,
  EmptyState,
  ErrorState,
  Field,
  LoadingState,
  PageHeader,
  Screen,
  StaleBanner,
  Text,
} from '../components/ui';
import { MartyrRow } from '../components/rows';
import { DateRange, type Period } from '../components/ui/DateRange';
import { colors, layout, radius, spacing } from '../lib/design-tokens';
import { api, ApiError } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { cache } from '../lib/storage';
import { formatNumber, formatShortDate } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { common } from '../lib/strings';
import { useAppNavigation, type TabParamList } from '../navigation/types';
import type { MartyrSummary } from '../types/api';

type SortKey = 'date_desc' | 'date' | 'name';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'date_desc', label: 'الأحدث أولاً' },
  { key: 'date', label: 'الأقدم أولاً' },
  { key: 'name', label: 'حسب الاسم' },
];

const PAGE_SIZE = 20;

export default function RegisterScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const route = useRoute<RouteProp<TabParamList, 'Register'>>();
  const params = route.params;

  const [query, setQuery] = useState(params?.q ?? '');
  const [debounced, setDebounced] = useState(params?.q ?? '');
  const [region, setRegion] = useState<string | undefined>(params?.region);
  const [sort, setSort] = useState<SortKey>('date_desc');

  const [period, setPeriod] = useState<Period>({ from: params?.from, to: params?.to });
  const { from, to } = period;

  const [items, setItems] = useState<MartyrSummary[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [fromCache, setFromCache] = useState(false);

  const requestId = useRef(0);

  const regions = useResource('regions', () => api.listRegions().then((r) => r.data), {
    cacheKey: 'regions',
  });

  // Debounce typing so we do not hammer the API.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 450);
    return () => clearTimeout(timer);
  }, [query]);

  const filters = useMemo(
    () => ({ q: debounced || undefined, region, from, to, sort }),
    [debounced, region, from, to, sort],
  );

  const fetchPage = useCallback(
    async (targetPage: number) => {
      const id = ++requestId.current;
      const isFirst = targetPage === 1;
      if (isFirst) {
        setLoading(items.length === 0);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      try {
        const result = await api.searchMartyrs({
          ...filters,
          page: targetPage,
          page_size: PAGE_SIZE,
        });
        if (id !== requestId.current) return;

        setItems((current) => (isFirst ? result.data : dedupe([...current, ...result.data])));
        setTotal(result.meta.total);
        setPage(result.meta.page);
        setPages(result.meta.pages);
        setFromCache(false);
        if (isFirst) {
          void cache.write(`search:${JSON.stringify(filters)}`, result.data);
        }
      } catch (caught) {
        if (id !== requestId.current) return;
        const apiError =
          caught instanceof ApiError ? caught : new ApiError(common.empty, 'http');

        if (isFirst) {
          // Fall back to the cached page so the screen is never blank offline.
          const cached = await cache.read<MartyrSummary[]>(`search:${JSON.stringify(filters)}`);
          if (cached && id === requestId.current) {
            setItems(cached.value);
            setFromCache(true);
            setTotal(null);
          }
        }
        setError(apiError);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    // `items.length` is only read to decide the first-load spinner.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters],
  );

  useEffect(() => {
    const timer = setTimeout(() => void fetchPage(1), 0);
    return () => clearTimeout(timer);
  }, [fetchPage]);

  // Apply the filters sent by Home, Timeline or the map while the tab is open.
  const [applied, setApplied] = useState(params);
  if (applied !== params) {
    setApplied(params);
    if (params?.region !== undefined) setRegion(params.region);
    if (params?.from !== undefined || params?.to !== undefined) {
      setPeriod({ from: params.from, to: params.to });
    }
    if (params?.q !== undefined) {
      setQuery(params.q);
      setDebounced(params.q);
    }
  }

  const activeRegionName = localized(regions.data?.find((r) => r.code === region)?.name, locale);
  const resetFilters = () => {
    setQuery('');
    setDebounced('');
    setRegion(undefined);
    setPeriod({});
  };
  const hasFilters = Boolean(debounced || region || from || to);
  const showInitialLoading = loading && items.length === 0;
  const showError = error !== null && items.length === 0;

  return (
    <Screen
      header={<PageHeader title="السجل" eyebrow="ملفّات الشهداء" subtitle="ابحث بالاسم أو بالجهة أو بالتاريخ" />}
      refreshing={loading && items.length > 0}
      onRefresh={() => void fetchPage(1)}
    >
      <Field
        value={query}
        onChangeText={setQuery}
        placeholder="اسم، جهة، مكان…"
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel="البحث في السجل"
        onSubmitEditing={() => setDebounced(query.trim())}
        style={styles.searchInput}
      />

      {regions.data && regions.data.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          <Chip label="الكل" active={!region} onPress={() => setRegion(undefined)} />
          {regions.data.map((item) => (
            <Chip
              key={item.code}
              label={localized(item.name, locale)}
              active={region === item.code}
              onPress={() => setRegion(region === item.code ? undefined : item.code)}
            />
          ))}
        </ScrollView>
      ) : null}

      <DateRange value={period} onChange={setPeriod} />

      <View style={styles.sortRow}>
        {SORTS.map((item) => (
          <Chip
            key={item.key}
            label={item.label}
            active={sort === item.key}
            onPress={() => setSort(item.key)}
          />
        ))}
      </View>

      {fromCache ? <StaleBanner /> : null}

      <View style={styles.summaryRow}>
        <Text variant="bodySm" style={styles.summaryText}>
          {total !== null
            ? `${translate('{n} ملفّ', locale, { n: formatNumber(total) })}${hasFilters ? ` ${translate('مطابق', locale)}` : ''}${activeRegionName ? ` · ${translate('الجهة: {name}', locale, { name: activeRegionName })}` : ''}${from || to ? ` · ${translate('من {from} إلى {to}', locale, { from: from ? formatShortDate(from) : '…', to: to ? formatShortDate(to) : '…' })}` : ''}`
            : translate('نتائج البحث', locale)}
        </Text>
        {hasFilters ? (
          <Text
            style={styles.resetLink}
            onPress={resetFilters}
            accessibilityRole="button"
          >
            مسح التصفية
          </Text>
        ) : null}
      </View>


      {showInitialLoading ? (
        <LoadingState label="جارٍ البحث في السجل…" />
      ) : showError ? (
        <ErrorState error={error} onRetry={() => void fetchPage(1)} />
      ) : items.length === 0 ? (
        <EmptyState
          title="لا توجد نتائج"
          message="جرّب كتابة الاسم بالعربية أو بالفرنسية، أو أزل تصفية الجهة أو التاريخ."
          actionLabel={hasFilters ? 'مسح التصفية' : undefined}
          onAction={
            hasFilters ? resetFilters : undefined
          }
        />
      ) : (
        <>
          {items.map((martyr) => (
            <MartyrRow
              key={martyr.id}
              martyr={martyr}
              onPress={() => navigation.navigate('Martyr', { id: martyr.id, name: martyr.name.ar })}
            />
          ))}

          {error ? (
            <View style={styles.inlineError}>
              <Text variant="bodySm" style={styles.inlineErrorText}>
                {error.isOffline ? common.offline : error.message}
              </Text>
            </View>
          ) : null}

          {page < pages ? (
            <Button
              label={loadingMore ? 'جارٍ التحميل…' : 'تحميل المزيد'}
              variant="outline"
              fullWidth
              loading={loadingMore}
              onPress={() => void fetchPage(page + 1)}
              style={styles.moreButton}
            />
          ) : (
            <Text variant="caption" style={styles.endNote}>
              نهاية النتائج
            </Text>
          )}
        </>
      )}
    </Screen>
  );
}

function dedupe(list: MartyrSummary[]): MartyrSummary[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

const styles = StyleSheet.create({
  searchInput: { marginBottom: spacing.sm },
  chipScroll: { marginHorizontal: -layout.gutter, marginBottom: spacing.sm },
  chipRow: { gap: spacing.sm, paddingHorizontal: layout.gutter, paddingVertical: spacing.xs },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  summaryText: { flexShrink: 1 },
  resetLink: { color: colors.flame2, fontWeight: '700', fontSize: 13 },
  moreButton: { marginTop: spacing.sm },
  inlineError: {
    backgroundColor: colors.bgWarn,
    borderWidth: 1,
    borderColor: colors.warn,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  inlineErrorText: { color: colors.warn, textAlign: 'center' },
  endNote: { textAlign: 'center', marginVertical: spacing.lg },
});
