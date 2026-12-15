/** Public memorial candles and a separate daily candle on this device. */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Share, StyleSheet, View } from 'react-native';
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
import { VigilGlow } from '../components/candle/VigilGlow';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { publicWrite } from '../lib/public-write';
import { useResource } from '../hooks/useResource';
import { formatNumber, formatShortDate } from '../lib/format';
import { useLocale } from '../lib/locale';
import { translate } from '../lib/translate';
import { storage } from '../lib/storage';
import { useAppNavigation, type TabParamList } from '../navigation/types';

type LocalCandle = {
  id: string;
  martyrId: string | null;
  martyrName: string | null;
  message: string;
  at: string;
};

const STORAGE_KEY = 'local-candles';
const TOTAL_KEY = 'local-candles-total';

/** Local calendar day (never UTC): the daily candle resets at local midnight. */
function dayKeyOf(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function CandleScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const route = useRoute<RouteProp<TabParamList, 'Candle'>>();
  const martyrId = route.params?.martyrId ?? null;
  const martyrName = route.params?.martyrName ?? null;

  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<LocalCandle[]>([]);
  const [totalLit, setTotalLit] = useState(0);
  const [justLit, setJustLit] = useState<LocalCandle | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [sending, setSending] = useState(false);
  const [publicNotice, setPublicNotice] = useState('');
  const t = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];
  const busyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stats = useResource('stats', () => api.getStats().then((r) => r.data), {
    cacheKey: 'stats',
  });

  useEffect(() => {
    void (async () => {
      const entries = (await storage.get<LocalCandle[]>(STORAGE_KEY)) ?? [];
      setHistory(entries);
      const savedTotal = await storage.get<number>(TOTAL_KEY);
      const initialTotal = savedTotal ?? entries.length;
      setTotalLit(initialTotal);
      if (savedTotal === null) await storage.set(TOTAL_KEY, initialTotal);
      setReady(true);
    })();
    return () => {
      if (busyTimer.current) clearTimeout(busyTimer.current);
    };
  }, []);

  const todayKey = dayKeyOf(new Date());
  const isToday = (entry: LocalCandle) => dayKeyOf(new Date(entry.at)) === todayKey;
  const anyLitToday = history.some(isToday);
  const contextLitToday = history.some(
    (entry) => isToday(entry) && (martyrId ? entry.martyrId === martyrId : entry.martyrId === null),
  );

  const light = useCallback(async () => {
    if (busy || !ready || contextLitToday) return;
    const entry: LocalCandle = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
      martyrId,
      martyrName,
      message: message.trim(),
      at: new Date().toISOString(),
    };
    setBusy(true);
    const next = [entry, ...history].slice(0, 50);
    const nextTotal = totalLit + 1;
    setHistory(next);
    setTotalLit(nextTotal);
    setJustLit(entry);
    setMessage('');
    await storage.set(STORAGE_KEY, next);
    await storage.set(TOTAL_KEY, nextTotal);
    await AccessibilityInfo.announceForAccessibility(translate('تمّ إشعال الشمعة.', locale));
    busyTimer.current = setTimeout(() => setBusy(false), 700);
  }, [busy, ready, contextLitToday, history, totalLit, martyrId, martyrName, message, locale]);

  async function lightPublic() {
    setSending(true);
    setPublicNotice('');
    try {
      const result = await publicWrite<{ ok: boolean; pending?: boolean }>('/api/candles', {
        publicId: martyrId ?? undefined, locale, message: message.trim() || undefined,
      });
      if (!result.ok) throw Error('candle');
      setPublicNotice(result.pending
        ? t('أُرسلت الرسالة للمراجعة.', 'Message envoyé pour examen.', 'Your message was sent for review.')
        : t('سُجّلت شمعتك.', 'Votre bougie a été enregistrée.', 'Your candle was recorded.'));
      stats.reload();
    } catch (error) {
      setPublicNotice(error instanceof Error && error.message === '409'
        ? t('شمعتك ما زالت مضاءة.', 'Votre bougie brille encore.', 'Your candle is still shining.')
        : t('تعذّر تأكيد تسجيل الشمعة.', 'Enregistrement non confirmé.', 'Could not confirm your candle.'));
    } finally { setSending(false); }
  }

  const share = useCallback(async () => {
    const target = martyrName
      ? translate('لـ{name}', locale, { name: martyrName })
      : translate('لشهداء الثورة', locale);
    const body = justLit?.message ?? '';
    await Share.share({
      message: translate(
        'أشعلتُ شمعة ذكرى {target} في «أثر» — السجل الرقمي لذاكرة الثورة.{body}',
        locale,
        { target, body: body ? `\n«${body}»` : '' },
      ),
    });
  }, [martyrName, justLit, locale]);

  return (
    <Screen
      header={<PageHeader title="شمعة ذكرى" eyebrow="لحظة وفاء" />}
      background={<VigilGlow lit={anyLitToday} />}
      refreshing={stats.refreshing}
      onRefresh={stats.reload}
    >
      <Text variant="body" style={styles.lede}>
        شمعة واحدة، واسم واحد. اكتب ما تريد أن يبقى، ثم أشعل الشمعة.
      </Text>

      <View style={styles.vigil}>
        <CandleArt lit={anyLitToday} />
        <Text style={styles.target} numberOfLines={2}>
          {martyrName ? translate('لـ{name}', locale, { name: martyrName }) : translate('لشهداء الثورة', locale)}
        </Text>
        <Text style={styles.warmth}>دفءٌ لأمّهات الشهداء</Text>
        <Text variant="caption" style={styles.vigilDates}>
          29 يوماً · 17 ديسمبر 2010 — 14 جانفي 2011
        </Text>
        <Text variant="caption" style={styles.vigilNote}>
          تُعرض رسائل شموع السجل العام بعد المراجعة.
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
          label={t('أشعل شمعة في السجل', 'Allumer dans le registre', 'Light a candle in the register')}
          disabled={sending}
          onPress={() => void lightPublic()}
          fullWidth
          icon="candle"
        />
        {publicNotice ? <Text accessibilityRole="alert">{publicNotice}</Text> : null}
        <Button
          label={contextLitToday ? 'أُشعلت اليوم' : 'أشعل شمعة على هذا الجهاز'}
          variant="outline"
          onPress={() => {
            void light();
          }}
          fullWidth
          icon="candle"
          loading={busy}
          disabled={!ready || contextLitToday}
        />

        {justLit ? (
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
          يمكنك إضاءة شمعة في السجل العام أو الاحتفاظ بها على جهازك.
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
          <SectionTitle title="شموع هذا الجهاز" hint={translate('{n} شمعة', locale, { n: totalLit })} />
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
