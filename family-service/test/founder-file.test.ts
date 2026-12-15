import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { martyrKey, parseFounderFile } from '../src/lib/founder-file.js';

const csv = (text: string) => parseFounderFile('people.csv', Buffer.from(text));
const expected = { line: 2, fullName: 'سلمى بن عمر', phone: '20123456', email: 'salma@gmail.com', martyrName: 'أحمد بن عمر', martyrId: '' };

/** The smallest workbook Excel would accept, with the phone stored as a number. */
function workbook() {
  const text = (ref: string, value: string) => `<c r="${ref}" t="inlineStr"><is><t>${value}</t></is></c>`;
  const ns = 'http://schemas.openxmlformats.org/';
  return Buffer.from(zipSync({
    '[Content_Types].xml': strToU8(`<Types xmlns="${ns}package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>`),
    '_rels/.rels': strToU8(`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="r1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    'xl/workbook.xml': strToU8(`<workbook xmlns="${ns}spreadsheetml/2006/main" xmlns:r="${ns}officeDocument/2006/relationships"><sheets><sheet name="A" sheetId="1" r:id="r1"/></sheets></workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="r1" Type="${ns}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),
    'xl/worksheets/sheet1.xml': strToU8(`<worksheet xmlns="${ns}spreadsheetml/2006/main"><sheetData>
      <row r="1">${text('A1', 'الاسم الكامل')}${text('B1', 'رقم الهاتف')}${text('C1', 'Gmail')}${text('D1', 'اسم الشهيد')}</row>
      <row r="2">${text('A2', expected.fullName)}<c r="B2"><v>20123456</v></c>${text('C2', expected.email)}${text('D2', expected.martyrName)}</row>
      </sheetData></worksheet>`),
  }));
}

describe('founders file', () => {
  it('reads the French-locale CSV that Excel writes', async () => {
    expect(await csv('﻿Nom complet;Téléphone;Email;Nom du martyr\r\nسلمى بن عمر;20123456;salma@gmail.com;أحمد بن عمر\r\n;;;\r\n'))
      .toEqual([expected]);
  });

  it('keeps quoted separators and real line numbers', async () => {
    const rows = await csv('full_name,phone,email,martyr_name\n"Ben Omar,\nSalma",1,,\n\nAli,2,,X\n');
    expect(rows.map(row => [row.line, row.fullName])).toEqual([[2, 'Ben Omar,\nSalma'], [5, 'Ali']]);
  });

  it('reads Arabic saved in the old Windows encoding', async () => {
    // "علي" in windows-1256
    const bytes = Buffer.concat([Buffer.from('name,phone,email,martyr\n'), Buffer.from([0xda, 0xe1, 0xed]), Buffer.from(',20123456,,\n')]);
    expect((await parseFounderFile('a.csv', bytes))[0]?.fullName).toBe('علي');
  });

  it('reads an Excel workbook', async () => {
    expect(await parseFounderFile('people.xlsx', workbook())).toEqual([expected]);
  });

  it('names missing columns and refuses other formats', async () => {
    await expect(csv('name,phone\nA,1\n')).rejects.toThrow('email, martyr_name');
    await expect(parseFounderFile('old.xls', Buffer.alloc(1))).rejects.toThrow('.xlsx');
    await expect(parseFounderFile('bad.xlsx', Buffer.from('nope'))).rejects.toThrow('cannot be read');
  });

  it('compares martyr names without spelling noise', () => {
    expect(martyrKey('أحْمد  بن صالحة')).toBe(martyrKey('احمد بن صالحه'));
    expect(martyrKey('Éya Ben-Ali')).toBe(martyrKey('eya ben ali'));
  });
});
