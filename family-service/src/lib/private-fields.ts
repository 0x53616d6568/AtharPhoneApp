import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';

function key(secret: string) {
  return createHmac('sha256', Buffer.from(secret, 'hex')).update('family private fields/v1').digest();
}

export function sealField(value: string, secret: string, context: string): string {
  return sealBytes(Buffer.from(value, 'utf8'), secret, context);
}

export function sealBytes(value: Buffer, secret: string, context: string): string {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(secret), nonce);
  cipher.setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(value), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), data]).toString('base64url');
}

export function openField(value: string, secret: string, context: string): string {
  return openBytes(value, secret, context).toString('utf8');
}

export function openBytes(value: string, secret: string, context: string): Buffer {
  const packed = Buffer.from(value, 'base64url');
  const decipher = createDecipheriv('aes-256-gcm', key(secret), packed.subarray(0, 12));
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(packed.subarray(12, 28));
  return Buffer.concat([decipher.update(packed.subarray(28)), decipher.final()]);
}

export function phoneNumber(input: string) {
  const digits = input.trim().replace(/[٠-٩۰-۹]/g, ch => String(ch.charCodeAt(0) & 15))
    .replace(/[\s()-]/g, '').replace(/^00/, '+');
  return /^\d{8}$/.test(digits) ? '+216' + digits : digits;
}
