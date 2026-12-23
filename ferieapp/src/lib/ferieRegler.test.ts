import { describe, expect, it } from 'vitest';
import {
  aktiveFerieaar,
  beregnFeriefridage,
  beregnFerieaar,
  beregnFerieStatus,
  beregnHovedferie,
  beregnOptjentFerie,
  type BrugerInput,
  lavFerieaar,
} from './ferieRegler';
import { STANDARD_INPUT } from './lager';

const input = (dele: Partial<BrugerInput> = {}): BrugerInput => ({ ...STANDARD_INPUT, ...dele });
const FA25 = lavFerieaar(2025);
const ids = (i: BrugerInput, dato: string) => beregnFerieStatus(i, dato).advarsler.map((a) => a.id);

describe('ferieår', () => {
  it('skifter fra 31. august til 1. september', () => {
    expect(beregnFerieaar('2026-08-31').navn).toBe('2025/26');
    expect(beregnFerieaar('2026-09-01').navn).toBe('2026/27');
  });

  it('kan holdes i 16 måneder', () => {
    expect(FA25).toMatchObject({
      start: '2025-09-01',
      slut: '2026-08-31',
      sidsteAfholdelsesdag: '2026-12-31',
    });
  });

  it('har to aktive ferieår fra september til december og ellers ét', () => {
    const navne = (d: string) => aktiveFerieaar(d).map((f) => f.navn);
    expect(navne('2026-08-31')).toEqual(['2025/26']);
    expect(navne('2026-09-01')).toEqual(['2025/26', '2026/27']);
    expect(navne('2026-12-31')).toEqual(['2025/26', '2026/27']);
    expect(navne('2027-01-01')).toEqual(['2026/27']);
  });
});

describe('optjening', () => {
  it('giver 2,08 dage pr. afsluttet måned', () => {
    expect(beregnOptjentFerie(FA25, null, '2025-09-29')).toBe(0);
    expect(beregnOptjentFerie(FA25, null, '2025-09-30')).toBe(2.08);
    expect(beregnOptjentFerie(FA25, null, '2025-12-31')).toBe(8.32);
  });

  it('giver præcis 25 dage for et helt ferieår', () => {
    expect(beregnOptjentFerie(FA25, null, '2026-08-31')).toBe(25);
    expect(beregnOptjentFerie(FA25, '2025-09-01', '2026-12-31')).toBe(25);
    expect(beregnOptjentFerie(FA25, '2019-03-15', '2026-08-31')).toBe(25);
  });

  it('starter ved ansættelse midt i ferieåret', () => {
    expect(beregnOptjentFerie(FA25, '2026-03-01', '2026-08-31')).toBe(12.48);
  });

  it('giver 0,07 dag pr. dag i en delvis måned, dog højst 2,08', () => {
    expect(beregnOptjentFerie(FA25, '2025-09-15', '2025-09-30')).toBe(1.12);
    expect(beregnOptjentFerie(FA25, '2025-09-30', '2025-09-30')).toBe(0.07);
    expect(beregnOptjentFerie(FA25, '2025-10-02', '2025-10-31')).toBe(2.08);
  });

  it('håndterer februar i skudår', () => {
    expect(beregnOptjentFerie(lavFerieaar(2027), '2028-02-29', '2028-02-28')).toBe(0);
    expect(beregnOptjentFerie(lavFerieaar(2027), '2028-02-29', '2028-02-29')).toBe(0.07);
  });

  it('viser, hvilke måneder der er optjent', () => {
    const { maaneder } = beregnFerieStatus(input({ ansaettelsesdato: '2025-11-10' }), '2026-01-31').ferieaar[0]!;
    expect(maaneder.slice(0, 6)).toEqual([
      'foer-ansaettelse',
      'foer-ansaettelse',
      'optjent',
      'optjent',
      'optjent',
      'optjenes-senere',
    ]);
  });

  it('er 0 før ansættelsen', () => {
    expect(beregnOptjentFerie(FA25, '2027-01-01', '2026-08-31')).toBe(0);
  });
});

describe('samtidighedsferie', () => {
  it('kan holdes fra den 1. i måneden efter', () => {
    const sidsteDag = beregnFerieStatus(input(), '2026-01-31').ferieaar[0];
    expect(sidsteDag).toMatchObject({ optjent: 10.4, kanAfholdesNu: 8.32 });
    const foersteDag = beregnFerieStatus(input(), '2026-02-01').ferieaar[0];
    expect(foersteDag).toMatchObject({ optjent: 10.4, kanAfholdesNu: 10.4 });
  });

  it('lægger begge ferieår sammen om efteråret', () => {
    const s = beregnFerieStatus(input({ afholdteFeriedage: { '2025': 18 } }), '2026-12-23');
    expect(s.ferieaar.map((f) => f.kanAfholdesNu)).toEqual([7, 6.24]);
    expect(s.kanAfholdesNu).toBe(13.24);
  });
});

describe('fristen 31. december', () => {
  const medAfholdt = (afholdt: number, dato = '2026-12-01') =>
    beregnFerieStatus(input({ afholdteFeriedage: { '2025': afholdt } }), dato).ferieaar[0];

  it('deler resten i de første 4 uger og 5. ferieuge', () => {
    expect(medAfholdt(0)).toMatchObject({ skalHoldes: 20, femteFerieuge: 5 });
    expect(medAfholdt(19)).toMatchObject({ skalHoldes: 1, femteFerieuge: 5 });
    expect(medAfholdt(20)).toMatchObject({ skalHoldes: 0, femteFerieuge: 5 });
    expect(medAfholdt(21)).toMatchObject({ skalHoldes: 0, femteFerieuge: 4 });
    expect(medAfholdt(25)).toMatchObject({ skalHoldes: 0, femteFerieuge: 0 });
  });

  it('har ingen 5. ferieuge, når der er optjent under 20 dage', () => {
    const s = beregnFerieStatus(input({ ansaettelsesdato: '2026-03-01' }), '2026-12-01');
    expect(s.ferieaar[0]).toMatchObject({ skalHoldes: 12.48, femteFerieuge: 0 });
  });

  it('advarer dagen før og på dagen, men ikke dagen efter', () => {
    expect(ids(input(), '2026-12-30')).toContain('bortfald-2025');
    expect(ids(input(), '2026-12-31')).toContain('bortfald-2025');
    expect(ids(input(), '2027-01-01')).not.toContain('bortfald-2025');
  });

  it('advarer fra 1. september, gult først og rødt den sidste måned', () => {
    const niveau = (d: string) =>
      beregnFerieStatus(input(), d).advarsler.find((a) => a.id === 'bortfald-2025')?.niveau;
    expect(niveau('2026-08-31')).toBeUndefined();
    expect(niveau('2026-09-01')).toBe('gul');
    expect(niveau('2026-11-30')).toBe('gul');
    expect(niveau('2026-12-01')).toBe('roed');
  });

  it('skriver, at der ingen frister er, når alt er holdt', () => {
    expect(ids(input({ afholdteFeriedage: { '2025': 25 } }), '2026-12-01')).toContain('alt-ok');
  });
});

describe('hovedferie', () => {
  it('bruger ferieåret, der starter året før perioden', () => {
    expect(beregnHovedferie(input(), '2026-09-30').start).toBe('2026-05-01');
    expect(beregnHovedferie(input(), '2026-10-01')).toMatchObject({
      start: '2027-05-01',
      slut: '2027-09-30',
      fuldHovedferie: true,
      dageTilRaadighed: 15,
    });
  });

  it('er kortere, når der ikke kan optjenes 3 uger', () => {
    expect(beregnHovedferie(input({ ansaettelsesdato: '2026-04-01' }), '2026-04-15')).toMatchObject({
      fuldHovedferie: false,
      dageTilRaadighed: 10.4,
    });
  });
});

describe('feriefridage', () => {
  it('følger brugerens eget antal og udløb i det private', () => {
    const i = input({
      feriefridagePrAar: 5,
      afholdteFeriefridage: { privat: 2 },
      feriefridageUdloeb: '2026-12-31',
      ansaettelsesdato: '2026-10-01',
    });
    expect(beregnFeriefridage(i, '2026-12-01')).toMatchObject({ tildelt: 5, rest: 3, udloeb: '2026-12-31' });
    expect(ids(i, '2026-12-01')).toContain('feriefridage');
    expect(ids(i, '2027-01-01')).toContain('feriefridage-udloebet');
  });

  it('løber fra 1. maj til 30. april i det offentlige', () => {
    const i = input({ sektor: 'offentlig', feriefridagePrAar: 5 });
    expect(beregnFeriefridage(i, '2026-04-30')).toMatchObject({
      noegle: 'offentlig-2025',
      udloeb: '2026-04-30',
      optjeningsaar: 2024,
    });
    expect(beregnFeriefridage(i, '2026-05-01')).toMatchObject({
      noegle: 'offentlig-2026',
      udloeb: '2027-04-30',
      optjeningsaar: 2025,
      tildelt: 5,
    });
  });

  it('optjenes måned for måned i det offentlige', () => {
    const tildelt = (ansaettelsesdato: string) =>
      beregnFeriefridage(input({ sektor: 'offentlig', feriefridagePrAar: 5, ansaettelsesdato }), '2026-06-01').tildelt;
    expect(tildelt('2025-07-01')).toBe(2.5);
    expect(tildelt('2025-07-02')).toBe(2.08);
    expect(tildelt('2026-01-01')).toBe(0);
  });
});

describe('usædvanligt input', () => {
  it('regner negative og ugyldige tal som 0', () => {
    const s = beregnFerieStatus(
      input({ afholdteFeriedage: { '2025': -3 }, feriefridagePrAar: Number.NaN }),
      '2026-03-01',
    );
    expect(s.ferieaar[0]).toMatchObject({ afholdt: 0, kanAfholdesNu: 12.48 });
    expect(s.feriefridage.rest).toBe(0);
  });

  it('viser ferie på forskud uden negativ saldo', () => {
    const s = beregnFerieStatus(input({ afholdteFeriedage: { '2025': 10 } }), '2025-12-31');
    const status = s.ferieaar.find((f) => f.ferieaar.noegle === '2025');
    expect(status).toMatchObject({ kanAfholdesNu: 0, forskud: 1.68 });
    expect(s.advarsler.map((a) => a.id)).toContain('forskud-2025');
  });

  it('giver 0 og en besked, når ansættelsen ligger i fremtiden', () => {
    const i = input({ ansaettelsesdato: '2027-02-01' });
    expect(beregnFerieStatus(i, '2026-12-23').kanAfholdesNu).toBe(0);
    expect(ids(i, '2026-12-23')).toContain('ikke-startet');
  });
});
