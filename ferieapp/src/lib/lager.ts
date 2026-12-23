import { type Dato, erGyldigDato } from './datoUtils';
import type { BrugerInput } from './ferieRegler';

export const LAGER_NOEGLE = 'ferieapp:input:v1';

export const STANDARD_INPUT: BrugerInput = {
  ansaettelsesdato: null,
  sektor: 'privat',
  afholdteFeriedage: {},
  feriefridagePrAar: 0,
  afholdteFeriefridage: {},
  feriefridageUdloeb: null,
};

function erObjekt(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function tal(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0;
}

function dato(v: unknown): Dato | null {
  return erGyldigDato(v) ? v : null;
}

function talPrNoegle(v: unknown): Record<string, number> {
  if (!erObjekt(v)) return {};
  return Object.fromEntries(Object.entries(v).map(([k, n]) => [k, tal(n)]));
}

/** Læser gemt tekst. Ukendte eller ødelagte værdier erstattes af standarden, felt for felt. */
export function laesInput(raa: string | null): BrugerInput {
  if (raa === null) return STANDARD_INPUT;
  let data: unknown;
  try {
    data = JSON.parse(raa);
  } catch {
    return STANDARD_INPUT;
  }
  if (!erObjekt(data)) return STANDARD_INPUT;
  return {
    ansaettelsesdato: dato(data.ansaettelsesdato),
    sektor: data.sektor === 'offentlig' ? 'offentlig' : 'privat',
    afholdteFeriedage: talPrNoegle(data.afholdteFeriedage),
    feriefridagePrAar: tal(data.feriefridagePrAar),
    afholdteFeriefridage: talPrNoegle(data.afholdteFeriefridage),
    feriefridageUdloeb: dato(data.feriefridageUdloeb),
  };
}
