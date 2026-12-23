/**
 * Al regel-logik og alle konstanter om ferie. Resten af appen må kun læse herfra.
 *
 * Kilder:
 *  [FL]    Ferieloven, LBK nr. 152 af 20/02/2024
 *          https://www.retsinformation.dk/api/pdf/241253
 *  [BORG]  borger.dk, Lønmodtager og ferie
 *          https://www.borger.dk/arbejde-dagpenge-ferie/Oversigt-ferie/Loenmodtager-og-ferie
 *  [STAT]  Cirkulære om aftale om ferie i staten, CIR1H nr. 9298 af 17/05/2024, kap. 4
 *          https://www.retsinformation.dk/eli/retsinfo/2024/9298/pdf
 *  [KL]    KL's vejledning om ferie, august 2020 (6. ferieuge)
 *          https://ida.dk/media/7928/20-0069-82-kl-vejledning-om-ferie-aug2020.pdf
 */
import { type Dato, dageIMaaned, dageMellem, delDato, lavDato } from './datoUtils';
import { formatDage, formatDato } from './format';

/** [FL] § 5: 2,08 dage pr. måneds ansættelse. SIDST VERIFICERET: 2026-12-23 */
export const OPTJENING_PR_MAANED = 2.08;

/** [FL] § 5: 0,07 dag pr. dag ved ansættelse i en del af en måned, dog højst 2,08. SIDST VERIFICERET: 2026-12-23 */
export const OPTJENING_PR_DAG = 0.07;

/**
 * [FL] § 4: 5 uger for et helt ferieår. 12 × 2,08 giver 24,96, men et helt år
 * regnes som 25 dage, sådan som loven og [BORG] gør. SIDST VERIFICERET: 2026-12-23
 */
export const DAGE_PR_FERIEAAR = 25;

/**
 * [FL] §§ 21, 24 og 34: De første 4 uger kan hverken udbetales eller overføres
 * efter almindelig aftale. Ferie ud over 4 uger kan. SIDST VERIFICERET: 2026-12-23
 */
export const BESKYTTEDE_FERIEDAGE = 20;

/** [FL] § 8: Hovedferien er mindst 3 uger i sammenhæng, 1. maj - 30. september. SIDST VERIFICERET: 2026-12-23 */
export const HOVEDFERIE_DAGE = 15;

/** [FL] § 6: Ferieåret er 1. september - 31. august. Ferien kan holdes i yderligere 4 måneder. SIDST VERIFICERET: 2026-12-23 */
export const FERIEAAR_START_MAANED = 9;

/**
 * [STAT] § 12 og [KL]: Feriefridage optjenes i kalenderåret og holdes fra 1. maj
 * til 30. april efter optjeningsåret. SIDST VERIFICERET: 2026-12-23
 */
export const FERIEFRIDAGE_START_MAANED = 5;

/** Appens eget valg, ikke en regel: så lang tid før en frist vises der en advarsel (fra 1. september), og så sent bliver den rød (fra 1. december). */
export const VARSLINGSVINDUE_DAGE = 121;
export const HASTER_DAGE = 30;

/** Ferieloven med samtidighedsferie trådte i kraft 1. september 2020. */
export const TIDLIGSTE_DATO: Dato = '2020-09-01';
export const SENESTE_DATO: Dato = '2099-12-31';

export type Sektor = 'privat' | 'offentlig';

export interface BrugerInput {
  /** null = ansat i hele den periode, reglerne ser tilbage på. */
  ansaettelsesdato: Dato | null;
  sektor: Sektor;
  /** Afholdte feriedage pr. ferieår. Nøglen er ferieårets startår, fx "2025" for 2025/26. */
  afholdteFeriedage: Record<string, number>;
  /** 0, hvis man ikke har feriefridage. */
  feriefridagePrAar: number;
  /** Afholdte feriefridage pr. periode. Nøglen kommer fra `beregnFeriefridage`. */
  afholdteFeriefridage: Record<string, number>;
  /** Kun privat: den dato, feriefridagene skal være brugt. */
  feriefridageUdloeb: Dato | null;
}

export interface Ferieaar {
  /** Startåret som tekst. Nøgle i `afholdteFeriedage`. */
  noegle: string;
  /** Fx "2025/26". */
  navn: string;
  start: Dato;
  /** Sidste optjeningsdag, 31. august. */
  slut: Dato;
  /** Sidste dag, ferien kan holdes, 31. december. */
  sidsteAfholdelsesdag: Dato;
}

export interface FerieaarStatus {
  ferieaar: Ferieaar;
  /** Månederne i ferieåret, september først. */
  maaneder: ('foer-ansaettelse' | 'optjent' | 'optjenes-senere')[];
  /** Optjent i alle måneder, der er afsluttet til og med dags dato. */
  optjent: number;
  /** Optjent, når ferieåret slutter, hvis ansættelsen fortsætter. */
  forventetOptjent: number;
  afholdt: number;
  kanAfholdesNu: number;
  /** Dage holdt ud over det optjente. */
  forskud: number;
  /** Ubrugte dage inden for de første 4 uger. De går tabt, hvis de ikke holdes i tide. */
  skalHoldes: number;
  /** Ubrugte dage ud over 4 uger. De kan overføres eller udbetales. */
  femteFerieuge: number;
}

export interface FeriefridageStatus {
  /** Nøgle i `afholdteFeriefridage`. */
  noegle: string;
  tildelt: number;
  afholdt: number;
  rest: number;
  /** Første dag i perioden. null for privatansatte, hvor den afhænger af overenskomsten. */
  start: Dato | null;
  udloeb: Dato | null;
  /** Kun offentligt ansatte: det kalenderår, dagene er optjent i. */
  optjeningsaar: number | null;
}

export interface HovedferieStatus {
  start: Dato;
  slut: Dato;
  ferieaar: Ferieaar;
  dageTilRaadighed: number;
  /** Er der nok til 3 sammenhængende uger? */
  fuldHovedferie: boolean;
}

export interface Advarsel {
  id: string;
  niveau: 'roed' | 'gul' | 'info' | 'groen';
  titel: string;
  tekst: string;
}

export interface FerieStatus {
  dagsDato: Dato;
  /** Samlet på tværs af de ferieår, der kan holdes ferie fra i dag. */
  kanAfholdesNu: number;
  /** Ældste ferieår først. To ferieår fra 1. september til 31. december, ellers ét. */
  ferieaar: FerieaarStatus[];
  hovedferie: HovedferieStatus;
  feriefridage: FeriefridageStatus;
  /** Før denne dato har ansættelsesdatoen ingen betydning for beregningen. */
  tidligsteRelevanteDato: Dato;
  advarsler: Advarsel[];
}

/** Undgår halerester som 4,159999 fra decimaltal. */
function afrund(n: number): number {
  return Math.round(n * 100) / 100;
}

function dageEller0(n: number | undefined): number {
  return n !== undefined && Number.isFinite(n) && n > 0 ? n : 0;
}

export function lavFerieaar(startaar: number): Ferieaar {
  return {
    noegle: String(startaar),
    navn: `${startaar}/${String((startaar + 1) % 100).padStart(2, '0')}`,
    start: lavDato(startaar, FERIEAAR_START_MAANED, 1),
    slut: lavDato(startaar + 1, 8, 31),
    sidsteAfholdelsesdag: lavDato(startaar + 1, 12, 31),
  };
}

/** Det ferieår, der optjenes ferie i på datoen. */
export function beregnFerieaar(dato: Dato): Ferieaar {
  const { aar, maaned } = delDato(dato);
  return lavFerieaar(maaned >= FERIEAAR_START_MAANED ? aar : aar - 1);
}

/** De ferieår, der kan holdes ferie fra på datoen. Ældste først. */
export function aktiveFerieaar(dato: Dato): Ferieaar[] {
  const nuvaerende = beregnFerieaar(dato);
  const forrige = lavFerieaar(Number(nuvaerende.noegle) - 1);
  return dato <= forrige.sidsteAfholdelsesdag ? [forrige, nuvaerende] : [nuvaerende];
}

/** Hvad hver af ferieårets 12 måneder giver, september først. 0 for måneder før ansættelsen. */
export function beregnOptjeningPrMaaned(
  ferieaar: Ferieaar,
  ansaettelsesdato: Dato | null,
): { sidsteDag: Dato; dage: number }[] {
  const startaar = Number(ferieaar.noegle);
  return Array.from({ length: 12 }, (_, i) => {
    const maaned = ((FERIEAAR_START_MAANED - 1 + i) % 12) + 1;
    const aar = maaned >= FERIEAAR_START_MAANED ? startaar : startaar + 1;
    const sidsteDag = lavDato(aar, maaned, dageIMaaned(aar, maaned));

    if (ansaettelsesdato === null || ansaettelsesdato <= lavDato(aar, maaned, 1)) {
      return { sidsteDag, dage: OPTJENING_PR_MAANED };
    }
    const ansatteDage = Math.max(0, dageMellem(ansaettelsesdato, sidsteDag) + 1);
    return { sidsteDag, dage: Math.min(OPTJENING_PR_MAANED, ansatteDage * OPTJENING_PR_DAG) };
  });
}

/**
 * Optjent ferie i ferieåret, talt i hele kalendermåneder, der er afsluttet til og
 * med `tilOgMed`. Den igangværende måned tæller først med på sin sidste dag.
 */
export function beregnOptjentFerie(
  ferieaar: Ferieaar,
  ansaettelsesdato: Dato | null,
  tilOgMed: Dato,
): number {
  if (tilOgMed >= ferieaar.slut && (ansaettelsesdato === null || ansaettelsesdato <= ferieaar.start)) {
    return DAGE_PR_FERIEAAR;
  }
  return afrund(
    beregnOptjeningPrMaaned(ferieaar, ansaettelsesdato)
      .filter((m) => m.sidsteDag <= tilOgMed)
      .reduce((sum, m) => sum + m.dage, 0),
  );
}

function dagenFoer(dato: Dato): Dato {
  return new Date(Date.parse(dato) - 86_400_000).toISOString().slice(0, 10);
}

function beregnFerieaarStatus(ferieaar: Ferieaar, input: BrugerInput, dagsDato: Dato): FerieaarStatus {
  const optjent = beregnOptjentFerie(ferieaar, input.ansaettelsesdato, dagsDato);
  // [FL] § 6: Ferien kan holdes, når den er optjent. En måned kan altså først
  // bruges fra den 1. i måneden efter.
  const brugbar = beregnOptjentFerie(ferieaar, input.ansaettelsesdato, dagenFoer(dagsDato));
  const afholdt = dageEller0(input.afholdteFeriedage[ferieaar.noegle]);

  return {
    ferieaar,
    maaneder: beregnOptjeningPrMaaned(ferieaar, input.ansaettelsesdato).map((m) =>
      m.dage === 0 ? 'foer-ansaettelse' : m.sidsteDag <= dagsDato ? 'optjent' : 'optjenes-senere',
    ),
    optjent,
    forventetOptjent: beregnOptjentFerie(ferieaar, input.ansaettelsesdato, ferieaar.slut),
    afholdt,
    kanAfholdesNu: afrund(Math.max(0, brugbar - afholdt)),
    forskud: afrund(Math.max(0, afholdt - optjent)),
    skalHoldes: afrund(Math.max(0, Math.min(optjent, BESKYTTEDE_FERIEDAGE) - afholdt)),
    femteFerieuge: afrund(Math.max(0, optjent - Math.max(BESKYTTEDE_FERIEDAGE, afholdt))),
  };
}

/**
 * Privat: brugeren oplyser selv antal og udløb, fordi det afhænger af
 * overenskomst eller kontrakt.
 *
 * Offentlig: dagene optjenes måned for måned i kalenderåret før perioden. [STAT]
 * giver 0,42 dag pr. måned, dvs. 1/12 af årets dage. Fortolkning: kun hele
 * ansættelsesmåneder tælles med.
 */
export function beregnFeriefridage(input: BrugerInput, dagsDato: Dato): FeriefridageStatus {
  const prAar = dageEller0(input.feriefridagePrAar);

  if (input.sektor === 'privat') {
    const noegle = 'privat';
    const afholdt = dageEller0(input.afholdteFeriefridage[noegle]);
    return {
      noegle,
      tildelt: prAar,
      afholdt,
      rest: afrund(Math.max(0, prAar - afholdt)),
      start: null,
      udloeb: input.feriefridageUdloeb,
      optjeningsaar: null,
    };
  }

  const { aar, maaned } = delDato(dagsDato);
  const startaar = maaned >= FERIEFRIDAGE_START_MAANED ? aar : aar - 1;
  const optjeningsaar = startaar - 1;
  let maaneder = 0;
  for (let m = 1; m <= 12; m++) {
    if (input.ansaettelsesdato === null || input.ansaettelsesdato <= lavDato(optjeningsaar, m, 1)) maaneder++;
  }

  const noegle = `offentlig-${startaar}`;
  const tildelt = afrund((prAar * maaneder) / 12);
  const afholdt = dageEller0(input.afholdteFeriefridage[noegle]);
  return {
    noegle,
    tildelt,
    afholdt,
    rest: afrund(Math.max(0, tildelt - afholdt)),
    start: lavDato(startaar, FERIEFRIDAGE_START_MAANED, 1),
    udloeb: lavDato(startaar + 1, 4, 30),
    optjeningsaar,
  };
}

/** Den igangværende eller næste hovedferieperiode, og hvad der er at holde i den. */
export function beregnHovedferie(input: BrugerInput, dagsDato: Dato): HovedferieStatus {
  const { aar, maaned } = delDato(dagsDato);
  const periodeAar = maaned <= 9 ? aar : aar + 1;
  const ferieaar = lavFerieaar(periodeAar - 1);
  const { forventetOptjent, afholdt } = beregnFerieaarStatus(ferieaar, input, dagsDato);
  const rest = afrund(Math.max(0, forventetOptjent - afholdt));
  return {
    start: lavDato(periodeAar, 5, 1),
    slut: lavDato(periodeAar, 9, 30),
    ferieaar,
    dageTilRaadighed: Math.min(HOVEDFERIE_DAGE, rest),
    fuldHovedferie: rest >= HOVEDFERIE_DAGE,
  };
}

function niveauForFrist(dageTil: number): 'roed' | 'gul' | null {
  if (dageTil < 0 || dageTil > VARSLINGSVINDUE_DAGE) return null;
  return dageTil <= HASTER_DAGE ? 'roed' : 'gul';
}

function tidTil(dageTil: number): string {
  return dageTil === 0 ? 'Det er i dag.' : `Der er ${formatDage(dageTil)} til.`;
}

function lavAdvarsler(
  input: BrugerInput,
  dagsDato: Dato,
  ferieaar: FerieaarStatus[],
  hovedferie: HovedferieStatus,
  feriefridage: FeriefridageStatus,
): Advarsel[] {
  const advarsler: Advarsel[] = [];

  if (input.ansaettelsesdato !== null && input.ansaettelsesdato > dagsDato) {
    advarsler.push({
      id: 'ikke-startet',
      niveau: 'info',
      titel: 'Du er ikke startet endnu',
      tekst: `Du begynder at optjene ferie den ${formatDato(input.ansaettelsesdato)}.`,
    });
  }

  for (const f of ferieaar) {
    const frist = f.ferieaar.sidsteAfholdelsesdag;
    const dageTil = dageMellem(dagsDato, frist);
    const niveau = niveauForFrist(dageTil);

    if (niveau !== null && f.skalHoldes > 0) {
      advarsler.push({
        id: `bortfald-${f.ferieaar.noegle}`,
        niveau,
        titel: `Hold ${formatDage(f.skalHoldes)} senest ${formatDato(frist)}`,
        tekst: `${tidTil(dageTil)} Dagene hører til de første 4 uger fra ${f.ferieaar.navn}. De går som udgangspunkt tabt, hvis du ikke holder dem. Har sygdom, barsel eller lignende forhindret dig, kan de overføres.`,
      });
    }
    if (niveau !== null && f.femteFerieuge > 0) {
      advarsler.push({
        id: `femte-ferieuge-${f.ferieaar.noegle}`,
        niveau: 'gul',
        titel: `Tag stilling til ${formatDage(f.femteFerieuge)} fra 5. ferieuge`,
        tekst: `Hold dem, eller lav en skriftlig aftale med din arbejdsgiver om at overføre dem senest ${formatDato(frist)}. Ellers udbetales de, i nogle tilfælde først når du selv har søgt om det.`,
      });
    }
    if (f.forskud > 0) {
      advarsler.push({
        id: `forskud-${f.ferieaar.noegle}`,
        niveau: 'info',
        titel: `Du har holdt ${formatDage(f.forskud)} mere, end du har optjent i ${f.ferieaar.navn}`,
        tekst:
          f.afholdt > f.forventetOptjent
            ? 'Det er også mere, end du når at optjene i hele ferieåret. Tjek, om tallet er rigtigt.'
            : 'Det kan du godt, hvis I har aftalt ferie på forskud. Dagene trækkes fra det, du optjener senere.',
      });
    }
  }

  // Vises fra nytår til hovedferieperioden slutter, når ferien typisk planlægges.
  if (delDato(dagsDato).maaned <= 9 && hovedferie.dageTilRaadighed > 0) {
    advarsler.push({
      id: 'hovedferie',
      niveau: 'info',
      titel: hovedferie.fuldHovedferie
        ? 'Der er dage nok til 3 ugers hovedferie'
        : `Der er ${formatDage(hovedferie.dageTilRaadighed)} til hovedferien`,
      tekst: `Hovedferien ligger mellem ${formatDato(hovedferie.start)} og ${formatDato(hovedferie.slut)}, og tallet regner med, at du bliver i jobbet. ${
        hovedferie.fuldHovedferie
          ? 'Du har ret til at holde de 3 uger i sammenhæng.'
          : 'Har du allerede holdt din hovedferie, kan du se bort fra det her.'
      }`,
    });
  }

  if (feriefridage.udloeb !== null && feriefridage.rest > 0) {
    const dageTil = dageMellem(dagsDato, feriefridage.udloeb);
    const niveau = niveauForFrist(dageTil);
    if (niveau !== null) {
      advarsler.push({
        id: 'feriefridage',
        niveau,
        titel: `Brug ${formatDage(feriefridage.rest)} feriefri senest ${formatDato(feriefridage.udloeb)}`,
        tekst: `${tidTil(dageTil)} Se i din overenskomst eller kontrakt, om ubrugte dage udbetales, overføres eller bortfalder.`,
      });
    } else if (dageTil < 0) {
      advarsler.push({
        id: 'feriefridage-udloebet',
        niveau: 'info',
        titel: 'Datoen for dine feriefridage er passeret',
        tekst: 'Ret datoen og antallet, hvis du har fået nye feriefridage.',
      });
    }
  }

  if (!advarsler.some((a) => a.niveau === 'roed' || a.niveau === 'gul')) {
    advarsler.push({
      id: 'alt-ok',
      niveau: 'groen',
      titel: 'Ingen frister lige nu',
      tekst: 'Ingen af dine frister falder inden for de næste 4 måneder.',
    });
  }

  const raekkefoelge = { roed: 0, gul: 1, groen: 2, info: 3 };
  return advarsler.sort((a, b) => raekkefoelge[a.niveau] - raekkefoelge[b.niveau]);
}

/** Samlet indgang for UI'et. */
export function beregnFerieStatus(input: BrugerInput, dagsDato: Dato): FerieStatus {
  const ferieaar = aktiveFerieaar(dagsDato).map((f) => beregnFerieaarStatus(f, input, dagsDato));
  const hovedferie = beregnHovedferie(input, dagsDato);
  const feriefridage = beregnFeriefridage(input, dagsDato);

  const datoer = ferieaar.map((f) => f.ferieaar.start);
  if (feriefridage.optjeningsaar !== null) datoer.push(lavDato(feriefridage.optjeningsaar, 1, 1));

  return {
    dagsDato,
    kanAfholdesNu: afrund(ferieaar.reduce((sum, f) => sum + f.kanAfholdesNu, 0)),
    ferieaar,
    hovedferie,
    feriefridage,
    tidligsteRelevanteDato: datoer.sort()[0] ?? dagsDato,
    advarsler: lavAdvarsler(input, dagsDato, ferieaar, hovedferie, feriefridage),
  };
}
