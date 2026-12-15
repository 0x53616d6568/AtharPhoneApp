import { File } from 'expo-file-system';
import { fetch as expoFetch } from 'expo/fetch';
import { SITE_BASE } from './api';

/** A refused submission: `message` is the HTTP status, `code` the server's reason. */
export class WriteError extends Error {
  constructor(readonly status: number, readonly code: string | null) {
    super(String(status));
    this.name = 'WriteError';
  }
}

const TIMEOUT_MS = 20_000;
const UPLOAD_TIMEOUT_MS = 5 * 60_000;

export async function publicWrite<T>(path: string, body: FormData | object, file?: File): Promise<T> {
  const url = new URL(SITE_BASE);
  if (url.protocol !== 'https:') throw Error('https_required');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), file ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS);
  const multipart = body instanceof FormData;
  // The original name can identify someone: the server never needs it.
  if (multipart && file) body.append('file', file, 'upload');
  // Only Expo's fetch accepts a file of the phone inside a form.
  const send = file ? (expoFetch as unknown as typeof fetch) : fetch;
  try {
    const response = await send(url.origin + path, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', Origin: url.origin, ...(!multipart ? { 'Content-Type': 'application/json' } : {}) },
      body: multipart ? body : JSON.stringify(body),
      signal: controller.signal,
      redirect: 'error',
    });
    if (!response.ok) {
      const reason = await response.json().catch(() => null);
      throw new WriteError(response.status, typeof reason?.error === 'string' ? reason.error : null);
    }
    return await response.json();
  } finally { clearTimeout(timer); }
}
