/** Reads the CSV or XLSX file that lists the people allowed to create a family. */
import readSheet from 'read-excel-file/node';

export type FounderRow = { line: number; fullName: string; phone: string; email: string; martyrName: string; martyrId: string };
export class FounderFileError extends Error {}

const columns = {
  fullName: ['full_name', 'name', 'nom_complet', 'nom_et_prenom', 'الاسم_الكامل', 'الاسم_واللقب', 'الاسم'],
  phone: ['phone', 'phone_number', 'telephone', 'tel', 'numero_de_telephone', 'الهاتف', 'رقم_الهاتف'],
  email: ['email', 'gmail', 'e_mail', 'mail', 'adresse_email', 'البريد', 'البريد_الالكتروني'],
  martyrName: ['martyr_name', 'shahid_name', 'shahid', 'martyr', 'nom_du_martyr', 'اسم_الشهيد', 'الشهيد'],
  martyrId: ['martyr_id', 'public_id', 'id_martyr', 'معرف_الشهيد'],
} satisfies Record<Exclude<keyof FounderRow, 'line'>, string[]>;
const required = ['fullName', 'phone', 'email', 'martyrName'] as const;

const headerKey = (value: string) => value.normalize('NFKD').replace(/\p{M}/gu, '').replace(/[أإآ]/g, 'ا').trim().toLowerCase().replace(/[\s'’-]+/g, '_');

/** Arabic and Latin names compared without vowels, accents or letter variants. */
export const martyrKey = (value: string) => value.normalize('NFKD').replace(/[\p{M}ـ]/gu, '').replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

type Line = { line: number; cells: string[] };

/** Quoted fields, line breaks inside quotes, and "," ";" or tab as separator. */
export function readCsv(text: string): Line[] {
  const input = text.replace(/^﻿/, '');
  const header = input.split(/\r?\n/, 1)[0] ?? '';
  const separator = [';', '\t', ','].sort((a, b) => header.split(b).length - header.split(a).length)[0];
  const out: Line[] = [];
  let cells: string[] = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let start = 1;
  const endRow = () => { out.push({ line: start, cells: [...cells, cell] }); cells = []; cell = ''; };
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === '\n') line++;
    if (quoted) {
      if (char !== '"') cell += char;
      else if (input[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === separator) { cells.push(cell); cell = ''; }
    else if (char === '\n') { endRow(); start = line; }
    else if (char !== '\r') cell += char;
  }
  if (quoted) throw new FounderFileError('A quoted cell is never closed.');
  if (cell || cells.length) endRow();
  return out;
}

function decode(content: Buffer): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(content);
  } catch {
    // Excel on Arabic Windows still saves plain CSV in this encoding.
    return new TextDecoder('windows-1256').decode(content);
  }
}

export async function parseFounderFile(fileName: string, content: Buffer): Promise<FounderRow[]> {
  let lines: Line[];
  if (/\.xlsx$/i.test(fileName)) {
    const [sheet] = await readSheet(content).catch(() => { throw new FounderFileError('This Excel file cannot be read.'); });
    lines = (sheet?.data ?? []).map((cells, index) => ({ line: index + 1, cells: cells.map(cell => cell == null ? '' : String(cell)) }));
  } else if (/\.csv$/i.test(fileName)) {
    lines = readCsv(decode(content));
  } else {
    throw new FounderFileError('Use a .xlsx or .csv file. In Excel, open an old .xls file and save it as .xlsx.');
  }
  const [header, ...body] = lines;
  const keys = (header?.cells ?? []).map(headerKey);
  const position = Object.fromEntries(Object.entries(columns).map(([field, names]) =>
    [field, keys.findIndex(key => names.includes(key))])) as Record<keyof typeof columns, number>;
  const missing = required.filter(field => position[field] < 0);
  if (missing.length) throw new FounderFileError('Missing columns: ' + missing.map(field => columns[field][0]).join(', '));
  const rows = body.filter(row => row.cells.some(cell => cell.trim())).map(({ line, cells }) => {
    const value = (field: keyof typeof columns) => (cells[position[field]] ?? '').trim();
    return { line, fullName: value('fullName'), phone: value('phone'), email: value('email'),
      martyrName: value('martyrName'), martyrId: value('martyrId') };
  });
  if (!rows.length) throw new FounderFileError('The file has no data rows.');
  return rows;
}
