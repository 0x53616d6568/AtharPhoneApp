/**
 * All conversation requests in one place. First contact is always a request;
 * the screen makes that rule explicit and never starts a thread on its own.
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
import { confirmAction } from '../../features/family-community/confirm';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  InlineError,
  PrivateHeader,
  SectionLabel,
} from '../../features/family-community/components/primitives';
import { RequestCard } from '../../features/family-community/components/cards';
import { formatWhen } from '../../features/family-community/utils';
import { useAppNavigation } from '../../navigation/types';
import type { FamilyConversationRequest } from '../../features/family-community/types';

export default function FamilyRequestsScreen() {
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, acceptRequest, declineRequest, block } = useFamily();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!snapshot) return null;

  const incoming = snapshot.conversationRequests.filter(
    (request) => request.direction === 'incoming',
  );
  const outgoing = snapshot.conversationRequests.filter(
    (request) => request.direction === 'outgoing',
  );

  const accept = async (request: FamilyConversationRequest) => {
    setBusy(request.id);
    setError(null);
    try {
      const conversationId = await acceptRequest(request.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ قبول طلب المحادثة.', locale),
      );
      navigation.navigate('FamilyChat', {
        conversationId,
        title: request.from.displayName,
      });
    } catch {
      setError(translate('تعذّر قبول الطلب. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  const decline = async (request: FamilyConversationRequest) => {
    setBusy(request.id);
    setError(null);
    try {
      await declineRequest(request.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ رفض طلب المحادثة.', locale),
      );
    } catch {
      setError(translate('تعذّر رفض الطلب. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  const blockPerson = async (request: FamilyConversationRequest) => {
    const confirmed = await confirmAction(
      translate('سيُحظر {name}. لن يتمكّن من مراسلتك أو إرسال طلب جديد.', locale, {
        name: request.from.displayName,
      }),
      translate('حظر', locale),
    );
    if (!confirmed) return;
    setBusy(request.id);
    setError(null);
    try {
      await block(request.from.id);
      await AccessibilityInfo.announceForAccessibility(
        translate('تمّ حظر العضو.', locale),
      );
    } catch {
      setError(translate('تعذّر حظر العضو. أعد المحاولة.', locale));
    } finally {
      setBusy(null);
    }
  };

  const empty = incoming.length === 0 && outgoing.length === 0;

  return (
    <Screen
      header={
        <PrivateHeader
          title="طلبات المحادثة"
          eyebrow="مساحة العائلات"
          subtitle="لا تبدأ المحادثة إلا بعد قبول الطرف الآخر"
          onBack={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
        />
      }
    >
      {error ? <InlineError message={error} /> : null}

      {empty ? (
        <EmptyState
          title="لا طلبات محادثة"
          message="عندما يطلب أحد الأعضاء التحدّث معك، يظهر طلبه هنا قبل أن تُفتح أيّ محادثة."
          actionLabel="بدء محادثة"
          onAction={() => navigation.navigate('FamilyNewConversation', {})}
        />
      ) : null}

      {incoming.length > 0 ? (
        <>
          <SectionLabel hint="يمكنك القبول أو الرفض أو الحظر. لا يُبلَّغ الطرف بالرفض.">
            {`${translate('وصلت إليك', locale)} (${incoming.length})`}
          </SectionLabel>
          {incoming.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              busy={busy === request.id}
              onAccept={() => void accept(request)}
              onDecline={() => void decline(request)}
              onBlock={() => void blockPerson(request)}
            />
          ))}
        </>
      ) : null}

      {outgoing.length > 0 ? (
        <>
          <SectionLabel hint="تبقى طلباً حتى يقبل الطرف الآخر. لا يمكن إرسال رسالة قبل ذلك.">
            {`${translate('أرسلتها', locale)} (${outgoing.length})`}
          </SectionLabel>
          {outgoing.map((request) => (
            <Card key={request.id} style={styles.outgoing}>
              <View style={styles.outgoingHead}>
                <Icon name="send" size={15} color={colors.goldInk} />
                <Text variant="title" style={styles.outgoingTitle} numberOfLines={2}>
                  {translate('طلب إلى {name}', locale, {
                    name: request.to?.displayName ?? '',
                  })}
                </Text>
                <Badge label="في انتظار الردّ" tone="gold" />
              </View>
              {request.note ? (
                <Text variant="bodySm" style={styles.note}>
                  {request.note}
                </Text>
              ) : null}
              <Text variant="bodySm">{formatWhen(request.createdAt, locale)}</Text>
            </Card>
          ))}
        </>
      ) : null}

      <Button
        label="بدء محادثة جديدة"
        icon="plus"
        variant="outline"
        fullWidth
        onPress={() => navigation.navigate('FamilyNewConversation', {})}
        style={styles.start}
      />

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'الطلب ليس رسالة. لا يرى الطرف الآخر شيئاً من محتوى المساحة، ولا يمكنه إرسال أيّ نصّ قبل قبولك.',
            locale,
          )}
        </Text>
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  outgoing: { gap: spacing.xs, marginBottom: spacing.sm, backgroundColor: colors.soft },
  outgoingHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  outgoingTitle: { flex: 1, minWidth: 120 },
  note: { color: colors.ink2 },
  start: { marginTop: spacing.lg },
});
