/**
 * API models — mirror the serialisers of the Athar backend.
 * Source of truth: https://athar-demo-chi.vercel.app/api/v1/openapi.json
 * and the web serialisers in the main repository (src/lib/api.ts).
 */

/** Arabic is always present; French/English may be empty strings. */
export type Bilingual = { ar: string; fr: string };
export type Trilingual = { ar: string; fr: string; en: string };
export type PartialTrilingual = { ar: string; fr?: string | null; en?: string | null };

export type Coordinates = { latitude: number; longitude: number };

export type RegionName = Trilingual;

export type RegionRef = {
  code: string;
  name: RegionName;
  latitude?: number;
  longitude?: number;
};

export type Region = RegionRef & {
  latitude: number;
  longitude: number;
};

export type MartyrSummary = {
  id: string;
  name: Bilingual;
  birth_date: string | null;
  death_date: string | null;
  death_place: Bilingual;
  region: RegionRef | null;
  permalink: string;
  url: string;
};

export type GalleryItem = {
  kind: 'portrait' | 'photo' | 'document';
  url: string | null;
  /** French and English may be missing: `localized()` then shows the Arabic. */
  caption: PartialTrilingual;
};

export type Testimony = {
  kind: string;
  title: string | null;
  relation: string | null;
  text: string | null;
  media_url: string | null;
  media_type: string | null;
};

export type MartyrMemorialRef = {
  slug: string;
  name: Trilingual;
  url: string;
};

export type MartyrDetail = MartyrSummary & {
  first_name: { ar: string | null; fr: string | null };
  last_name: { ar: string | null; fr: string | null };
  /** Absent from servers and cached records older than these fields. */
  father_name?: Bilingual;
  official_number?: number | null;
  birth_place: { ar: string | null; fr: string | null };
  coordinates: Coordinates | null;
  biography: Trilingual;
  gallery: GalleryItem[];
  testimonies: Testimony[];
  memorials: MartyrMemorialRef[];
  candles: number;
  is_demo: boolean;
  record_hash: string;
  updated_at: string;
};

export type SearchParams = {
  q?: string;
  region?: string;
  from?: string;
  to?: string;
  place?: string;
  sort?: 'relevance' | 'name' | 'date' | 'date_desc';
  page?: number;
  page_size?: number;
};

export type Paginated<T> = {
  data: T[];
  meta: { total: number; page: number; page_size: number; pages: number };
  links: { self: string; next: string | null; prev: string | null };
};

export type MonumentBase = {
  slug: string;
  name: Trilingual;
  address: PartialTrilingual;
  coordinates: Coordinates;
  region: RegionRef | null;
  photo_url: string | null;
  page: string;
};

/** List item — `/monuments` adds the count and the API URL. */
export type MonumentSummary = MonumentBase & {
  martyr_count: number;
  /** Address printed as a QR code beside the memorial. Absent from older servers. */
  qr_url?: string;
  url: string;
};

export type MonumentMartyrRef = {
  id: string;
  name: Bilingual;
  death_date: string | null;
  permalink: string;
  url: string;
};

/**
 * `/monuments/{slug}` returns the story, the QR code and the linked names,
 * but not `martyr_count` — derive it from `martyrs.length`.
 */
export type MonumentDetail = MonumentBase & {
  story: Trilingual;
  qr_url: string;
  martyrs: MonumentMartyrRef[];
  is_demo: boolean;
};

export type TimelineEvent = {
  date: string;
  title: Trilingual;
  body: Trilingual;
  region: string | null;
  is_demo: boolean;
};

export type Stats = {
  totals: {
    martyrs: number;
    memorials: number;
    testimonies: number;
    candles: number;
  };
  by_region: { code: string; name: Trilingual; count: number }[];
  by_day: { date: string; count: number }[];
  by_age: { band: string; count: number | null }[];
};

/** One martyr of the public GeoJSON export: real death coordinates, no personal names. */
export type MartyrGeoFeature = {
  type: 'Feature';
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: {
    id: string;
    birth_year: number | null;
    age: number | null;
    death_date: string | null;
    death_place_ar: string | null;
    death_place_fr: string | null;
    region_code: string | null;
    region_ar: string | null;
    region_fr: string | null;
    is_demo: boolean;
    permalink: string;
  };
};

export type MartyrGeoCollection = {
  type: 'FeatureCollection';
  features: MartyrGeoFeature[];
};
