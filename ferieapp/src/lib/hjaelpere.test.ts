import { describe, expect, it } from 'vitest';
import { dageMellem, erGyldigDato, iDag } from './datoUtils';
import { formatDage, formatDato, laesTal } from './format';
import { laesInput, STANDARD_INPUT } from './lager';

describe('datoer', () => {
  it('afviser datoer, der ikke findes', () => {
    expect(erGyldigDato('2026-02-29')).toBe(false);
    expect(erGyldigDato('2028-02-29')).toBe(true);
    expect(erGyldigDato('0026-01-01')).toBe(false);
    expect(erGyldigDato('')).toBe(false);
  });

  it('tæller dage hen over sommertid', () => {
    expect(dageMellem('2026-03-28', '2026-03-30')).toBe(2);
  });

  it('bruger den lokale dato', () => {
    expect(iDag(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});

describe('dansk format', () => {
  it('bruger komma og rigtig bøjning', () => {
    expect(formatDage(2.08)).toBe('2,08 dage');
    expect(formatDage(1)).toBe('1 dag');
    expect(formatDato('2026-12-31')).toBe('31. december 2026');
  });

  it('læser komma og punktum og afviser andet', () => {
    expect(laesTal('7,5')).toBe(7.5);
    expect(laesTal('7.5')).toBe(7.5);
    expect(laesTal('')).toBe(0);
    expect(laesTal('-1')).toBeNull();
    expect(laesTal('fem')).toBeNull();
  });
});

describe('gemt input', () => {
  it('falder tilbage til standarden ved ødelagt data', () => {
    expect(laesInput(null)).toEqual(STANDARD_INPUT);
    expect(laesInput('{ikke json')).toEqual(STANDARD_INPUT);
    expect(laesInput('[1]')).toEqual(STANDARD_INPUT);
  });

  it('beholder gyldige felter og retter resten', () => {
    const gemt = JSON.stringify({
      sektor: 'offentlig',
      ansaettelsesdato: '2026-13-01',
      afholdteFeriedage: { '2025': 12.5, '2026': 'to' },
      feriefridagePrAar: -2,
    });
    expect(laesInput(gemt)).toEqual({
      ...STANDARD_INPUT,
      sektor: 'offentlig',
      afholdteFeriedage: { '2025': 12.5, '2026': 0 },
    });
  });
});
