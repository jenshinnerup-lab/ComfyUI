import { type Dato, dageIMaaned, delDato } from '../../lib/datoUtils';
import type { FerieStatus, Ferieaar } from '../../lib/ferieRegler';
import { formatDage, formatDato } from '../../lib/format';

const MAANEDER = ['S', 'O', 'N', 'D', 'J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

const FARVE = {
  'foer-ansaettelse': 'bg-bund',
  optjent: 'bg-hav',
  'optjenes-senere': 'bg-[#a9c9cc]',
  'kun-afholdelse': 'border-2 border-hav bg-flade',
};

/** Datoens plads på linjen i procent. Alle måneder er lige brede. */
function plads(ferieaar: Ferieaar, dato: Dato): number {
  const start = delDato(ferieaar.start);
  const d = delDato(dato);
  const maaneder = (d.aar - start.aar) * 12 + (d.maaned - start.maaned) + (d.dag - 0.5) / dageIMaaned(d.aar, d.maaned);
  return (maaneder / MAANEDER.length) * 100;
}

export function FerieTidslinje({ status, erIDag }: { status: FerieStatus; erIDag: boolean }) {
  return (
    <div className="space-y-6">
      {status.ferieaar.map(({ ferieaar: f, maaneder, optjent }) => {
        const nu = plads(f, status.dagsDato);
        return (
          <figure key={f.noegle}>
            <figcaption className="font-bold">Ferieåret {f.navn}</figcaption>
            <div
              role="img"
              aria-label={`Optjening fra ${formatDato(f.start)} til ${formatDato(f.slut)}. Ferien kan holdes til ${formatDato(f.sidsteAfholdelsesdag)}. Den ${formatDato(status.dagsDato)} er der optjent ${formatDage(optjent)}.`}
              className="relative pt-7"
            >
              <span
                className="absolute top-0 text-sm font-semibold whitespace-nowrap"
                style={nu > 50 ? { right: `${100 - nu}%` } : { left: `${nu}%` }}
              >
                {erIDag ? 'I dag' : 'Valgt dato'}
              </span>
              <div className="relative grid grid-cols-16 gap-0.5">
                {MAANEDER.map((m, i) => (
                  <div key={i} className="text-center text-xs text-daempet">
                    <div
                      className={`mb-1 h-8 ${FARVE[maaneder[i] ?? 'kun-afholdelse']}`}
                    />
                    {m}
                  </div>
                ))}
                <div
                  className="absolute -top-2 h-12 w-1 -translate-x-1/2 rounded-full bg-blaek ring-2 ring-flade"
                  style={{ left: `${nu}%` }}
                />
              </div>
            </div>
          </figure>
        );
      })}
      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        <li className="flex items-center gap-2">
          <span className={`size-4 ${FARVE.optjent}`} /> Optjent
        </li>
        <li className="flex items-center gap-2">
          <span className={`size-4 ${FARVE['optjenes-senere']}`} /> Optjenes senere
        </li>
        <li className="flex items-center gap-2">
          <span className={`size-4 shrink-0 ${FARVE['kun-afholdelse']}`} /> Ingen optjening, men ferien kan stadig holdes
        </li>
        {status.ferieaar.some((f) => f.maaneder.includes('foer-ansaettelse')) && (
          <li className="flex items-center gap-2">
            <span className={`size-4 ${FARVE['foer-ansaettelse']}`} /> Før du blev ansat
          </li>
        )}
      </ul>
    </div>
  );
}
