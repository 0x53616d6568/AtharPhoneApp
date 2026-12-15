import { describe, expect, it } from 'vitest';
import { inRange, parseDateInput } from '../lib/date-input';
import { localized } from '../lib/i18n';
import { parseLink, parsePath, plaqueCode } from '../lib/links';
import { readQuestion } from '../lib/question';
import { relationLabel } from '../lib/strings';
import { planWalk } from '../lib/walk';

const SITE = 'https://athar.example';

describe('links and QR codes', () => {
  it('opens the register’s own addresses', () => {
    expect(parseLink(`${SITE}/q/7KQ2M9XA`, SITE)).toEqual({ kind: 'plaque', code: '7KQ2M9XA' });
    expect(parseLink(`${SITE}/fr/monuments/kasserine-memorial?src=qr`, SITE)).toEqual({ kind: 'monument', slug: 'kasserine-memorial' });
    expect(parseLink(`${SITE}/m/ATH-0017`, SITE)).toEqual({ kind: 'martyr', id: 'ATH-0017' });
    expect(parseLink('athar://m/ath-0017', SITE)).toEqual({ kind: 'martyr', id: 'ATH-0017' });
  });

  it('refuses every other address', () => {
    for (const text of [
      'https://evil.example/m/ATH-0017',
      'https://athar.example.evil.example/q/7KQ2M9XA',
      'https://athar.example@evil.example/q/7KQ2M9XA',
      'https://user:pass@athar.example/q/7KQ2M9XA',
      'http://athar.example/q/7KQ2M9XA',
      'javascript:alert(1)',
      `${SITE}/admin`,
      `${SITE}/monuments/../admin`,
      'bonjour',
    ]) {
      expect(parseLink(text, SITE), text).toBeNull();
    }
  });

  it('checks typed plaque codes and bare paths', () => {
    expect(plaqueCode(' 7kq2m9xa ')).toEqual({ kind: 'plaque', code: '7KQ2M9XA' });
    expect(plaqueCode('a/b')).toBeNull();
    expect(parsePath('/ar')).toBeNull();
    expect(parsePath('/m/ATH-0017/extra')).toBeNull();
  });
});

describe('typed dates', () => {
  it('accepts the usual forms and Arabic digits', () => {
    for (const text of ['24/12/2010', '24-12-2010', '2010-12-24', '24.12.2010', '٢٤/١٢/٢٠١٠']) {
      expect(parseDateInput(text), text).toBe('2010-12-24');
    }
  });

  it('refuses days that do not exist', () => {
    for (const text of ['31/02/2011', '00/01/2011', '2011', 'hier', '24/13/2010']) {
      expect(parseDateInput(text), text).toBeNull();
    }
  });

  it('includes both ends of a period', () => {
    expect(inRange('2010-12-17', '2010-12-17', '2011-01-14')).toBe(true);
    expect(inRange('2011-01-14', '2010-12-17', '2011-01-14')).toBe(true);
    expect(inRange('2011-01-15', undefined, '2011-01-14')).toBe(false);
    expect(inRange(null, '2010-12-17')).toBe(false);
    expect(inRange(null)).toBe(true);
  });
});

describe('memory walk', () => {
  const at = (name: string, latitude: number, longitude = 10) => ({ name, coordinates: { latitude, longitude } });
  const names = (walk: ReturnType<typeof planWalk<ReturnType<typeof at>>>) => walk.legs.map((leg) => leg.stop.name);

  it('always goes to the nearest memorial not visited yet', () => {
    const walk = planWalk({ latitude: 36, longitude: 10 }, [at('c', 36.03), at('a', 36.01), at('b', 36.02)]);
    expect(names(walk)).toEqual(['a', 'b', 'c']);
    expect(walk.km).toBeCloseTo(3.34, 1);
    expect(walk.minutes).toBe(44);
  });

  it('stays local, stops at six, and reaches at least one memorial', () => {
    expect(names(planWalk({ latitude: 36, longitude: 10 }, [at('near', 36.01), at('far', 37)]))).toEqual(['near']);
    expect(names(planWalk({ latitude: 30, longitude: 10 }, [at('only', 37)]))).toEqual(['only']);
    expect(planWalk({ latitude: 36, longitude: 10 }, Array.from({ length: 9 }, (_, i) => at(String(i), 36 + i / 100))).legs).toHaveLength(6);
    expect(planWalk({ latitude: 36, longitude: 10 }, []).legs).toEqual([]);
  });
});

describe('texts of the register', () => {
  it('falls back to Arabic when a translation is missing', () => {
    expect(localized({ ar: 'ساحة', fr: null, en: '' }, 'fr')).toBe('ساحة');
    expect(localized({ ar: 'ساحة', fr: 'Place', en: null }, 'en')).toBe('Place');
  });

  it('translates the relation the API gives in Arabic', () => {
    expect(relationLabel('fr', 'الأم')).toBe('La mère');
    expect(relationLabel('en', 'mother')).toBe('Mother');
    expect(relationLabel('fr', 'عمّ')).toBe('عمّ');
  });
});

describe('short questions', () => {
  const regions = [
    { code: 'kasserine', name: { ar: 'القصرين', fr: 'Kasserine', en: 'Kasserine' } },
    { code: 'sidi-bouzid', name: { ar: 'سيدي بوزيد', fr: 'Sidi Bouzid', en: 'Sidi Bouzid' } },
  ];
  it('turns a governorate and a month into filters', () => {
    expect(readQuestion('سيدي بوزيد', regions)).toEqual({ region: 'sidi-bouzid' });
    expect(readQuestion('شهداء القصرين في جانفي', regions)).toEqual({ region: 'kasserine', from: '2011-01-01', to: '2011-01-31' });
    expect(readQuestion('Martyrs de Kasserine en décembre 2010 ?', regions)).toEqual({ region: 'kasserine', from: '2010-12-01', to: '2010-12-31' });
    expect(readQuestion('جانفي 2011', regions)).toEqual({ from: '2011-01-01', to: '2011-01-31' });
  });
  it('searches the words it does not recognise', () => {
    expect(readQuestion('عماد', regions)).toEqual({ q: 'عماد' });
    expect(readQuestion('عماد بالقصرين', [])).toEqual({ q: 'عماد بالقصرين' });
  });
});
