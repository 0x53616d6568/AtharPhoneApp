/**
 * Links that open a page of the app: the register's permanent addresses, the
 * memorial plaques' QR codes and the app's own `athar://` scheme.
 *
 * Only the register's own host is accepted. A QR code stuck over a plaque can
 * point anywhere, so any other address is refused instead of opened.
 */

export type AtharLink =
  | { kind: 'martyr'; id: string }
  | { kind: 'monument'; slug: string }
  | { kind: 'plaque'; code: string };

const LOCALE_SEGMENT = /^(ar|fr|en)$/;

/** Reads the path of a register page, with or without its language segment. */
export function parsePath(path: string): AtharLink | null {
  const parts = path
    .split(/[?#]/)[0]
    .split('/')
    .filter(Boolean);
  if (parts[0] && LOCALE_SEGMENT.test(parts[0])) parts.shift();
  const [section, value, extra] = parts;
  if (!value || extra) return null;
  if (section === 'm' && /^[A-Za-z0-9-]{1,32}$/.test(value)) return { kind: 'martyr', id: value.toUpperCase() };
  if (section === 'monuments' && /^[a-z0-9-]{1,120}$/.test(value)) return { kind: 'monument', slug: value };
  if (section === 'q') return plaqueCode(value);
  return null;
}

/** The code printed under a plaque's QR, as a visitor would type it. */
export function plaqueCode(text: string): AtharLink | null {
  const code = text.trim().toUpperCase();
  return /^[A-Z0-9]{4,16}$/.test(code) ? { kind: 'plaque', code } : null;
}

/** Full address: scanned from a QR code or received from another application. */
export function parseLink(text: string, siteBase: string): AtharLink | null {
  const value = text.trim();
  if (value.startsWith('athar://')) return parsePath(value.slice('athar://'.length));
  try {
    const url = new URL(value);
    const site = new URL(siteBase);
    if (url.protocol !== site.protocol || url.host !== site.host || url.username || url.password) return null;
    return parsePath(url.pathname);
  } catch {
    return null;
  }
}
