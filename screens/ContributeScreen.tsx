/**
 * How to contribute — five ways to take part, with no money involved.
 */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Icon,
  PageHeader,
  Screen,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';

type Action = {
  title: string;
  body: string;
  icon: string;
  cta: string;
  screen?: keyof RootStackParamList;
  tab?: 'Register' | 'Candle';
};

const ACTIONS: Action[] = [
  {
    title: 'شارك شهادة',
    body: 'إن كنت من عائلة الشهيد أو من أقاربه، شارك نصّاً أو صورة. تراجعها المؤسسة قبل النشر، وموافقتك تبقى بين يديك.',
    icon: 'heart',
    cta: 'فضاء الشهادات',
    screen: 'Testify',
  },
  {
    title: 'أشعل شمعة',
    body: 'لحظة وفاء: شمعة لشهيد بعينه أو لكل الشهداء، مع رسالة إن أردت.',
    icon: 'candle',
    cta: 'شمعة ذكرى',
    tab: 'Candle',
  },
  {
    title: 'أبلغ عن نصب تذكاري',
    body: 'نصب غائب عن الخريطة، أو متضرّر، أو يحتاج إلى عناية؟ أبلغ المؤسسة بموقعه وصورة عنه.',
    icon: 'pin',
    cta: 'قائمة النصب',
    screen: 'Monuments',
  },
  {
    title: 'شارك ملفّاً',
    body: 'لكلّ ملفّ رابط دائم لا يتغيّر. شاركه ليبقى الاسم حاضراً.',
    icon: 'share',
    cta: 'تصفّح السجل',
    tab: 'Register',
  },
  {
    title: 'زُر نصباً',
    body: 'النصب التذكارية قريبة منك في عدّة جهات، ولكلّ منها صفحة تحفظ أسماءها.',
    icon: 'map',
    cta: 'النصب التذكارية',
    screen: 'Monuments',
  },
];

export default function ContributeScreen() {
  const navigation = useAppNavigation();

  return (
    <Screen
      header={
        <PageHeader
          title="كيف تساهم"
          eyebrow="عمل مشترك"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        حفظ الذاكرة عمل مشترك. هذه طرق المشاركة، وكلّها بلا مقابل مالي.
      </Text>

      <InfoNote>
        <Text variant="caption">
          هذه المنصّة لا تجمع أيّ تبرّع. من يرغب في دعم عائلات الشهداء يتوجّه إلى القنوات
          الرسمية لمؤسسة فداء.
        </Text>
      </InfoNote>

      {ACTIONS.map((action, index) => (
        <Card key={action.title} style={styles.card}>
          <View style={styles.head}>
            <View style={styles.iconWrap}>
              <Icon name={action.icon} size={18} color={colors.flame} />
            </View>
            <View style={styles.headText}>
              <Text variant="title">
                {index + 1}. {action.title}
              </Text>
            </View>
          </View>
          <Text variant="body" style={styles.body}>
            {action.body}
          </Text>
          <Button
            label={action.cta}
            variant="outline"
            onPress={() => {
              if (action.screen) navigation.navigate(action.screen as never);
              else if (action.tab) navigation.navigate('Tabs', { screen: action.tab });
            }}
          />
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  card: { gap: spacing.md, marginBottom: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: { flex: 1 },
  body: { lineHeight: 24 },
});
