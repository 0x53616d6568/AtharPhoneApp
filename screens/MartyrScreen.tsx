/**
 * Martyr record — the full documented file: identity, dates, biography,
 * gallery, testimonies, linked memorials and the integrity fingerprint.
 */

import React, { useState } from 'react';
import { Image, Linking, Platform, Share, StyleSheet, View } from 'react-native';
import { useRoute, type RouteProp } from '@react-navigation/native';
import {
  Badge,
  Button,
  Card,
  Divider,
  ErrorState,
  Icon,
  KeyValue,
  LoadingState,
  PageHeader,
  Screen,
  SectionTitle,
  StaleBanner,
  Text,
} from '../components/ui';
import { DemoNote, InfoNote } from '../components/rows';
import { colors, radius, spacing } from '../lib/design-tokens';
import { api } from '../lib/api';
import { useResource } from '../hooks/useResource';
import { ageAt, formatDate, formatNumber, shortHash } from '../lib/format';
import { localized } from '../lib/i18n';
import { useLocale } from '../lib/locale';
import { relationLabel } from '../lib/strings';
import { translate } from '../lib/translate';
import { useAppNavigation, type RootStackParamList } from '../navigation/types';
import type { GalleryItem as GalleryPicture } from '../types/api';

type MartyrRoute = RouteProp<RootStackParamList, 'Martyr'>;

export default function MartyrScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<MartyrRoute>();
  const { id } = route.params;

  const resource = useResource(`martyr:${id}`, () => api.getMartyr(id).then((r) => r.data), {
    cacheKey: `martyr:${id}`,
  });

  const [showFrench, setShowFrench] = useState(false);
  const { locale } = useLocale();
  const martyr = resource.data;
  const displayName = martyr ? localized(martyr.name, locale) : route.params.name ?? '';
  const biography = martyr ? localized(martyr.biography, locale) : '';
  const portrait = martyr?.gallery.find((item) => item.kind === 'portrait' && item.url);
  const gallery = martyr?.gallery.filter((item) => item !== portrait) ?? [];
  const canShowFrench = !!martyr && locale === 'ar' && !!martyr.biography.fr;

  const onShare = async () => {
    if (!martyr) return;
    await Share.share({
      message: `${localized(martyr.name, locale)}\n${martyr.permalink}`,
    });
  };

  return (
    <Screen
      header={
        <PageHeader
          title={displayName || 'ملفّ الشهيد'}
          eyebrow="ملفّ توثيقي"
          onBack={() => navigation.goBack()}
        />
      }
      refreshing={resource.refreshing}
      onRefresh={resource.reload}
    >
      {resource.loading && !martyr ? (
        <LoadingState label="جارٍ فتح الملفّ…" />
      ) : resource.error && !martyr ? (
        <ErrorState
          error={resource.error}
          onRetry={resource.reload}
          message={
            resource.error.status === 404
              ? 'لم نجد هذا الملفّ في السجل. ربّما تغيّر رقمه أو لم يُنشر بعد.'
              : undefined
          }
        />
      ) : martyr ? (
        <>
          {resource.fromCache ? <StaleBanner /> : null}
          {martyr.is_demo ? <DemoNote /> : null}

          {/* ------------------------------------------------------ identity */}
          <Card style={styles.identityCard}>
            {portrait?.url ? (
              <Image
                source={{ uri: portrait.url }}
                style={styles.portrait}
                resizeMode="cover"
                accessibilityLabel={displayName}
              />
            ) : null}
            <Text variant="h2" style={styles.name}>
              {localized(martyr.name, locale)}
            </Text>
            {martyr.name.fr || martyr.name.ar ? (
              <Text variant="bodySm" style={styles.latinName}>
                {locale === 'ar' ? martyr.name.fr : martyr.name.ar}
              </Text>
            ) : null}

            <View style={styles.badgeRow}>
              <Badge label={translate('{n} شمعة', locale, { n: formatNumber(martyr.candles) })} tone="gold" />
              {martyr.region ? <Badge label={localized(martyr.region.name, locale)} tone="neutral" /> : null}
              {ageAt(martyr.birth_date, martyr.death_date) !== null ? (
                <Badge
                  label={translate('{n} سنة', locale, { n: ageAt(martyr.birth_date, martyr.death_date) ?? 0 })}
                  tone="neutral"
                />
              ) : null}
            </View>

            <Divider />
            {martyr.father_name?.ar ? (
              <KeyValue label="اسم الأب" value={localized(martyr.father_name, locale)} />
            ) : null}
            {martyr.official_number ? (
              <KeyValue label="الترتيب بالقائمة الرسمية" value={String(martyr.official_number)} />
            ) : null}
            <KeyValue label="الميلاد" value={`${formatDate(martyr.birth_date, locale)}`} />
            {martyr.birth_place?.ar ? (
              <KeyValue label="مكان الميلاد" value={localized(martyr.birth_place, locale)} />
            ) : null}
            <KeyValue label="تاريخ الاستشهاد" value={formatDate(martyr.death_date, locale)} />
            {martyr.death_place?.ar ? (
              <KeyValue label="مكان الاستشهاد" value={localized(martyr.death_place, locale)} />
            ) : null}
            {martyr.region ? <KeyValue label="الجهة" value={localized(martyr.region.name, locale)} /> : null}
          </Card>

          <View style={styles.actionsRow}>
            <Button
              label="شمعة ذكرى"
              icon="candle"
              variant="primary"
              onPress={() =>
                navigation.navigate('Tabs', {
                  screen: 'Candle',
                  params: { martyrId: martyr.id, martyrName: martyr.name.ar },
                })
              }
              style={styles.actionButton}
            />
            <Button
              label="مشاركة"
              icon="share"
              variant="ghost"
              onPress={() => void onShare()}
              style={styles.actionButton}
            />
          </View>

          {/* ----------------------------------------------------- biography */}
          {biography ? (
            <>
              <SectionTitle title="السيرة" />
              <Card>
                <Text variant="body" style={styles.biography}>
                  {biography}
                </Text>
                {canShowFrench ? (
                  <Text
                    style={styles.langToggle}
                    accessibilityRole="button"
                    onPress={() => setShowFrench((value) => !value)}
                  >
                    {showFrench ? 'إخفاء النصّ الفرنسي' : 'عرض النصّ الفرنسي'}
                  </Text>
                ) : null}
                {showFrench && martyr.biography.fr ? (
                  <Text style={styles.frenchText} selectable>
                    {martyr.biography.fr}
                  </Text>
                ) : null}
              </Card>
            </>
          ) : null}

          {/* -------------------------------------------------------- gallery */}
          {gallery.length > 0 ? (
            <>
              <SectionTitle title="الصور والوثائق" hint={translate('{n} عنصراً', locale, { n: gallery.length })} />
              <Gallery images={gallery} />
            </>
          ) : null}

          {/* ---------------------------------------------------- testimonies */}
          {martyr.testimonies.length > 0 ? (
            <>
              <SectionTitle
                title="شهادات العائلة"
                hint="تُنشر بموافقة صريحة ودون ذكر بيانات الاتصال"
              />
              {martyr.testimonies.map((testimony, index) => (
                <Card key={`${testimony.kind}-${index}`} style={styles.testimonyCard}>
                  {testimony.title ? (
                    <Text variant="title" style={styles.testimonyTitle}>
                      {testimony.title}
                    </Text>
                  ) : null}
                  {testimony.relation ? (
                    <Badge
                      label={relationLabel(locale, testimony.relation)}
                      tone="flame"
                    />
                  ) : null}
                  {testimony.text ? (
                    <Text variant="body" style={styles.testimonyText}>
                      {testimony.text}
                    </Text>
                  ) : null}
                  {testimony.media_url ? (
                    <Button
                      label="فتح الملفّ المرفق"
                      variant="outline"
                      onPress={() => void Linking.openURL(testimony.media_url as string)}
                    />
                  ) : null}
                </Card>
              ))}
            </>
          ) : null}

          {/* ------------------------------------------------------ memorials */}
          {martyr.memorials.length > 0 ? (
            <>
              <SectionTitle title="النصب التذكارية المرتبطة" />
              {martyr.memorials.map((memorial) => (
                <Card
                  key={memorial.slug}
                  onPress={() => navigation.navigate('Monument', { slug: memorial.slug, name: localized(memorial.name, locale) })}
                  style={styles.memorialCard}
                  accessibilityLabel={localized(memorial.name, locale)}
                >
                  <View style={styles.memorialRow}>
                    <Icon name="pin" size={18} color={colors.flame} />
                    <Text variant="body" style={styles.memorialName} numberOfLines={2}>
                      {localized(memorial.name, locale)}
                    </Text>
                    <Icon name="forward" size={18} color={colors.mute} />
                  </View>
                </Card>
              ))}
            </>
          ) : null}

          {/* ------------------------------------------------------- integrity */}
          <SectionTitle title="سلامة الملفّ" />
          <Card>
            <KeyValue label="الرقم" value={martyr.id} />
            <KeyValue label="آخر تحديث" value={formatDate(martyr.updated_at, locale)} />
            <KeyValue label="بصمة الملفّ" value={shortHash(martyr.record_hash)} />
            <Text
              style={styles.permalink}
              selectable
              onPress={() => void Linking.openURL(martyr.permalink)}
            >
              {martyr.permalink}
            </Text>
          </Card>

          <InfoNote>
            <Text variant="caption">
              لكلّ ملفّ رابط دائم وبصمة تشهد على أنّ النصّ لم يتغيّر منذ الاقتباس. عند
              الاستشهاد، اذكر الرابط وتاريخ الاطّلاع.
            </Text>
          </InfoNote>

          <Button
            label="فتح الملفّ على الموقع"
            variant="ghost"
            fullWidth
            onPress={() => void Linking.openURL(martyr.permalink)}
            style={styles.webButton}
          />
        </>
      ) : null}
    </Screen>
  );
}

function Gallery({ images }: { images: GalleryPicture[] }) {
  return (
    <View style={styles.galleryGrid}>
      {images.map((image, index) => (
        <GalleryItem key={`${image.url ?? index}`} item={image} />
      ))}
    </View>
  );
}

function GalleryItem({ item }: { item: GalleryPicture }) {
  const [failed, setFailed] = useState(false);
  const { locale } = useLocale();
  const caption = localized(item.caption, locale);

  if (!item.url || failed) {
    return (
      <View style={[styles.galleryItem, styles.galleryFallback]}>
        <Icon name="doc" size={22} color={colors.mute} />
        <Text variant="caption" style={styles.galleryCaption} numberOfLines={2}>
          {caption || 'وثيقة'}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.galleryItem}>
      <Image
        source={{ uri: item.url }}
        style={styles.galleryImage}
        onError={() => setFailed(true)}
        accessibilityLabel={caption}
        accessibilityIgnoresInvertColors
      />
      {caption ? (
        <Text variant="caption" style={styles.galleryCaption} numberOfLines={2}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  identityCard: { gap: spacing.xs },
  portrait: { width: 120, height: 146, alignSelf: 'center', borderRadius: radius.md, marginBottom: spacing.sm },
  name: { textAlign: 'right' },
  latinName: { textAlign: 'right', color: colors.mute, letterSpacing: 0.3 },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },

  actionsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  actionButton: { flex: 1 },

  biography: { lineHeight: 27 },
  langToggle: {
    marginTop: spacing.md,
    color: colors.flame,
    fontWeight: '700',
    fontSize: 13,
    textAlign: 'right',
  },
  frenchText: {
    marginTop: spacing.md,
    color: colors.ink2,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'left',
    ...Platform.select({ web: {}, default: { direction: 'ltr' as const } }),
  },

  galleryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  galleryItem: {
    width: '47.8%',
    flexGrow: 1,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  galleryImage: { width: '100%', aspectRatio: 1, backgroundColor: colors.soft },
  galleryFallback: {
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
  },
  galleryCaption: { padding: spacing.sm },

  testimonyCard: { gap: spacing.sm, marginBottom: spacing.md },
  testimonyTitle: { color: colors.flame },
  testimonyText: { lineHeight: 26 },

  memorialCard: { padding: spacing.md, marginBottom: spacing.sm },
  memorialRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  memorialName: { flex: 1 },

  permalink: { color: colors.flame, fontSize: 12, marginTop: spacing.sm, textAlign: 'left' },
  webButton: { marginTop: spacing.lg },
});
