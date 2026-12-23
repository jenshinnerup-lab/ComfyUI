import type { Dato } from '../../lib/datoUtils';
import {
  type BrugerInput,
  DAGE_PR_FERIEAAR,
  type FerieStatus,
  SENESTE_DATO,
  TIDLIGSTE_DATO,
} from '../../lib/ferieRegler';
import { formatDato } from '../../lib/format';
import { DatoFelt, TalFelt } from '../ui/Felt';
import { SektorValg } from '../ui/SektorValg';

/** Rummer ferie på forskud og overført ferie ud over årets egne dage. */
const MAKS_FERIEDAGE = DAGE_PR_FERIEAAR * 2;
const MAKS_FERIEFRIDAGE = 30;

interface Props {
  input: BrugerInput;
  status: FerieStatus;
  simuleretDato: Dato | null;
  onInput: (dele: Partial<BrugerInput>) => void;
  onSimuleretDato: (dato: Dato | null) => void;
  onNulstil: () => void;
}

export function BeregnerForm({ input, status, simuleretDato, onInput, onSimuleretDato, onNulstil }: Props) {
  const { feriefridage, ferieaar } = status;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
      <h2 className="text-xl font-bold">Dine oplysninger</h2>

      <SektorValg vaerdi={input.sektor} onChange={(sektor) => onInput({ sektor })} />

      <DatoFelt
        label="Hvornår blev du ansat?"
        hjaelp={`Lad feltet stå tomt, hvis det var før ${formatDato(status.tidligsteRelevanteDato)}.`}
        vaerdi={input.ansaettelsesdato}
        min="1950-01-01"
        maks={SENESTE_DATO}
        onChange={(ansaettelsesdato) => onInput({ ansaettelsesdato })}
      />

      {ferieaar.map(({ ferieaar: f, afholdt }, i) => (
        <TalFelt
          key={f.noegle}
          label={`Feriedage, du har holdt fra ${f.navn}`}
          hjaelp={
            i === 0 && ferieaar.length > 1
              ? 'Ferie, du har holdt siden 1. september, tages normalt fra det ældste ferieår først.'
              : `Ferie optjent fra ${formatDato(f.start)}. En hel uge tæller 5 dage, også på deltid.`
          }
          vaerdi={afholdt}
          maks={MAKS_FERIEDAGE}
          onChange={(n) => onInput({ afholdteFeriedage: { ...input.afholdteFeriedage, [f.noegle]: n } })}
        />
      ))}

      <TalFelt
        label="Feriefridage om året"
        hjaelp="Kaldes også 6. ferieuge eller særlige feriedage. Lad feltet stå tomt, hvis du ikke har nogen."
        vaerdi={input.feriefridagePrAar}
        maks={MAKS_FERIEFRIDAGE}
        onChange={(feriefridagePrAar) => onInput({ feriefridagePrAar })}
      />

      {input.feriefridagePrAar > 0 && (
        <TalFelt
          key={feriefridage.noegle}
          label="Feriefridage, du har holdt"
          hjaelp={
            feriefridage.start !== null
              ? `Tæl fra ${formatDato(feriefridage.start)}, hvor perioden begyndte.`
              : 'Tæl dem, du har holdt i den periode, din aftale gælder for.'
          }
          vaerdi={feriefridage.afholdt}
          maks={MAKS_FERIEFRIDAGE}
          onChange={(n) => onInput({ afholdteFeriefridage: { ...input.afholdteFeriefridage, [feriefridage.noegle]: n } })}
        />
      )}

      {input.feriefridagePrAar > 0 && input.sektor === 'privat' && (
        <DatoFelt
          label="Hvornår skal feriefridagene være brugt?"
          hjaelp="Datoen står i din overenskomst eller kontrakt. Du kan lade feltet stå tomt."
          vaerdi={input.feriefridageUdloeb}
          min={TIDLIGSTE_DATO}
          maks={SENESTE_DATO}
          onChange={(feriefridageUdloeb) => onInput({ feriefridageUdloeb })}
        />
      )}

      <div className="border-t border-streg pt-6">
        <DatoFelt
          label="Se din ferie på en anden dato"
          hjaelp="Vælg en dato for at se, hvor mange dage du har til den tid. Tomt felt er i dag."
          vaerdi={simuleretDato}
          min={TIDLIGSTE_DATO}
          maks={SENESTE_DATO}
          onChange={onSimuleretDato}
        />
      </div>

      <button
        type="button"
        onClick={onNulstil}
        className="h-11 cursor-pointer rounded-md font-semibold text-hav underline underline-offset-4"
      >
        Ryd alle felter
      </button>
    </form>
  );
}
