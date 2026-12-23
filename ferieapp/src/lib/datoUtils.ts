/**
 * Datoer er rene kalenderdatoer på formen "ÅÅÅÅ-MM-DD". De kan sammenlignes
 * direkte med < og >, og de kan ikke flytte sig en dag på grund af tidszoner.
 */
export type Dato = string;

const MS_PR_DAG = 86_400_000;

export function lavDato(aar: number, maaned: number, dag: number): Dato {
  const to = (n: number) => String(n).padStart(2, '0');
  return `${String(aar).padStart(4, '0')}-${to(maaned)}-${to(dag)}`;
}

export function delDato(dato: Dato): { aar: number; maaned: number; dag: number } {
  const [aar = 0, maaned = 0, dag = 0] = dato.split('-').map(Number);
  return { aar, maaned, dag };
}

export function dageIMaaned(aar: number, maaned: number): number {
  return new Date(Date.UTC(aar, maaned, 0)).getUTCDate();
}

export function erGyldigDato(vaerdi: unknown): vaerdi is Dato {
  if (typeof vaerdi !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(vaerdi)) return false;
  const { aar, maaned, dag } = delDato(vaerdi);
  return aar >= 1900 && maaned >= 1 && maaned <= 12 && dag >= 1 && dag <= dageIMaaned(aar, maaned);
}

/** Antal dage fra `fra` til `til`. Negativt, hvis `til` ligger først. */
export function dageMellem(fra: Dato, til: Dato): number {
  return Math.round((Date.parse(til) - Date.parse(fra)) / MS_PR_DAG);
}

/** Dags dato i brugerens egen tidszone. */
export function iDag(nu: Date = new Date()): Dato {
  return lavDato(nu.getFullYear(), nu.getMonth() + 1, nu.getDate());
}
