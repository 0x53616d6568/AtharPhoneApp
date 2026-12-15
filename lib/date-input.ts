/**
 * Dates typed by a visitor: 24/12/2010, 24-12-2010 or 2010-12-24, with Latin
 * or Arabic digits. Returns the API's form (2010-12-24), or null when the text
 * is not a real day.
 */

export function parseDateInput(text: string): string | null {
  const value = text
    .trim()
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[.\s/]+/g, '-');
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  const typed = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(value);
  const [year, month, day] = iso
    ? [iso[1], iso[2], iso[3]]
    : typed
      ? [typed[3], typed[2], typed[1]]
      : [];
  if (!year) return null;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  const real = date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day);
  return real ? date.toISOString().slice(0, 10) : null;
}

/** True when a day is inside a range; an open side accepts every day. */
export function inRange(day: string | null | undefined, from?: string, to?: string): boolean {
  if (!from && !to) return true;
  if (!day) return false;
  const value = day.slice(0, 10);
  return (!from || value >= from) && (!to || value <= to);
}
