/**
 * Small formatting helpers used only inside the private family space.
 * Dates follow the selected locale; names and message bodies are never
 * transformed beyond initials for the monogram.
 */

import { formatDate, parseDate } from '../../lib/format';
import type { Locale } from '../../lib/i18n';

let counter = 0;

/** Stable enough for demo idempotency; the server will use a UUID. */
export function newClientMessageId(): string {
  counter += 1;
  return `c-${Date.now().toString(36)}-${counter.toString(36)}`;
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** «اليوم 09:20» / «Hier 18:25» / a full date for older items. */
export function formatWhen(iso: string, locale: Locale): string {
  const date = parseDate(iso);
  if (!date) return '';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfItem = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startOfToday - startOfItem) / 86_400_000);
  const time = formatTime(iso);
  if (dayDiff === 0) {
    if (locale === 'fr') return `Aujourd’hui ${time}`;
    if (locale === 'en') return `Today ${time}`;
    return `اليوم ${time}`;
  }
  if (dayDiff === 1) {
    if (locale === 'fr') return `Hier ${time}`;
    if (locale === 'en') return `Yesterday ${time}`;
    return `أمس ${time}`;
  }
  return formatDate(iso, locale);
}

export function formatDay(iso: string, locale: Locale): string {
  return formatDate(iso, locale);
}

/** One or two letters for a dignified monogram; never an avatar photo. */
export function initials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (parts.length === 0) return '·';
  return parts
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase();
}

export function pluralMembers(count: number, locale: Locale): string {
  if (locale === 'fr') return `${count} membres`;
  if (locale === 'en') return `${count} members`;
  return `${count} عضواً`;
}
