import type { Advarsel } from '../../lib/ferieRegler';

const STIL: Record<Advarsel['niveau'], { navn: string; ikon: string; klasser: string }> = {
  roed: { navn: 'Haster', ikon: 'M12 7v6m0 3.5v.5M12 2.5 22 20.5H2Z', klasser: 'bg-[#fde6e2] text-[#7d1a12]' },
  gul: { navn: 'Husk', ikon: 'M12 7v5l3.5 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', klasser: 'bg-[#fff0c7] text-[#614100]' },
  groen: { navn: 'På plads', ikon: 'm7.5 12.5 3 3 6-7M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', klasser: 'bg-[#dcf1e2] text-[#134d2a]' },
  info: { navn: 'Godt at vide', ikon: 'M12 11v6m0-9.5V7M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', klasser: 'bg-hav-lys text-hav' },
};

export function AdvarselsListe({ advarsler }: { advarsler: Advarsel[] }) {
  return (
    <ul className="space-y-3">
      {advarsler.map((a) => {
        const stil = STIL[a.niveau];
        return (
          <li key={a.id} className={`rounded-lg px-4 py-3.5 ${stil.klasser}`}>
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={stil.ikon} />
              </svg>
              {stil.navn}
            </p>
            <h3 className="mt-1 text-lg leading-snug font-bold text-blaek">{a.titel}</h3>
            <p className="mt-1 text-blaek">{a.tekst}</p>
          </li>
        );
      })}
    </ul>
  );
}
