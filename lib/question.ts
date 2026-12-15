/**
 * Reads a short question such as « شهداء القصرين في جانفي »: the governorate and
 * the month it names become filters, and the words left over are searched.
 */

import type { Region } from '../types/api';

export type QuestionFilters = { region?: string; from?: string; to?: string; q?: string };

const MONTHS = [
  { words: ['ديسمبر', 'decembre', 'december'], from: '2010-12-01', to: '2010-12-31' },
  { words: ['جانفي', 'يناير', 'janvier', 'january'], from: '2011-01-01', to: '2011-01-31' },
];
/** Words that name nothing in the register. */
const FILLER = new Set(
  'شهداء الشهداء شهيد في من سنه عام شهر martyrs martyr de du des la le les en a au in of the from 2010 2011'.split(' '),
);

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ًͯ-ٰٕ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[؟?!،,.«»"']/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .join(' ');

export function readQuestion(question: string, regions: Pick<Region, 'code' | 'name'>[]): QuestionFilters {
  let rest = ` ${fold(question)} `;
  const take = (words: string) => {
    const found = [words, `ب${words}`].find((form) => rest.includes(` ${form} `));
    if (found) rest = rest.replace(` ${found} `, ' ');
    return Boolean(found);
  };
  const named = regions
    .flatMap(({ code, name }) => [name.ar, name.fr, name.en].map((word) => ({ code, word: fold(word ?? '') })))
    .filter(({ word }) => word)
    // « سيدي بوزيد » before any shorter name it might contain.
    .sort((a, b) => b.word.length - a.word.length);

  const region = named.find(({ word }) => take(word))?.code;
  const month = MONTHS.find(({ words }) => words.some(take));
  const left = rest.split(' ').filter((word) => word && !FILLER.has(word));
  const understood = region || month;
  return {
    region,
    from: month?.from,
    to: month?.to,
    q: left.length ? left.join(' ') : understood ? undefined : question.trim(),
  };
}
