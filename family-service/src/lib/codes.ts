import { randomInt } from 'node:crypto';
import { z } from 'zod';

// No 0/O, 1/I/L or U: these codes are read aloud, printed and typed by hand.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

export const newCode = (length: number) =>
  Array.from({ length }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export const groupCode = (code: string) => code.match(/.{1,4}/g)?.join('-') ?? code;

/** Accepts lower case, spaces and dashes. */
export const typedCode = (length: number) => z.string().max(64).transform(code => code.replace(/[\s-]/g, '').toUpperCase())
  .pipe(z.string().regex(new RegExp(`^[${ALPHABET}]{${length}}$`)));
