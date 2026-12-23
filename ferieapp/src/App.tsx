import { useEffect, useState } from 'react';
import { AdvarselsListe } from './components/beregner/AdvarselsListe';
import { BeregnerForm } from './components/beregner/BeregnerForm';
import { FerieTidslinje } from './components/beregner/FerieTidslinje';
import { KanHoldesNu, Specifikation } from './components/beregner/ResultatPanel';
import { useGemtInput } from './hooks/useGemtInput';
import { type Dato, iDag } from './lib/datoUtils';
import { beregnFerieStatus } from './lib/ferieRegler';
import { STANDARD_INPUT } from './lib/lager';

/** Dags dato, også når fanen har stået åben hen over midnat. */
function useIDag(): Dato {
  const [dato, setDato] = useState(() => iDag());
  useEffect(() => {
    const opdater = () => setDato(iDag());
    document.addEventListener('visibilitychange', opdater);
    return () => document.removeEventListener('visibilitychange', opdater);
  }, []);
  return dato;
}

export function App() {
  const [input, setInput] = useGemtInput();
  const [simuleretDato, setSimuleretDato] = useState<Dato | null>(null);
  const [formNoegle, setFormNoegle] = useState(0);
  const dagsDato = useIDag();

  const status = beregnFerieStatus(input, simuleretDato ?? dagsDato);
  const erIDag = simuleretDato === null || simuleretDato === dagsDato;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 sm:mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Min ferie</h1>
        <p className="mt-1 max-w-prose text-daempet">
          Se, hvor meget ferie du kan holde, og hvad du skal nå inden 31. december.
        </p>
      </header>

      <main className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
        <div className="space-y-6">
          <KanHoldesNu status={status} erIDag={erIDag} />
          <AdvarselsListe advarsler={status.advarsler} />
        </div>

        <div id="oplysninger" className="scroll-mt-4 rounded-lg bg-flade p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BeregnerForm
            key={formNoegle}
            input={input}
            status={status}
            simuleretDato={simuleretDato}
            onInput={(dele) => setInput((foer) => ({ ...foer, ...dele }))}
            onSimuleretDato={setSimuleretDato}
            onNulstil={() => {
              setInput(STANDARD_INPUT);
              setSimuleretDato(null);
              setFormNoegle((n) => n + 1);
            }}
          />
        </div>

        <section className="space-y-8 rounded-lg bg-flade p-5">
          <h2 className="text-xl font-bold">Sådan er det regnet ud</h2>
          <FerieTidslinje status={status} erIDag={erIDag} />
          <Specifikation status={status} visFeriefridage={input.feriefridagePrAar > 0} />
        </section>
      </main>

      <footer className="mt-8 max-w-prose space-y-2 text-sm text-daempet">
        <p>
          Beregningen er vejledende og ikke juridisk rådgivning. Din overenskomst eller kontrakt kan give dig andre
          vilkår. Ferie, du har overført fra tidligere år, er ikke regnet med. Er du i tvivl, så spørg din arbejdsgiver
          eller fagforening.
        </p>
        <p>
          Dine tal bliver kun gemt i din egen browser. Læs mere om reglerne på{' '}
          <a
            className="font-semibold text-hav underline underline-offset-2"
            href="https://www.borger.dk/arbejde-dagpenge-ferie/Oversigt-ferie/Loenmodtager-og-ferie"
          >
            borger.dk
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
