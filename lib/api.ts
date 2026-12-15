/**
 * API client — read-only access to the Athar open API.
 * Base URL: https://athar-demo-chi.vercel.app/api/v1
 *
 * Errors are normalised into `ApiError` so screens can distinguish
 * "no network" (offline) from "server said no" and from "timed out".
 */

import type {
  MartyrDetail,
  MartyrGeoCollection,
  MonumentDetail,
  MonumentSummary,
  Paginated,
  Region,
  SearchParams,
  Stats,
  MartyrSummary,
  TimelineEvent,
} from '../types/api';

export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE ?? 'https://athar-demo-chi.vercel.app/api/v1';

export const SITE_BASE = API_BASE.replace(/\/api\/v1\/?$/, '');

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'parse';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly code: string | null;

  constructor(message: string, kind: ApiErrorKind, status: number | null = null, code: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = code;
  }

  /** True when the device appears to have no usable connection. */
  get isOffline(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }
}

const DEFAULT_TIMEOUT_MS = 15000;

const HTTP_MESSAGES: Record<number, string> = {
  404: 'هذه الصفحة غير موجودة أو لم تعد منشورة.',
  429: 'طلبات كثيرة في وقت قصير. انتظر قليلاً ثم أعد المحاولة.',
};

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

async function request<T>(path: string, timeoutMs: number = DEFAULT_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) {
      throw new ApiError('انتهت مهلة الاتصال بالخادم.', 'timeout');
    }
    throw new ApiError('تعذّر الاتصال بالشبكة. تحقّق من اتصالك.', 'network');
  } finally {
    clearTimeout(timer);
  }

  const raw = await response.text();
  let payload: unknown = null;
  if (raw.length > 0) {
    try {
      payload = JSON.parse(raw);
    } catch {
      throw new ApiError('استجابة غير صالحة من الخادم.', 'parse', response.status);
    }
  }

  if (!response.ok) {
    // The server explains errors to developers in English; people read ours.
    const body = payload as { error?: { code?: string } } | null;
    throw new ApiError(
      HTTP_MESSAGES[response.status] ?? 'حدث خطأ في الخادم. أعد المحاولة بعد قليل.',
      'http',
      response.status,
      body?.error?.code ?? null,
    );
  }

  if (payload === null) {
    throw new ApiError('استجابة فارغة من الخادم.', 'parse', response.status);
  }

  return payload as T;
}

/* ------------------------------------------------------------------ calls */

export const api = {
  async searchMartyrs(params: SearchParams = {}): Promise<Paginated<MartyrSummary>> {
    const found = await request<Paginated<MartyrSummary>>(
      `/martyrs${buildQuery({
        q: params.q,
        region: params.region,
        from: params.from,
        to: params.to,
        place: params.place,
        sort: params.sort,
        page: params.page,
        page_size: params.page_size,
      })}`,
    );
    // `q` reads names only. When no name matches, the words may be a place.
    if (found.meta.total > 0 || !params.q || params.place) return found;
    return api.searchMartyrs({ ...params, q: undefined, place: params.q });
  },

  getMartyr(publicId: string): Promise<{ data: MartyrDetail }> {
    return request<{ data: MartyrDetail }>(`/martyrs/${encodeURIComponent(publicId)}`);
  },

  listMonuments(region?: string): Promise<{ data: MonumentSummary[] }> {
    return request<{ data: MonumentSummary[] }>(`/monuments${buildQuery({ region })}`);
  },

  getMonument(slug: string): Promise<{ data: MonumentDetail }> {
    return request<{ data: MonumentDetail }>(`/monuments/${encodeURIComponent(slug)}`);
  },

  listRegions(): Promise<{ data: Region[] }> {
    return request<{ data: Region[] }>('/regions');
  },

  listEvents(): Promise<{ data: TimelineEvent[] }> {
    return request<{ data: TimelineEvent[] }>('/events');
  },

  getStats(): Promise<{ data: Stats }> {
    return request<{ data: Stats }>('/stats');
  },

  /**
   * Public GeoJSON export: every published martyr as a Point with its real
   * death coordinates. One request instead of one per record.
   */
  exportMartyrsGeoJson(): Promise<MartyrGeoCollection> {
    return request<MartyrGeoCollection>('/export/martyrs.geojson');
  },
};

/* ---------------------------------------------------------------- public */

export const openData = {
  martyrsCsv: `${API_BASE}/export/martyrs.csv`,
  martyrsJson: `${API_BASE}/export/martyrs.json`,
  martyrsGeoJson: `${API_BASE}/export/martyrs.geojson`,
  monumentsCsv: `${API_BASE}/export/monuments.csv`,
  openApi: `${API_BASE}/openapi.json`,
  sitePermalink: (id: string) => `${SITE_BASE}/m/${encodeURIComponent(id)}`,
};
