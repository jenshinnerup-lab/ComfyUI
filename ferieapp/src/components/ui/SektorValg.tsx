import type { Sektor } from '../../lib/ferieRegler';

const VALG: { vaerdi: Sektor; navn: string }[] = [
  { vaerdi: 'privat', navn: 'Privat' },
  { vaerdi: 'offentlig', navn: 'Offentlig' },
];

export function SektorValg({ vaerdi, onChange }: { vaerdi: Sektor; onChange: (s: Sektor) => void }) {
  return (
    <fieldset>
      <legend className="font-semibold">Hvor arbejder du?</legend>
      <div className="mt-1.5 grid grid-cols-2 gap-2">
        {VALG.map((v) => (
          <label
            key={v.vaerdi}
            className="flex h-12 cursor-pointer items-center gap-2.5 rounded-md border border-kant px-3 has-checked:border-hav has-checked:bg-hav-lys has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-hav"
          >
            <input
              type="radio"
              name="sektor"
              className="size-4 accent-hav focus-visible:outline-none"
              checked={vaerdi === v.vaerdi}
              onChange={() => onChange(v.vaerdi)}
            />
            {v.navn}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
