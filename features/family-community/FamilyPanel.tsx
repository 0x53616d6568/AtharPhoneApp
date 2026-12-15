/**
 * The member's own family: create it, join it with a code, or manage it.
 * The server decides which of these states applies.
 */
import React, { useState } from 'react';
import { Share } from 'react-native';
import { Button, Card, Field, Text } from '../../components/ui';
import { spacing } from '../../lib/design-tokens';
import { useLocale } from '../../lib/locale';
import { relationships, type Copy, type Relationship } from './relationships';

type Person = { id: string; displayName: string; relationship: string };
type Role = 'creator' | 'deputy' | 'member';
export type Family =
  | { state: 'none' } | { state: 'waiting' } | { state: 'can_create' } | { state: 'needs_memorial' }
  | { state: 'joined'; id: string; name: string; role: Role; me: string; code?: string;
      members: (Person & { role: Role })[]; requests: Person[] };

type Props = {
  family: Family;
  busy: boolean;
  /** Sends one request, then refreshes the screen. `errors` maps an HTTP status to a message. */
  send: (path: string, body: object, errors?: Record<string, string>) => void;
};

const spaced = { gap: spacing.md };

const roles: Record<Role, Copy> = {
  creator: ['منشئ العائلة', 'Créateur', 'Creator'],
  deputy: ['نائب', 'Adjoint', 'Deputy'],
  member: ['فرد من العائلة', 'Membre', 'Member'],
};

function useCopy() {
  const { locale } = useLocale();
  return (...copy: Copy) => copy[locale === 'ar' ? 0 : locale === 'fr' ? 1 : 2];
}

function RelationshipPicker({ value, onChange, busy }: { value?: Relationship; onChange: (value: Relationship) => void; busy: boolean }) {
  const t = useCopy();
  return <>
    <Text>{t('ما صلتك بالشهيد؟', 'Quel est votre lien de parenté ?', 'What is your relationship?')}</Text>
    {Object.entries(relationships).map(([key, copy]) =>
      <Button key={key} variant={key === value ? 'primary' : 'outline'} label={t(...(copy as Copy))}
        onPress={() => onChange(key as Relationship)} disabled={busy} />)}
  </>;
}

/** Asking to join. Nothing about the family is shown until someone accepts. */
export function JoinFamilyForm({ busy, send }: Omit<Props, 'family'>) {
  const t = useCopy();
  const [code, setCode] = useState('');
  const [relationship, setRelationship] = useState<Relationship>();
  const join = () => {
    // Codes of 20 characters were issued before families existed and work once.
    const direct = code.replace(/[\s-]/g, '').length === 20;
    const wrongCode = t('الرمز غير صحيح. اطلب الرمز الحالي من منشئ العائلة.',
      'Ce code est incorrect. Demandez le code actuel au créateur de la famille.',
      'This code is not valid. Ask the family creator for the current code.');
    send(direct ? '/reference/redeem' : '/family/join', { code, relationship }, { 400: wrongCode, 404: wrongCode });
  };
  return <>
    <Text>{t('أدخل رمز العائلة الذي أعطاك إياه قريبك. سيؤكّد منشئ العائلة طلبك.',
      'Saisissez le code donné par votre proche. Le créateur de la famille confirmera votre demande.',
      'Enter the code your relative gave you. The family creator will confirm your request.')}</Text>
    <Field label={t('رمز العائلة', 'Code familial', 'Family code')} value={code} onChangeText={setCode}
      autoCapitalize="characters" autoCorrect={false} maxLength={48} />
    <RelationshipPicker value={relationship} onChange={setRelationship} busy={busy} />
    <Button label={t('انضمّ إلى العائلة', 'Rejoindre la famille', 'Join the family')}
      disabled={busy || !code.trim() || !relationship} onPress={join} />
  </>;
}

function CreateFamilyForm({ busy, send }: Omit<Props, 'family'>) {
  const t = useCopy();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState<Relationship>();
  const [joining, setJoining] = useState(false);
  return <>
    {joining ? <JoinFamilyForm busy={busy} send={send} /> : <>
      <Text variant="title">{t('أنشئ عائلتك', 'Créez votre famille', 'Create your family')}</Text>
      <Text>{t('ستحصل على رمز تعطيه لأقاربك، وأنت من يوافق على كل طلب.',
        'Vous recevrez un code à donner à vos proches, et vous accepterez chaque demande.',
        'You will get a code to give your relatives, and you approve each request.')}</Text>
      <Field label={t('اسم العائلة', 'Nom de la famille', 'Family name')} value={name} onChangeText={setName} maxLength={80} />
      <RelationshipPicker value={relationship} onChange={setRelationship} busy={busy} />
      <Button label={t('إنشاء العائلة', 'Créer la famille', 'Create family')}
        disabled={busy || name.trim().length < 2 || !relationship}
        onPress={() => send('/family', { name, relationship }, { 409: t(
          'أنشأ أحد أقاربك عائلة لهذا الشهيد. اطلب منه الرمز للانضمام إليها.',
          'Un proche a déjà créé une famille pour ce martyr. Demandez-lui le code.',
          'A relative already created a family for this martyr. Ask them for the code.') })} />
    </>}
    <Button variant="ghost" disabled={busy} onPress={() => setJoining(!joining)} label={joining
      ? t('إنشاء عائلة جديدة', 'Créer une nouvelle famille', 'Create a new family')
      : t('لديّ رمز عائلة', 'J’ai un code familial', 'I have a family code')} />
  </>;
}

export function FamilyPanel({ family, busy, send }: Props) {
  const t = useCopy();
  // Actions that are hard to undo need a second tap on the same button.
  const [confirming, setConfirming] = useState('');
  const confirm = (key: string, run: () => void) => {
    if (confirming !== key) { setConfirming(key); return; }
    setConfirming('');
    run();
  };
  const sure = t('اضغط مرة ثانية للتأكيد', 'Appuyez encore pour confirmer', 'Tap again to confirm');
  const relation = (value: string) => value in relationships ? t(...(relationships[value as Relationship] as Copy)) : '';

  if (family.state === 'none') return null;
  if (family.state === 'waiting') {
    return <Text>{t('أُرسل طلبك. ينتظر موافقة منشئ العائلة.', 'Demande envoyée. Le créateur de la famille doit l’accepter.',
      'Request sent. The family creator needs to accept it.')}</Text>;
  }
  if (family.state === 'needs_memorial') {
    return <Text>{t('تتأكّد المؤسسة من اسم شهيدكم، ثم يمكنك إنشاء عائلتك.',
      'La Fondation vérifie le nom de votre martyr. Vous pourrez ensuite créer votre famille.',
      'The Foundation is confirming your martyr’s record. You can then create your family.')}</Text>;
  }
  if (family.state === 'can_create') return <CreateFamilyForm busy={busy} send={send} />;

  const { code, members, requests, role, me } = family;
  const share = () => void Share.share({ message: t(
    `انضمّ إلى «${family.name}» في تطبيق أثر بهذا الرمز: ${code}`,
    `Rejoignez « ${family.name} » dans l’application Athar avec ce code : ${code}`,
    `Join “${family.name}” in the Athar app with this code: ${code}`) }).catch(() => undefined);
  return <>
    <Text variant="title">{family.name}</Text>
    {code && <Card style={spaced}>
      <Text>{t('رمز العائلة', 'Code familial', 'Family code')}</Text>
      <Text variant="h2" selectable style={{ writingDirection: 'ltr' }}>{code}</Text>
      <Button label={t('إرسال الرمز إلى قريب', 'Envoyer à un proche', 'Send to a relative')} disabled={busy} onPress={share} />
      <Button variant="ghost" disabled={busy} label={confirming === 'code' ? sure : t('تغيير الرمز', 'Changer le code', 'Change the code')}
        onPress={() => confirm('code', () => send('/family/code', {}))} />
    </Card>}
    {requests.length > 0 && <Text variant="title">{t('طلبات الانضمام', 'Demandes', 'Join requests')}</Text>}
    {requests.map(person => <Card key={person.id} style={spaced}>
      <Text>{person.displayName}</Text>
      <Text variant="bodySm">{relation(person.relationship)}</Text>
      <Text variant="bodySm">{t('اقبل فقط من تعرفه. اتصل به إن شككت.', 'N’acceptez que les personnes que vous connaissez.',
        'Accept only people you know. Call them if unsure.')}</Text>
      <Button label={t('قبول', 'Accepter', 'Accept')} disabled={busy}
        onPress={() => send('/family/requests', { memberId: person.id, accept: true })} />
      <Button variant="outline" disabled={busy} label={confirming === 'decline:' + person.id ? sure : t('رفض', 'Refuser', 'Decline')}
        onPress={() => confirm('decline:' + person.id, () => send('/family/requests', { memberId: person.id, accept: false }))} />
    </Card>)}
    <Text variant="title">{t('أفراد العائلة', 'Membres', 'Members')}</Text>
    {members.map(person => {
      const canRemove = person.id !== me && person.role !== 'creator' && (role === 'creator' || (role === 'deputy' && person.role === 'member'));
      const promote = person.role === 'member';
      return <Card key={person.id} style={spaced}>
        <Text>{person.displayName}</Text>
        <Text variant="bodySm">{[relation(person.relationship), t(...roles[person.role])].filter(Boolean).join(' · ')}</Text>
        {role === 'creator' && person.role !== 'creator' && <Button variant="outline" disabled={busy}
          label={confirming === 'role:' + person.id ? sure : promote
            ? t('تعيينه نائباً', 'Nommer adjoint', 'Make deputy') : t('إلغاء النيابة', 'Retirer le rôle d’adjoint', 'Remove deputy role')}
          onPress={() => confirm('role:' + person.id, () => send('/family/members',
            { memberId: person.id, action: promote ? 'make_deputy' : 'make_member' }))} />}
        {canRemove && <Button variant="ghost" disabled={busy}
          label={confirming === 'remove:' + person.id ? sure : t('إزالة من العائلة', 'Retirer de la famille', 'Remove from family')}
          onPress={() => confirm('remove:' + person.id, () => send('/family/members', { memberId: person.id, action: 'remove' }))} />}
      </Card>;
    })}
  </>;
}
