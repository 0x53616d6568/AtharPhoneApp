/**
 * Formatting helpers — Arabic-first, with French and English variants.
 */

import { LOCALE_TAG, type Locale } from './i18n';

const AR_MONTHS = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** Locale-independent number grouping with Latin digits (matches the web site). */
export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString('en-US').replace(/,/g, ' ');
}

export function parseDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) {
    const parsed = new Date(iso);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function monthName(month: number, locale: Locale): string {
  if (locale === 'ar') return AR_MONTHS[month];
  try {
    return new Intl.DateTimeFormat(LOCALE_TAG[locale], { month: 'long' }).format(
      new Date(2020, month, 15),
    );
  } catch {
    return AR_MONTHS[month];
  }
}

/** 2010-12-17 → «17 ديسمبر 2010» / «17 décembre 2010» / «17 December 2010» */
export function formatDate(iso: string | null | undefined, locale: Locale = 'ar'): string {
  const date = parseDate(iso);
  if (!date) return '—';
  return `${date.getDate()} ${monthName(date.getMonth(), locale)} ${date.getFullYear()}`;
}

/** 2010-12-17 → «17/12/2010» */
export function formatShortDate(iso: string | null | undefined): string {
  const date = parseDate(iso);
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}

export function formatMonthDay(iso: string | null | undefined, locale: Locale = 'ar'): string {
  const date = parseDate(iso);
  if (!date) return '—';
  return `${date.getDate()} ${monthName(date.getMonth(), locale)}`;
}

export function ageAt(birthDate: string | null | undefined, endDate: string | null | undefined): number | null {
  const birth = parseDate(birthDate);
  const end = parseDate(endDate);
  if (!birth || !end) return null;
  let age = end.getFullYear() - birth.getFullYear();
  const beforeBirthday =
    end.getMonth() < birth.getMonth() ||
    (end.getMonth() === birth.getMonth() && end.getDate() < birth.getDate());
  if (beforeBirthday) age -= 1;
  return age >= 0 && age < 130 ? age : null;
}

export function shortHash(hash: string | null | undefined): string {
  if (!hash) return '—';
  return hash.slice(0, 12);
}

/** Day number inside the 29 days of the revolution (17 Dec 2010 → 14 Jan 2011). */
export function revolutionDay(iso: string): number | null {
  const date = parseDate(iso);
  if (!date) return null;
  const start = new Date(2010, 11, 17);
  const diff = Math.round((date.getTime() - start.getTime()) / 86_400_000);
  return diff >= 0 && diff < 29 ? diff + 1 : null;
}

export function arabicDigits(input: string): string {
  return input;
}

/** Picks Arabic when present, then French — never returns an empty string. */
export function pickArabic(ar: string | undefined, fallback = ''): string {
  return ar && ar.trim().length > 0 ? ar : fallback;
}

/** Distance in kilometres between two coordinates (haversine). */
export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number, locale: Locale = 'ar'): string {
  const metres = locale === 'ar' ? 'م' : locale === 'fr' ? 'm' : 'm';
  const kilometres = locale === 'ar' ? 'كم' : 'km';
  if (km < 1) return `${Math.round(km * 1000)} ${metres}`;
  if (km < 10) return `${km.toFixed(1)} ${kilometres}`;
  return `${Math.round(km)} ${kilometres}`;
}
