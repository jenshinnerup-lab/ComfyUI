# Min ferie

Et dansk værktøj, der viser, hvor meget ferie du har optjent, hvad du kan holde nu, og hvad du skal bruge inden 31. december. Alt regnes ud i browseren. Der er ingen server, login eller sporing, og tallene gemmes kun i `localStorage`.

Mappen er selvstændig og bruger intet fra resten af repositoriet. Den kan flyttes til sit eget repository, som den er.

## Kom i gang

Kræver Node 22.12 eller nyere.

```bash
npm install
npm run dev      # udvikling
npm test         # tests
npm run build    # typetjek og færdigt site i dist/
```

`dist/` er statiske filer og kan ligge på et domæne eller i en undermappe.

## Når reglerne ændrer sig

Alle satser, datoer og beregninger ligger i `src/lib/ferieRegler.ts` med kilde og datoen for sidste kontrol. Ret dem der, ret `SIDST VERIFICERET`, og kør `npm test`. Komponenterne viser kun resultatet.

## Hvad der ikke er med

- Ferie overført fra tidligere år
- Fratrædelse og feriepenge i kroner
- Forklaringen af ferieloven (fase 3 i `PLAN.md`)

Beregningen er vejledende og ikke juridisk rådgivning.
