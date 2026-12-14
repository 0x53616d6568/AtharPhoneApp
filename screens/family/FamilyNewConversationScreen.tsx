/**
 * New conversation — first contact is a request, not a message.
 * Only verified members in the private directory appear here, and a request
 * carries one optional note; no thread opens until the other side accepts.
 */

import React, { useMemo, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Icon,
  Screen,
  Text,
} from '../../components/ui';
import { InfoNote } from '../../components/rows';
import { colors, radius, spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { translate } from '../../lib/translate';
import { useFamily } from '../../features/family-community/FamilyProvider';
import {
  ArchPanel,
  InlineError,
  PrivateHeader,
  SectionLabel,
  UserText,
} from '../../features/family-community/components/primitives';
import { MemberRow } from '../../features/family-community/components/cards';
import { isFamilyApiError } from '../../features/family-community/mock';
import { useAppNavigation, type RootStackParamList } from '../../navigation/types';

type NewConversationRoute = RouteProp<RootStackParamList, 'FamilyNewConversation'>;

const MAX_NOTE = 400;

export default function FamilyNewConversationScreen() {
  const route = useRoute<NewConversationRoute>();
  const navigation = useAppNavigation();
  const { locale } = useLocale();
  const { snapshot, requestConversation } = useFamily();

  const [selected, setSelected] = useState<string | null>(route.params?.memberId ?? null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const member = useMemo(
    () => snapshot?.directory.find((item) => item.id === selected) ?? null,
    [snapshot?.directory, selected],
  );

  if (!snapshot) return null;

  const offline = snapshot.network === 'offline';

  const hasConversation = (memberId: string) => {
    const person = snapshot.directory.find((item) => item.id === memberId);
    if (!person) return false;
    return (
      snapshot.conversations.some(
        (conversation) =>
          conversation.kind === 'direct' && conversation.title === person.displayName,
      ) ||
      snapshot.conversationRequests.some(
        (request) => request.direction === 'outgoing' && request.to?.id === memberId,
      )
    );
  };

  const send = async () => {
    if (!member) {
      setError(translate('اختر عضواً أولاً.', locale));
      return;
    }
    if (hasConversation(member.id)) {
      setError(translate('توجد محادثة أو طلب قائم مع هذا العضو.', locale));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await requestConversation(member.id, note.trim() || undefined);
      setSentTo(member.displayName);
      await AccessibilityInfo.announceForAccessibility(
        translate('أُرسل طلب المحادثة. تبدأ المحادثة بعد القبول.', locale),
      );
    } catch (caught) {
      if (isFamilyApiError(caught, 'OFFLINE')) {
        setError(translate('أنت غير متصل. لم يُرسل الطلب.', locale));
      } else if (isFamilyApiError(caught, 'CONFLICT')) {
        setError(translate('توجد محادثة أو طلب قائم مع هذا العضو.', locale));
      } else {
        setError(translate('تعذّر إرسال الطلب. أعد المحاولة.', locale));
      }
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <Screen
        header={
          <PrivateHeader
            title="أُرسل الطلب"
            eyebrow="مساحة العائلات"
            onBack={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
          />
        }
      >
        <ArchPanel arch style={styles.success}>
          <View style={styles.successIcon}>
            <Icon name="send" size={22} color={colors.flame2} />
          </View>
          <Text variant="h3">
            {translate('طلب المحادثة في انتظار الردّ', locale)}
          </Text>
          <UserText variant="body">
            {translate(
              'أُرسل طلبك إلى {name}. لا تفتح المحادثة إلا بعد قبوله. يمكنك إلغاء الطلب بالتواصل مع الإشراف إن لزم.',
              locale,
              { name: sentTo },
            )}
          </UserText>
          <Badge label="في انتظار الردّ" tone="gold" />
          <Button
            label="العودة إلى الرسائل"
            fullWidth
            onPress={() => navigation.navigate('FamilySpace', { tab: 'messages' })}
          />
          <Button
            label="طلب محادثة أخرى"
            variant="ghost"
            fullWidth
            onPress={() => {
              setSentTo(null);
              setSelected(null);
              setNote('');
            }}
          />
        </ArchPanel>
      </Screen>
    );
  }

  return (
    <Screen
      header={
        <PrivateHeader
          title="محادثة جديدة"
          eyebrow="مساحة العائلات"
          subtitle="أول تواصل يكون طلباً، لا رسالة"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        {translate(
          'اختر عضواً تعرفه من المساحة الخاصة. يصل طلبك مع ملاحظة قصيرة، ويبقى بلا محادثة حتى يقبله.',
          locale,
        )}
      </Text>

      {offline ? (
        <InfoNote>
          <Text variant="bodySm">
            {translate('أنت غير متصل. لا يمكن إرسال طلب الآن.', locale)}
          </Text>
        </InfoNote>
      ) : null}

      {error ? <InlineError message={error} /> : null}

      <SectionLabel hint="الأعضاء الموثّقون فقط. لا يظهر أحد من خارج المساحة.">
        اختر عضواً
      </SectionLabel>

      {snapshot.directory.length === 0 ? (
        <EmptyState
          title="لا أعضاء متاحون"
          message="لا يمكن بدء محادثة الآن. قد تكون كل العضويات محظورة أو غير متاحة."
          actionLabel="العودة"
          onAction={() => navigation.goBack()}
        />
      ) : (
        <Card style={styles.directory}>
          {snapshot.directory.map((person, index) => {
            const existing = hasConversation(person.id);
            const isSelected = selected === person.id;
            return (
              <View key={person.id}>
                {index > 0 ? <View style={styles.divider} /> : null}
                <MemberRow
                  member={person}
                  selected={isSelected}
                  action={
                    existing ? (
                      <Badge label="محادثة قائمة" tone="neutral" />
                    ) : undefined
                  }
                  onPress={existing ? undefined : () => setSelected(person.id)}
                />
              </View>
            );
          })}
        </Card>
      )}

      {member ? (
        <Card style={styles.selectedCard}>
          <Text variant="label" style={styles.selectedLabel}>
            {translate('الطلب موجّه إلى', locale)}
          </Text>
          <Text variant="title">{member.displayName}</Text>
        </Card>
      ) : null}

      <SectionLabel hint="اختياري. لا تكتب معلومات حسّاسة أو عناوين.">
        ملاحظة قصيرة
      </SectionLabel>
      <Field
        label="لماذا تودّ التحدّث؟"
        value={note}
        onChangeText={setNote}
        multiline
        numberOfLines={3}
        maxLength={MAX_NOTE}
        placeholder="مثال: أودّ التنسيق بشأن زيارة العائلة القادمة."
        help={`${note.length}/${MAX_NOTE}`}
        style={styles.noteInput}
      />

      <Button
        label="إرسال طلب المحادثة"
        icon="send"
        fullWidth
        loading={busy}
        disabled={!member || offline}
        onPress={() => void send()}
        style={styles.submit}
      />

      <Card style={styles.ruleCard}>
        <View style={styles.ruleHead}>
          <Icon name="lock" size={15} color={colors.flame2} />
          <Text variant="title" style={styles.ruleTitle}>
            {translate('ماذا يعني الطلب؟', locale)}
          </Text>
        </View>
        <Text variant="bodySm">
          {translate(
            'لا يرى الطرف الآخر محتوى المساحة، ولا يمكنك إرسال نصّ قبل قبوله. الرفض لا يُبلَّغ، ويمكنك حظر العضو بدل الردّ.',
            locale,
          )}
        </Text>
      </Card>

      <InfoNote>
        <Text variant="bodySm">
          {translate(
            'قد يطّلع المشرفون المخوّلون على المحادثات عند الضرورة ووفق سياسة الإشراف. لا ندّعي تشفيراً طرفاً لطرف.',
            locale,
          )}
        </Text>
      </InfoNote>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  directory: { padding: 0, paddingHorizontal: spacing.sm },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.lineSoft,
    marginHorizontal: spacing.sm,
  },
  selectedCard: {
    marginTop: spacing.md,
    gap: spacing.xs,
    backgroundColor: colors.soft,
    borderColor: colors.flame,
  },
  selectedLabel: { color: colors.flame2 },
  noteInput: { minHeight: 92, textAlignVertical: 'top' },
  submit: { marginTop: spacing.lg },

  ruleCard: { gap: spacing.xs, marginTop: spacing.lg },
  ruleHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ruleTitle: { flex: 1 },

  success: { gap: spacing.md, marginTop: spacing.md },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: radius.pill,
    backgroundColor: colors.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
