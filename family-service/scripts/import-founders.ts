/**
 * Checks a founders file, lists every problem, then creates the accounts.
 *
 *   npm run import:founders -- people.xlsx --actor 1              check only
 *   npm run import:founders -- people.xlsx --actor 1 --apply      create, if the file is clean
 *   npm run import:founders -- people.xlsx --actor 1 --apply --continue
 *                                                create what can be, skip the rest
 *
 * Needs FAMILY_STAFF_KEY, FAMILY_API_URL and ATHAR_API_URL. --actor is the
 * staff user id recorded in the audit log.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { martyrKey, parseFounderFile, type FounderRow } from '../src/lib/founder-file.js';
import { MAX_ROWS, type ImportIssue } from '../src/modules/founders.js';

const labels: Record<ImportIssue, string> = {
  name_missing: 'full name missing or too long',
  contact_missing: 'no usable phone or email',
  duplicate_in_file: 'phone or email already used higher in the file',
  account_exists: 'phone or email already has an account',
  phone_missing: 'phone missing',
  phone_invalid: 'phone not valid',
  email_missing: 'email missing',
  email_invalid: 'email not valid',
  memorial_missing: 'martyr not linked, so no family can be created yet',
  memorial_shared: 'another account is linked to the same martyr',
};

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  actor: { type: 'string' }, apply: { type: 'boolean', default: false }, continue: { type: 'boolean', default: false },
} });
const file = positionals[0];
const { FAMILY_STAFF_KEY: staffKey, FAMILY_API_URL: familyApi, ATHAR_API_URL: archiveApi } = process.env;

type Martyr = { id: string; name: { ar: string | null; fr: string | null } };

/** Links only when exactly one record has this name. A guess here would give a family to the wrong person. */
async function findMartyr(row: FounderRow): Promise<{ id: string | null; note?: string }> {
  if (!row.martyrId && !row.martyrName) return { id: null };
  const response = await fetch(archiveApi + (row.martyrId
    ? '/martyrs/' + encodeURIComponent(row.martyrId)
    : '/martyrs?page_size=50&q=' + encodeURIComponent(row.martyrName)), { signal: AbortSignal.timeout(15_000) });
  if (row.martyrId && response.status === 404) return { id: null, note: `martyr id "${row.martyrId}" not found` };
  if (!response.ok) throw new Error('The martyr register answered ' + response.status + '.');
  const { data } = await response.json() as { data: Martyr | Martyr[] };
  if (!Array.isArray(data)) return { id: data.id };
  const key = martyrKey(row.martyrName);
  const matches = data.filter(item => [item.name.ar, item.name.fr].some(name => name && martyrKey(name) === key));
  if (matches.length === 1 && matches[0]) return { id: matches[0].id };
  const options = (matches.length ? matches : data.slice(0, 3)).map(item => `${item.id} ${item.name.ar ?? item.name.fr}`);
  return { id: null, note: `martyr "${row.martyrName}": ${matches.length ? 'several matches' : 'no exact match'}`
    + (options.length ? `. Put the right id in a martyr_id column: ${options.join(' | ')}` : '') };
}

async function main() {
  if (!file || !values.actor) throw new Error('Usage: npm run import:founders -- <file.xlsx|file.csv> --actor <staff id> [--apply] [--continue]');
  if (!staffKey || !familyApi || !archiveApi) throw new Error('Set FAMILY_STAFF_KEY, FAMILY_API_URL and ATHAR_API_URL.');
  const content = await readFile(file);
  const parsed = await parseFounderFile(basename(file), content);
  if (parsed.length > MAX_ROWS) throw new Error(`At most ${MAX_ROWS} rows per file.`);

  const notes = new Map<number, string>();
  const rows: { line: number; fullName: string; phone: string; email: string; memorialPublicId: string | null }[] = [];
  for (const row of parsed) {
    const { id, note } = await findMartyr(row);
    if (note) notes.set(row.line, note);
    rows.push({ line: row.line, fullName: row.fullName.slice(0, 200), phone: row.phone.slice(0, 64), email: row.email.slice(0, 254), memorialPublicId: id });
  }
  const send = async (dryRun: boolean) => {
    const response = await fetch(familyApi + '/api/family/v1/internal/founders/import', {
      method: 'POST', headers: { Authorization: 'Bearer ' + staffKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ actor: values.actor, fileHash: createHash('sha256').update(content).digest('hex'),
        dryRun, acceptIssues: values.continue, rows }),
    });
    const body = await response.json() as { data?: { create: number; skip: number; rows: { line: number; create: boolean; issues: ImportIssue[] }[] };
      error?: { message: string } };
    if (!body.data) throw new Error(body.error?.message ?? 'The family service answered ' + response.status + '.');
    return body.data;
  };

  const check = await send(true);
  const problems = check.rows.filter(row => row.issues.length);
  for (const row of problems) {
    console.log(`Line ${row.line} ${row.create ? 'WARNING' : 'SKIPPED'}: ${row.issues.map(issue => labels[issue]).join('; ')}`);
    const note = notes.get(row.line);
    if (note) console.log('  ' + note);
  }
  console.log(`\n${parsed.length} rows: ${check.create} can be created, ${check.skip} will be skipped, ${problems.length} with problems.`);
  if (!values.apply) return console.log('Check only. Nothing was written. Add --apply to create the accounts.');
  if (problems.length && !values.continue) {
    console.log('Nothing was written. Correct the file, or add --continue to go ahead anyway.');
    process.exitCode = 1;
    return;
  }
  const result = await send(false);
  console.log(`${result.create} accounts created. Their activation codes are queued for sending.`);
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
