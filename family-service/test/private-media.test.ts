import { afterEach, expect, it, vi } from 'vitest';
import sharp from 'sharp';
import { scanUpload } from '../src/lib/clamav.js';
import { prepareMedia } from '../src/lib/private-media.js';
import { openBytes, sealBytes } from '../src/lib/private-fields.js';

vi.mock('../src/lib/clamav.js', () => ({ scanUpload: vi.fn() }));
afterEach(() => vi.clearAllMocks());

async function photo() {
  return sharp({ create: { width: 40, height: 24, channels: 3, background: '#997744' } }).png().toBuffer();
}

it('rejects a non-photo before calling the scanner', async () => {
  await expect(prepareMedia(Buffer.from('fictional text'), 'photo')).rejects.toMatchObject({ status: 400 });
  expect(scanUpload).not.toHaveBeenCalled();
});

it('refuses to save a photo when ClamAV is unavailable', async () => {
  vi.mocked(scanUpload).mockResolvedValue('scanner_unavailable');
  await expect(prepareMedia(await photo(), 'photo')).rejects.toMatchObject({ status: 503 });
});

it('rewrites a clean photo and binds encrypted bytes to their attachment', async () => {
  vi.mocked(scanUpload).mockResolvedValue('clean');
  const prepared = await prepareMedia(await photo(), 'photo');
  expect(prepared.mime).toBe('image/webp');
  expect((await sharp(prepared.bytes).metadata()).format).toBe('webp');
  const key = 'a1'.repeat(32);
  const encrypted = sealBytes(prepared.bytes, key, 'media:fixture');
  expect(openBytes(encrypted, key, 'media:fixture')).toEqual(prepared.bytes);
  expect(() => openBytes(encrypted, key, 'media:other')).toThrow();
});
