import { type ReactNode, useId, useState } from 'react';
import { type Dato, erGyldigDato } from '../../lib/datoUtils';
import { formatTal, laesTal } from '../../lib/format';

const INPUT_KLASSER =
  'mt-1.5 block h-12 w-full rounded-md border bg-flade px-3 tabular-nums aria-invalid:border-red-800';

interface FeltProps {
  label: string;
  hjaelp?: ReactNode;
}

function Ramme({ id, label, hjaelp, fejl, children }: FeltProps & { id: string; fejl: string | null; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {fejl !== null && (
        <p id={`${id}-fejl`} role="alert" className="mt-1.5 text-sm font-semibold text-red-800">
          {fejl}
        </p>
      )}
      {hjaelp !== undefined && (
        <p id={`${id}-hjaelp`} className="mt-1.5 text-sm text-daempet">
          {hjaelp}
        </p>
      )}
    </div>
  );
}

function beskrivelse(id: string, hjaelp: unknown, fejl: string | null) {
  return [fejl !== null && `${id}-fejl`, hjaelp !== undefined && `${id}-hjaelp`].filter(Boolean).join(' ') || undefined;
}

/**
 * Felterne holder selv den tekst, der bliver skrevet, og sender kun gyldige
 * værdier videre. Giv dem en ny `key`, når værdien skiftes udefra.
 */
export function TalFelt({
  label,
  hjaelp,
  vaerdi,
  maks,
  onChange,
}: FeltProps & { vaerdi: number; maks: number; onChange: (n: number) => void }) {
  const id = useId();
  const [tekst, setTekst] = useState(vaerdi === 0 ? '' : formatTal(vaerdi));
  const tal = laesTal(tekst);
  const ugyldig = tal === null || tal > maks;
  const fejl = ugyldig ? `Skriv et tal mellem 0 og ${maks}. Resultatet bruger stadig ${formatTal(vaerdi)}.` : null;

  return (
    <Ramme id={id} label={label} hjaelp={hjaelp} fejl={fejl}>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={tekst}
        aria-invalid={ugyldig}
        aria-describedby={beskrivelse(id, hjaelp, fejl)}
        className={`${INPUT_KLASSER} border-kant`}
        onChange={(e) => {
          setTekst(e.target.value);
          const nyt = laesTal(e.target.value);
          if (nyt !== null && nyt <= maks) onChange(nyt);
        }}
      />
    </Ramme>
  );
}

export function DatoFelt({
  label,
  hjaelp,
  vaerdi,
  min,
  maks,
  onChange,
}: FeltProps & { vaerdi: Dato | null; min: Dato; maks: Dato; onChange: (d: Dato | null) => void }) {
  const id = useId();
  const [ugyldig, setUgyldig] = useState(false);
  const fejl = ugyldig ? `Vælg en dato fra ${min.slice(0, 4)} til ${maks.slice(0, 4)}.` : null;

  return (
    <Ramme id={id} label={label} hjaelp={hjaelp} fejl={fejl}>
      <input
        id={id}
        type="date"
        defaultValue={vaerdi ?? ''}
        min={min}
        max={maks}
        aria-invalid={ugyldig}
        aria-describedby={beskrivelse(id, hjaelp, fejl)}
        className={`${INPUT_KLASSER} border-kant`}
        onChange={(e) => {
          const ny = e.target.value;
          const gyldig = ny === '' || (erGyldigDato(ny) && ny >= min && ny <= maks);
          setUgyldig(!gyldig);
          if (gyldig) onChange(ny === '' ? null : ny);
        }}
      />
    </Ramme>
  );
}
