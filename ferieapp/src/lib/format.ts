import type { Dato } from './datoUtils';

const tal = new Intl.NumberFormat('da-DK', { maximumFractionDigits: 2 });
const langDato = new Intl.DateTimeFormat('da-DK', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatTal(n: number): string {
  return tal.format(n);
}

export function formatDage(n: number): string {
  return `${formatTal(n)} ${n === 1 ? 'dag' : 'dage'}`;
}

export function formatDato(dato: Dato): string {
  return langDato.format(new Date(dato));
}

/** Læser "7,5" og "7.5". Tomt felt er 0. Returnerer null, hvis teksten ikke er et tal >= 0. */
export function laesTal(tekst: string): number | null {
  const renset = tekst.trim().replace(',', '.');
  if (renset === '') return 0;
  return /^\d+(\.\d+)?$/.test(renset) ? Number(renset) : null;
}
