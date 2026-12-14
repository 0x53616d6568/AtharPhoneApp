/**
 * Memorial candle — a moment of remembrance. Lights are kept on this device
 * (the public register's candles are recorded on the website, which the
 * read-only API does not expose), and the message can be shared.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Image, Share, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Button,
  Card,
  Divider,
  Field,
  PageHeader,
  Screen,
  SectionTitle,
  Text,
} from '../components/ui';
import { CandleArt } from '../components/candle/CandleArt';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { formatNumber, formatShortDate } from '../lib/format';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { storage } from '../lib/storage';
import { useAppNavigation, type TabParamList } from '../navigation/types';
import candlesImage from '../assets/demo/candles.jpg';

type LocalCandle = {
  id: string;
  martyrId: string | null;
  martyrName: string | null;
  message: string;
  at: string;
};

const STORAGE_KEY = 'local-candles';

export default function CandleScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const route = useRoute<RouteProp<TabParamList, 'Candle'>>();
  const martyrId = route.params?.martyrId ?? null;
  const martyrName = route.params?.martyrName ?? null;

  const [message, setMessage] = useState('');
  const [lit, setLit] = useState(false);
  const [history, setHistory] = useState<LocalCandle[]>([]);

  const stats = useResource('stats', () => api.getStats().then((r) => r.data), {
    cacheKey: 'stats',
  });

  useEffect(() => {
    void storage.get<LocalCandle[]>(STORAGE_KEY).then((value) => setHistory(value ?? []));
  }, []);

  const light = useCallback(async () => {
    const entry: LocalCandle = {
      id: `${Date.now()}`,
      martyrId,
      martyrName,
      message: message.trim(),
      at: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 50);
    setHistory(next);
    await storage.set(STORAGE_KEY, next);
    setLit(true);
  }, [history, martyrId, martyrName, message]);

  const share = useCallback(async () => {
    const target = martyrName
      ? translate('لـ{name}', locale, { name: martyrName })
      : translate('لشهداء الثورة', locale);
    const body = message.trim();
    await Share.share({
      message: translate(
        'أشعلتُ شمعة ذكرى {target} في «أثر» — السجل الرقمي لذاكرة الثورة.{body}',
        locale,
        { target, body: body ? `\n«${body}»` : '' },
      ),
    });
  }, [martyrName, message, locale]);

  return (
    <Screen
      header={<PageHeader title="شمعة ذكرى" eyebrow="لحظة وفاء" />}
      background={
        <View style={styles.backdrop} pointerEvents="none">
          <Image
            source={candlesImage}
            style={styles.backdropImage}
            resizeMode="cover"
            accessible={false}
            accessibilityIgnoresInvertColors
          />
        </View>
      }
      refreshing={stats.refreshing}
      onRefresh={stats.reload}
    >
      <Text variant="body" style={styles.lede}>
        شمعة واحدة، واسم واحد. اكتب ما تريد أن يبقى، ثم أشعل الشمعة.
      </Text>

      <View style={styles.vigil}>
        <CandleArt lit={lit} />
        <Text style={styles.target} numberOfLines={2}>
          {martyrName ? translate('لـ{name}', locale, { name: martyrName }) : translate('لشهداء الثورة', locale)}
        </Text>
        <Text style={styles.warmth}>دفءٌ لأمّهات الشهداء</Text>
        <Text variant="caption" style={styles.vigilDates}>
          29 يوماً · 17 ديسمبر 2010 — 14 جانفي 2011
        </Text>
        <Text variant="caption" style={styles.vigilNote}>
          تُحفظ الشموع المضاءة هنا على هذا الجهاز، ولا تُرسل إلى السجل العام.
        </Text>
      </View>

      <Card style={styles.formCard}>
        <Field
          label="رسالة الشمعة (اختياري)"
          value={message}
          onChangeText={setMessage}
          placeholder="كلمة قصيرة…"
          multiline
          numberOfLines={3}
          maxLength={280}
          style={styles.messageInput}
          help={`${message.length}/280`}
        />

        <Button
          label={lit ? 'أشعل شمعة أخرى' : 'أشعل الشمعة'}
          onPress={() => {
            void light();
          }}
          fullWidth
          icon="candle"
        />

        {lit ? (
          <View style={styles.successBox}>
            <Text variant="body" style={styles.successText}>
              أُشعلت شمعة على هذا الجهاز. يمكنك مشاركة الرسالة مع من تحبّ.
            </Text>
            <Button label="مشاركة الرسالة" variant="outline" onPress={() => void share()} />
          </View>
        ) : null}
      </Card>

      <Button
        label={martyrId ? 'عرض ملفّ الشهيد' : 'اختر شهيداً من السجل'}
        variant="ghost"
        fullWidth
        onPress={() =>
          martyrId
            ? navigation.navigate('Martyr', { id: martyrId, name: martyrName ?? undefined })
            : navigation.navigate('Tabs', { screen: 'Register' })
        }
        style={styles.pickButton}
      />

      <InfoNote>
        <Text variant="caption">
          الشموع المضاءة هنا تُحفظ على جهازك. أمّا عدّاد الشموع في السجل العام فيُحدَّث من
          الموقع، ولا تتيح الواجهة المفتوحة تسجيل شمعة من تطبيق آخر.
        </Text>
      </InfoNote>

      {stats.data ? (
        <Text variant="bodySm" style={styles.globalCount}>
          {translate('في السجل: {n} شمعة أُضيئت حتى اليوم.', locale, {
            n: formatNumber(stats.data.totals.candles),
          })}
        </Text>
      ) : null}

      {history.length > 0 ? (
        <>
          <Divider />
          <SectionTitle title="شموع هذا الجهاز" hint={translate('{n} شمعة', locale, { n: history.length })} />
          {history.slice(0, 5).map((item) => (
            <Card key={item.id} style={styles.historyCard}>
              <Text variant="body" numberOfLines={3}>
                {item.message || 'شمعة صامتة'}
              </Text>
              <Text variant="caption" style={styles.historyMeta}>
                {item.martyrName ?? translate('لشهداء الثورة', locale)} · {formatShortDate(item.at)}
              </Text>
            </Card>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const overImage = { fontWeight: '600' } as const;

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  backdropImage: { width: '100%', height: '100%', opacity: 0.62 },
  lede: { ...overImage, marginBottom: spacing.lg },

  vigil: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  target: {
    ...overImage,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.xs,
  },
  warmth: {
    ...overImage,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: colors.goldInk,
    marginTop: 2,
  },
  vigilDates: {
    ...overImage,
    textAlign: 'center',
    marginTop: 4,
    color: colors.mute,
    letterSpacing: 0.2,
  },
  vigilNote: {
    ...overImage,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 300,
  },

  formCard: { gap: spacing.md },
  messageInput: { minHeight: 84, textAlignVertical: 'top' },
  successBox: {
    backgroundColor: colors.bgOk,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.ok,
    padding: spacing.md,
    gap: spacing.md,
  },
  successText: { color: colors.ok, textAlign: 'center' },
  pickButton: { marginTop: spacing.md },
  globalCount: { textAlign: 'center', marginTop: spacing.md },
  historyCard: { padding: spacing.md, marginBottom: spacing.sm },
  historyMeta: { marginTop: spacing.xs, color: colors.flame2 },
});
