/**
 * Personal data protection — plain-language commitments for families.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Card,
  PageHeader,
  Screen,
  Text,
} from '../components/ui';
import { InfoNote } from '../components/rows';
import { colors, spacing } from '../lib/design-tokens';
import { useAppNavigation } from '../navigation/types';

const SECTIONS: Array<{ title: string; body: string }> = [
  {
    title: 'ما نجمعه ولماذا',
    body: 'نجمع الحدّ الأدنى: اسمك، وصلتك بالشهيد، وسيلة اتصال واحدة، ثم الشهادة نفسها. الغاية الوحيدة حفظ ذاكرة الشهداء وإبلاغك بما يقرّره المجلس. زيارة المنصّة لا تتطلّب حساباً، ولا نستخدم أيّ متعقّب ولا إعلان.',
  },
  {
    title: 'ما لا يُنشر أبداً',
    body: 'رقم هاتفك وبريدك الإلكتروني لا يظهران في أيّ صفحة ولا في البيانات المفتوحة. عناوين الشبكة لا تُحفظ صريحة، بل بصمة مشفّرة تُستعمل فقط لمنع إساءة الاستخدام. وبيانات الموقع الجغرافي في الصور تُحذف آلياً عند الإرسال.',
  },
  {
    title: 'موافقتك ونطاقاتها الثلاثة',
    body: 'لا تُحفظ أيّ شهادة من دون موافقة صريحة. تختار النطاق: النشر العلني، أو للباحثين فقط دون نشر، أو الأرشيف فقط. ولا يمكن نشر نصّ قبل مراجعة المؤسسة.',
  },
  {
    title: 'كيف تسحب موافقتك',
    body: 'في أيّ وقت، من صفحة متابعة الشهادة: أدخل رمز التتبّع ووسيلة الاتصال التي قدّمتها. تُرفع الشهادة فوراً من الصفحات العلنية.',
  },
  {
    title: 'مدّة الحفظ',
    body: 'الشهادات المقبولة تُحفظ ما دامت موافقتك قائمة. الشهادات المرفوضة وبيانات الاتصال تُحذف بعد المراجعة في الآجال التي تحدّدها المؤسسة. سجلّ العمليات يُحفظ للتدقيق دون بيانات اتصال.',
  },
  {
    title: 'الأمان والاستضافة',
    body: 'الاتصال مشفّر (HTTPS). كل ملفّ يُرسل يخضع لفحص النوع والمحتوى. الوصول إلى الإدارة مقيّد بصلاحيات متدرّجة، وكل عملية تُسجّل في سجلّ تدقيق غير قابل للتعديل.',
  },
  {
    title: 'الإطار القانوني وحقوقك',
    body: 'تُعالج المعطيات وفق القانون الأساسي عدد 63 لسنة 2004 المؤرّخ في 27 جويلية 2004 المتعلّق بحماية المعطيات ذات الطابع الشخصي، تحت رقابة الهيئة الوطنية لحماية المعطيات الشخصية. لك حقّ الاطّلاع والتصحيح والاعتراض والحذف.',
  },
  {
    title: 'المسؤول عن المعالجة',
    body: 'مؤسسة فداء. تُوجَّه كل طلب يتعلّق بمعطياتك إلى المؤسسة عبر قنواتها الرسمية.',
  },
];

export default function PrivacyScreen() {
  const navigation = useAppNavigation();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Screen
      header={
        <PageHeader
          title="حماية المعطيات"
          eyebrow="بلغة واضحة للعائلات"
          onBack={() => navigation.goBack()}
        />
      }
    >
      <Text variant="body" style={styles.lede}>
        هذه الصفحة مكتوبة للعائلات بلغة واضحة: ما نجمعه، ولماذا، وما يبقى بين يديك.
      </Text>

      <InfoNote>
        <Text variant="caption">
          مسوّدة نصّ: تُراجعها المصالح القانونية لمؤسسة فداء قبل التشغيل الرسمي.
        </Text>
      </InfoNote>

      {SECTIONS.map((section, index) => {
        const isOpen = open === index;
        return (
          <Card
            key={section.title}
            onPress={() => setOpen(isOpen ? null : index)}
            accessibilityLabel={section.title}
            style={styles.card}
          >
            <View style={styles.head}>
              <Text variant="title" style={styles.title}>
                {section.title}
              </Text>
              <Text style={styles.chevron}>{isOpen ? '−' : '+'}</Text>
            </View>
            {isOpen ? (
              <Text variant="body" style={styles.body}>
                {section.body}
              </Text>
            ) : null}
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lede: { marginBottom: spacing.md },
  card: { marginBottom: spacing.sm, padding: spacing.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { flex: 1, color: colors.ink },
  chevron: { fontSize: 20, color: colors.flame, fontWeight: '700', width: 20, textAlign: 'center' },
  body: { marginTop: spacing.sm, lineHeight: 24 },
});
