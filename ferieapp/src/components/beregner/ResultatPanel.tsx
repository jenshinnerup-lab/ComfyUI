import type { FerieStatus } from '../../lib/ferieRegler';
import { formatDage, formatDato, formatTal } from '../../lib/format';

function Raekke({ navn, vaerdi, note }: { navn: string; vaerdi: string; note?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-streg py-2.5">
      <dt>
        {navn}
        {note !== undefined && <span className="block text-sm text-daempet">{note}</span>}
      </dt>
      <dd className="shrink-0 font-semibold tabular-nums">{vaerdi}</dd>
    </div>
  );
}

export function KanHoldesNu({ status, erIDag }: { status: FerieStatus; erIDag: boolean }) {
  return (
    <div aria-live="polite" aria-atomic="true" className="rounded-lg bg-hav px-5 py-6 text-white">
      <p className="text-lg">{erIDag ? 'Du kan holde' : `Den ${formatDato(status.dagsDato)} kan du holde`}</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2.5">
        <span className="text-6xl font-bold tracking-tight tabular-nums text-sol">{formatTal(status.kanAfholdesNu)}</span>
        <span className="text-2xl font-semibold">{status.kanAfholdesNu === 1 ? 'feriedag' : 'feriedage'}</span>
      </p>
      {status.ferieaar.length > 1 && (
        <p className="mt-3">
          {status.ferieaar.map((f) => `${formatTal(f.kanAfholdesNu)} fra ${f.ferieaar.navn}`).join(' og ')}
        </p>
      )}
      {status.ferieaar.every((f) => f.afholdt === 0) && (
        <p className="mt-3">
          Tallet regner med, at du ikke har holdt ferie endnu.{' '}
          <a href="#oplysninger" className="font-semibold underline underline-offset-4 focus-visible:outline-sol">
            Ret dine oplysninger
          </a>
        </p>
      )}
    </div>
  );
}

export function Specifikation({ status, visFeriefridage }: { status: FerieStatus; visFeriefridage: boolean }) {
  const { feriefridage } = status;
  return (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {status.ferieaar.map((f) => (
        <section key={f.ferieaar.noegle}>
          <h3 className="pb-2 font-bold">Ferieåret {f.ferieaar.navn}</h3>
          <dl>
            <Raekke
              navn="Optjent"
              note={
                f.optjent < f.forventetOptjent
                  ? `${formatDage(f.forventetOptjent)} den ${formatDato(f.ferieaar.slut)}`
                  : undefined
              }
              vaerdi={formatTal(f.optjent)}
            />
            <Raekke navn="Holdt" vaerdi={formatTal(f.afholdt)} />
            <Raekke navn="Kan holdes nu" vaerdi={formatTal(f.kanAfholdesNu)} />
            <Raekke navn="Sidste dag" vaerdi={formatDato(f.ferieaar.sidsteAfholdelsesdag)} />
          </dl>
        </section>
      ))}
      {visFeriefridage && (
        <section>
          <h3 className="pb-2 font-bold">Feriefridage</h3>
          <dl>
            <Raekke
              navn="Til rådighed"
              note={feriefridage.optjeningsaar !== null ? `Optjent i ${feriefridage.optjeningsaar}` : undefined}
              vaerdi={formatTal(feriefridage.tildelt)}
            />
            <Raekke navn="Holdt" vaerdi={formatTal(feriefridage.afholdt)} />
            <Raekke navn="Tilbage" vaerdi={formatTal(feriefridage.rest)} />
            {feriefridage.udloeb !== null && <Raekke navn="Sidste dag" vaerdi={formatDato(feriefridage.udloeb)} />}
          </dl>
        </section>
      )}
    </div>
  );
}
