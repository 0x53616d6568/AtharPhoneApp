/**
 * Localization primitives.
 *
 * Arabic (Modern Standard) is the source language; French and English are the
 * other two official interface languages. Tunisian Darija is deliberately not
 * machine-translated: it is listed in the language screen as pending editorial
 * review until fluent Tunisian reviewers write it.
 *
 * Screen-specific copy lives next to its screen as a `Copy` object; shared copy
 * lives in `lib/strings.ts`. API content is localized with `localized()`.
 */

export type Locale = 'ar' | 'fr' | 'en';

export const LOCALES: Locale[] = ['ar', 'fr', 'en'];

export const LOCALE_LABEL: Record<Locale, string> = {
  ar: 'العربية الفصحى',
  fr: 'Français',
  en: 'English',
};

/** BCP 47 tags used for Intl formatting and document metadata. */
export const LOCALE_TAG: Record<Locale, string> = {
  ar: 'ar-TN',
  fr: 'fr-TN',
  en: 'en-GB',
};

export const isRTL = (locale: Locale): boolean => locale === 'ar';

export const isLocale = (value: unknown): value is Locale =>
  value === 'ar' || value === 'fr' || value === 'en';

export type Localized = { ar: string; fr: string; en: string };
export type LocalizedContent = { ar?: string | null; fr?: string | null; en?: string | null };

/**
 * Picks the best available text for a locale. Arabic is always the fallback:
 * a missing translation is never shown as an empty field.
 */
export function localized(value: LocalizedContent | null | undefined, locale: Locale): string {
  if (!value) return '';
  if (locale === 'fr') return value.fr?.trim() || value.ar || '';
  if (locale === 'en') return value.en?.trim() || value.fr?.trim() || value.ar || '';
  return value.ar || '';
}

/** Replaces `{name}` placeholders, leaving unknown ones untouched. */
export function interpolate(
  template: string,
  vars?: Record<string, string | number>,
): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in vars ? String(vars[key]) : whole,
  );
}

export type Copy<K extends string> = Record<K, Localized>;

/** Turns a screen's copy object into a `t(key)` function bound to one locale. */
export function makeT<K extends string>(copy: Copy<K>, locale: Locale) {
  return (key: K, vars?: Record<string, string | number>): string =>
    interpolate(copy[key][locale] || copy[key].ar, vars);
}

export type Translate<K extends string> = ReturnType<typeof makeT<K>>;
