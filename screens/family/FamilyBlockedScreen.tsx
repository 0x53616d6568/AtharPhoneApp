/**
 * Blocked members — a private, reversible list. Blocking stops requests and
 * direct contact; it does not hide a person's past stories retroactively and
 * is never announced to the blocked member.
 */

import React, { useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { formatShortDate } from '../../lib/format';
import { confirmAction } from '../../features/family-community/confirm';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  InlineError,
  Monogram,
  PrivateHeader,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import { useAppNavigation } from '../../navigation/types';

export default function FamilyBlockedScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, unblock } = useFamily();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!snapshot) return null;

  const remove = async (id: string, name: string) => {
    const confirmed = await confirmAction(
      translate('سيفكّ الحظر عن {name}. قد يصلك طلب محادثة جديد منه.', locale, {
        name,
      }),
      translate('فكّ الحظر', locale),
    );
    if (!confirmed) return;
    setBusy(id);
    setError(null);
    try {
      await unblock(id);
      await AccessibilityInfo.announceForAccessibility(
        translate('فُكّ الحظر.', locale),
      );
    } catch {
      setError(translate('تعذّر فكّ الحظر. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen
      header={
        <PrivateHeader
          title="الأعضاء المحظورون"
          eyebrow="مساحة العائلات"
          subtitle="إدارة الحظر وفكّه"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Card style={styles.explain}>
        <View style={styles.explainHead}>
          <Icon name="ban" size={17} color={colors.flame2} />
          <Text variant="title" style={styles.explainTitle}>
            {translate('ماذا يفعل الحظر؟', locale)}
          </Text>
        </View>
        <Text variant="bodySm">
          {translate(
            'يمنع طلبات المحادثة والرسائل المباشرة من الشخص المحظور. لا يُبلَّغ الشخص بالحظر، ولا تُحذف مشاركاته السابقة تلقائياً. يمكنك فكّ الحظر في أيّ وقت.',
            locale,
          )}
        </Text>
      </Card>

      {error ? <InlineError message={error} /> : null}

      <SectionLabel hint="القائمة خاصة بك وحدك.">
            {`${translate('المحظورون', locale)} (${snapshot.blocked.length})`}
          </SectionLabel>

      {snapshot.blocked.length === 0 ? (
        <EmptyState
          title="لا أحد محظور"
          message="لم تحظر أيّ عضو. يمكنك حظر أيّ شخص من صفحة المشاركة أو المحادثة أو طلب المحادثة."
          actionLabel="العودة"
          onAction={() => navigation.goBack()}
        />
      ) : (
        snapshot.blocked.map((person) => (
          <Card key={person.id} style={styles.row}>
            <View style={styles.rowHead}>
              <Monogram name={person.displayName} size={38} />
              <View style={styles.rowText}>
                <UserText variant="title" numberOfLines={1}>
                  {person.displayName}
                </UserText>
                <Text variant="bodySm">
                  {translate('محظور منذ {date}', locale, {
                    date: formatShortDate(person.blockedAt),
                  })}
                </Text>
              </View>
              <Badge label="محظور" tone="flame" />
            </View>
            <Button
              label="فكّ الحظر"
              variant="ghost"
              fullWidth
              loading={busy === person.id}
              onPress={() => void remove(person.id, person.displayName)}
            />
          </Card>
        ))
      )}

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'الحظر إجراء شخصي، وليس عقوبة إشرافية. للإبلاغ عن سلوك مخالف استعمل زرّ الإبلاغ داخل المشاركة أو المحادثة.',
            locale,
          )}
        </Text>
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  explain: { gap: spacing.xs, marginBottom: spacing.sm },
  explainHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  explainTitle: { flex: 1 },
  row: { gap: spacing.sm, marginBottom: spacing.sm },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  rowText: { flex: 1, gap: 1 },
});
