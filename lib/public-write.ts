import { SITE_BASE } from './api';

export async function publicWrite<T>(path: string, body: FormData | object): Promise<T> {
  const url = new URL(SITE_BASE);
  if (url.protocol !== 'https:') throw Error('https_required');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const multipart = body instanceof FormData;
    const response = await fetch(url.origin + path, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', Origin: url.origin, ...(!multipart ? { 'Content-Type': 'application/json' } : {}) },
      body: multipart ? body : JSON.stringify(body),
      signal: controller.signal,
      redirect: 'error',
    });
    if (!response.ok) throw Error(String(response.status));
    return await response.json();
  } finally { clearTimeout(timer); }
}
