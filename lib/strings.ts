/**
 * Shared interface labels for navigation, generic states and consent scopes.
 * Screen-specific copy lives next to the screen it belongs to.
 *
 * Every entry is written in the three official interface languages. Tunisian
 * Darija is intentionally absent until Tunisian reviewers write it.
 */

import { translate } from './translate';
import { makeT, type Copy, type Locale } from './i18n';

const navCopy = {
  home: { ar: 'الرئيسية', fr: 'Accueil', en: 'Home' },
  register: { ar: 'السجل', fr: 'Registre', en: 'Register' },
  map: { ar: 'الخريطة', fr: 'Carte', en: 'Map' },
  candle: { ar: 'شمعة', fr: 'Bougie', en: 'Candle' },
  more: { ar: 'المزيد', fr: 'Plus', en: 'More' },
  settings: { ar: 'الإعدادات', fr: 'Réglages', en: 'Settings' },
};

export const navT = (locale: Locale) => makeT(navCopy, locale);

const appCopy = {
  name: { ar: 'أثر', fr: 'Athar', en: 'Athar' },
  longName: {
    ar: 'أثر — السجل الرقمي لذاكرة الثورة',
    fr: 'Athar — Registre numérique de la mémoire de la révolution',
    en: 'Athar — Digital register of the memory of the revolution',
  },
  tagline: {
    ar: 'لكلّ نورٍ هنا اسم… ولكلّ شهيدٍ أثر',
    fr: 'Chaque lumière ici a un nom… chaque martyr laisse une trace',
    en: 'Every light here has a name… every martyr leaves a trace',
  },
  owner: {
    ar: 'منصّة مؤسسة فداء لحفظ ذاكرة شهداء الثورة',
    fr: 'Plateforme de la Fondation Fidaa pour la mémoire des martyrs de la révolution',
    en: 'Fidaa Foundation platform for the memory of the revolution’s martyrs',
  },
  demoBanner: {
    ar: 'نسخة تجريبية: كل الأسماء والسير والشهادات المعروضة وهميّة ولا تخصّ أشخاصاً حقيقيين.',
    fr: 'Version de démonstration : tous les noms, récits et témoignages affichés sont fictifs et ne désignent aucune personne réelle.',
    en: 'Demonstration version: every name, story and testimony shown is fictional and refers to no real person.',
  },
};

export const appT = (locale: Locale) => makeT(appCopy, locale);

const commonCopy = {
  back: { ar: 'رجوع', fr: 'Retour', en: 'Back' },
  close: { ar: 'إغلاق', fr: 'Fermer', en: 'Close' },
  all: { ar: 'الكل', fr: 'Tout', en: 'All' },
  retry: { ar: 'إعادة المحاولة', fr: 'Réessayer', en: 'Try again' },
  loading: { ar: 'جارٍ التحميل…', fr: 'Chargement…', en: 'Loading…' },
  refreshing: { ar: 'جارٍ التحديث…', fr: 'Actualisation…', en: 'Refreshing…' },
  empty: { ar: 'لا توجد بيانات.', fr: 'Aucune donnée.', en: 'No data.' },
  offline: { ar: 'أنت غير متصل بالشبكة', fr: 'Vous êtes hors ligne', en: 'You are offline' },
  offlineBody: {
    ar: 'يُعرض آخر محتوى محفوظ على هذا الجهاز. تحقّق من الاتصال ثم أعد المحاولة.',
    fr: 'Le dernier contenu enregistré sur cet appareil est affiché. Vérifiez la connexion puis réessayez.',
    en: 'The last content saved on this device is shown. Check your connection and try again.',
  },
  staleBanner: {
    ar: 'محتوى محفوظ — قد لا يكون محدَّثاً.',
    fr: 'Contenu enregistré — il peut ne pas être à jour.',
    en: 'Saved content — it may not be up to date.',
  },
  search: { ar: 'بحث', fr: 'Rechercher', en: 'Search' },
  filter: { ar: 'تصفية', fr: 'Filtrer', en: 'Filter' },
  clear: { ar: 'مسح', fr: 'Effacer', en: 'Clear' },
  more: { ar: 'المزيد', fr: 'Plus', en: 'More' },
  show: { ar: 'عرض', fr: 'Voir', en: 'View' },
  share: { ar: 'مشاركة', fr: 'Partager', en: 'Share' },
  copy: { ar: 'نسخ', fr: 'Copier', en: 'Copy' },
  copied: { ar: 'تم النسخ', fr: 'Copié', en: 'Copied' },
  open: { ar: 'فتح', fr: 'Ouvrir', en: 'Open' },
  seeAll: { ar: 'عرض الكل', fr: 'Tout voir', en: 'See all' },
  optional: { ar: 'اختياري', fr: 'Facultatif', en: 'Optional' },
  required: { ar: 'مطلوب', fr: 'Requis', en: 'Required' },
};

export const commonT = (locale: Locale) => makeT(commonCopy, locale);

const relationCopy: Copy<'mother' | 'father' | 'sibling' | 'spouse' | 'child' | 'relative' | 'friend' | 'other'> = {
  mother: { ar: 'الأم', fr: 'La mère', en: 'Mother' },
  father: { ar: 'الأب', fr: 'Le père', en: 'Father' },
  sibling: { ar: 'الأخ أو الأخت', fr: 'Frère ou sœur', en: 'Sibling' },
  spouse: { ar: 'الزوج أو الزوجة', fr: 'Conjoint·e', en: 'Spouse' },
  child: { ar: 'الابن أو الابنة', fr: 'Fils ou fille', en: 'Child' },
  relative: { ar: 'قريب', fr: 'Proche', en: 'Relative' },
  friend: { ar: 'صديق', fr: 'Ami·e', en: 'Friend' },
  other: { ar: 'صلة أخرى', fr: 'Autre lien', en: 'Other relation' },
};

export type RelationKey = keyof typeof relationCopy;

export function relationLabel(locale: Locale, key: string | null | undefined): string {
  if (!key) return '';
  const t = makeT(relationCopy, locale);
  if (key in relationCopy) return t(key as RelationKey);
  // The public API gives the relation as Arabic text: find the entry it names.
  const named = Object.entries(relationCopy).find(([, copy]) => copy.ar === key.trim());
  return named ? t(named[0] as RelationKey) : translate(key.trim(), locale);
}

const scopeCopy: Copy<'public' | 'researchers' | 'archive'> = {
  public: {
    ar: 'النشر العلني على الموقع',
    fr: 'Publication ouverte sur le site',
    en: 'Public on the website',
  },
  researchers: {
    ar: 'الباحثون فقط، دون نشر',
    fr: 'Chercheurs uniquement, sans publication',
    en: 'Researchers only, not published',
  },
  archive: {
    ar: 'الأرشيف فقط',
    fr: 'Archives uniquement',
    en: 'Archive only',
  },
};

export type ScopeKey = keyof typeof scopeCopy;

export function scopeLabel(locale: Locale, key: ScopeKey): string {
  return makeT(scopeCopy, locale)(key);
}

/* ------------------------------------------------ legacy Arabic-only exports
 * Kept temporarily so screens not yet converted keep compiling. New code uses
 * the *T functions above. */

export const nav = {
  home: navCopy.home.ar,
  register: navCopy.register.ar,
  map: navCopy.map.ar,
  candle: navCopy.candle.ar,
  more: navCopy.more.ar,
} as const;

export const app = {
  name: appCopy.name.ar,
  longName: appCopy.longName.ar,
  tagline: appCopy.tagline.ar,
  owner: appCopy.owner.ar,
  demoBanner: appCopy.demoBanner.ar,
} as const;

export const common = {
  back: commonCopy.back.ar,
  close: commonCopy.close.ar,
  all: commonCopy.all.ar,
  retry: commonCopy.retry.ar,
  loading: commonCopy.loading.ar,
  refreshing: commonCopy.refreshing.ar,
  empty: commonCopy.empty.ar,
  offline: commonCopy.offline.ar,
  offlineBody: commonCopy.offlineBody.ar,
  staleBanner: commonCopy.staleBanner.ar,
  search: commonCopy.search.ar,
  filter: commonCopy.filter.ar,
  clear: commonCopy.clear.ar,
  more: commonCopy.more.ar,
  show: commonCopy.show.ar,
  share: commonCopy.share.ar,
  copy: commonCopy.copy.ar,
  copied: commonCopy.copied.ar,
  open: commonCopy.open.ar,
  seeAll: commonCopy.seeAll.ar,
  optional: commonCopy.optional.ar,
  required: commonCopy.required.ar,
} as const;

export const relationLabels: Record<string, string> = Object.fromEntries(
  Object.entries(relationCopy).map(([key, value]) => [key, value.ar]),
);

export const scopeLabels: Record<string, string> = Object.fromEntries(
  Object.entries(scopeCopy).map(([key, value]) => [key, value.ar]),
);
