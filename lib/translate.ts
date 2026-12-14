/**
 * Source-string catalog (gettext style): the Arabic interface text is the key,
 * French and English are the translations. Keeping the key as the source means
 * an untranslated string is still readable Arabic, never an empty label or a
 * raw key on screen.
 *
 * Historical content is never translated here: names, biographies, testimonies
 * and event texts come from the API in their own languages.
 */

import { CATALOG } from './catalog';
import { interpolate, type Locale } from './i18n';

export function translate(
  source: string,
  locale: Locale,
  vars?: Record<string, string | number>,
): string {
  if (locale === 'ar') return interpolate(source, vars);
  const entry = CATALOG[source];
  return interpolate(entry ? entry[locale] : source, vars);
}
