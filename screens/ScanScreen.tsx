/**
 * Scan — open a memorial or a record from its QR code.
 *
 * Plaques carry `/q/{code}`. The memorial is looked up first in the list saved
 * on the phone, so scanning works beside a memorial without a network. The
 * camera runs only while this screen is open and nothing is recorded.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { useIsFocused, useRoute, type RouteProp } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Button, Card, Field, LoadingState, PageHeader, Screen, Text } from '../components/ui';
import { radius, spacing } from '../lib/design-tokens';
import { api, SITE_BASE } from '../lib/api';
import { cache } from '../lib/storage';
import { parseLink, plaqueCode, type AtharLink } from '../lib/links';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';
import type { MonumentSummary } from '../types/api';

/** Finds the memorial a plaque points to: saved list, then the server. */
async function memorialOfPlaque(code: string): Promise<string | null> {
  const named = (list: MonumentSummary[] | undefined) =>
    list?.find((item) => item.qr_url?.endsWith(`/q/${code}`))?.slug;

  const saved = named((await cache.read<MonumentSummary[]>('monuments'))?.value);
  if (saved) return saved;

  const fresh = (await api.listMonuments()).data;
  void cache.write('monuments', fresh);
  const slug = named(fresh);
  if (slug || fresh.some((item) => item.qr_url)) return slug ?? null;

  // Older servers do not list the plaques: follow the plaque's own redirection.
  const response = await fetch(`${SITE_BASE}/q/${code}`);
  const target = parseLink(response.url, SITE_BASE);
  return target?.kind === 'monument' ? target.slug : null;
}

export default function ScanScreen() {
  const navigation = useAppNavigation();
  const focused = useIsFocused();
  const route = useRoute<RouteProp<RootStackParamList, 'Scan'>>();
  const received = route.params?.code;
  const [permission, askPermission] = useCameraPermissions();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  // The camera reports the same code many times per second: handle it once.
  const locked = useRef(false);

  const open = useCallback(
    async (link: AtharLink | null) => {
      if (locked.current) return;
      locked.current = true;
      setNotice('');
      if (!link) {
        setNotice('هذا الرمز لا ينتمي إلى سجل أثر.');
      } else if (link.kind === 'martyr') {
        navigation.replace('Martyr', { id: link.id });
        return;
      } else {
        setBusy(true);
        try {
          const slug = link.kind === 'monument' ? link.slug : await memorialOfPlaque(link.code);
          if (slug) {
            navigation.replace('Monument', { slug });
            return;
          }
          setNotice('لم نجد نصباً بهذا الرمز.');
        } catch {
          setNotice('تعذّر فتح النصب. تحقّق من الاتصال ثم أعد المحاولة.');
        }
        setBusy(false);
      }
      setTimeout(() => {
        locked.current = false;
      }, 2500);
    },
    [navigation],
  );

  // A plaque opened with the phone's own camera arrives here with its code.
  useEffect(() => {
    if (!received) return;
    const timer = setTimeout(() => void open(plaqueCode(received)), 0);
    return () => clearTimeout(timer);
  }, [received, open]);

  return (
    <Screen
      header={
        <PageHeader
          title="مسح رمز النصب"
          eyebrow="أماكن الذاكرة"
          onBack={() => (navigation.canGoBack() ? navigation.goBack() : navigation.replace('Tabs'))}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        وجّه الكاميرا نحو الرمز الموجود على لوحة النصب لتفتح صفحته.
      </Text>

      {busy ? (
        <LoadingState label="جارٍ فتح النصب…" />
      ) : permission?.granted && focused ? (
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={({ data }) => void open(parseLink(data, SITE_BASE))}
        />
      ) : (
        <Card style={styles.ask}>
          <Text variant="body">
            تُستعمل الكاميرا لقراءة الرمز فقط. لا تُلتقط أيّ صورة ولا يُرسل شيء.
          </Text>
          <Button
            label={permission && !permission.canAskAgain ? 'فتح إعدادات الهاتف' : 'السماح باستعمال الكاميرا'}
            icon="scan"
            fullWidth
            onPress={() => {
              if (permission && !permission.canAskAgain) void Linking.openSettings();
              else void askPermission();
            }}
          />
        </Card>
      )}

      {notice ? (
        <Text style={styles.notice} accessibilityRole="alert">
          {notice}
        </Text>
      ) : null}

      <Card style={styles.manual}>
        <Field
          label="أو اكتب الرمز المطبوع على اللوحة"
          value={typed}
          onChangeText={setTyped}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={16}
          accessibilityLabel="رمز اللوحة"
          onSubmitEditing={() => void open(plaqueCode(typed))}
        />
        <Button
          label="فتح صفحة النصب"
          variant="outline"
          fullWidth
          disabled={busy || !plaqueCode(typed)}
          onPress={() => void open(plaqueCode(typed))}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  camera: { width: '100%', aspectRatio: 1, borderRadius: radius.lg, overflow: 'hidden' },
  ask: { gap: spacing.md },
  notice: { marginTop: spacing.md },
  manual: { gap: spacing.sm, marginTop: spacing.lg },
});
