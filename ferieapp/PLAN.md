# Udviklingsplan: Dansk ferie- & feriefri-værktøj

> Plan for udarbejdelse af appen beskrevet i opgaveprompten ("Claude Code-prompt: Dansk ferie- & feriefri-værktøj").
> Status: **Fase 0-2 er bygget** (december 2026). Fase 3 (forklaringssektion) og resten af fase 4 mangler.
> Afsnittet "Ændret under byggeriet" nederst går forud for resten af planen.

---

## 1. Opsummering af forståelsen

Vi bygger et **offentligt, gratis, dansksproget web-værktøj** (ren frontend, ingen backend), der hjælper lønmodtagere i Danmark med at:

1. **Beregne** deres ferie- og feriefridags-situation: optjent ferie, hvad der kan afholdes nu (samtidighedsferie), restsaldo, og hvad der er i fare for at bortfalde 31. december.
2. **Forstå ferieloven** via en letlæselig forklaringssektion, der bygger på de samme regel-konstanter som beregneren (single source of truth).

Nøglekrav:

- **Stack:** React + Vite + TypeScript, Tailwind CSS, Vitest til tests.
- **Persistens:** Kun `localStorage` (versioneret nøgle `ferieapp:input:v1`). Ingen login, tracking eller eksterne kald — fuld offline-funktion efter load.
- **Arkitektur-krav:** Al ferielov-logik og alle konstanter samles i **ét rent, enhedstestbart modul** `src/lib/ferieRegler.ts` med kildehenvisninger og `// SIDST VERIFICERET: <dato>`-noter på hver regel.
- **UX:** Mobil-først, WCAG AA, dansk talformat (komma som decimaltegn), status-farver altid suppleret med ikon/tekst.
- **Tone:** Vejledende værktøj, ikke juridisk rådgivning — tydelig disclaimer.

## 2. Domæneregler (kilde-sandhed for v1)

Implementeres som konstanter/funktioner i `ferieRegler.ts`:

| Regel | Værdi |
|---|---|
| Ferieår (optjening) | 1. september – 31. august |
| Optjening | 2,08 feriedage pr. ansættelsesmåned → 25 dage/år |
| Samtidighedsferie | Optjent ferie kan afholdes måneden efter optjening |
| Ferieafholdelsesperiode | 1. september – 31. december året efter (16 mdr.) |
| Bortfald | Op til 4 uger (20 dage) bortfalder hvis ikke afholdt senest 31/12 (medmindre feriehindring) |
| 5. ferieuge | Kan overføres ved skriftlig aftale inden 31/12, eller udbetales |
| Hovedferie | Ret til 3 sammenhængende uger (15 dage) i perioden 1. maj – 30. september |
| Varsling | Hovedferie 3 mdr., restferie 1 md. (kan fraviges ved aftale) |
| Feriefridage (6. ferieuge) | Ikke lovbestemt; antal indtastes af bruger. Offentlig: optjenes i kalenderåret, afholdes 1/5–30/4 i de to følgende kalenderår. Privat: varierer pr. overenskomst — brugeren angiver selv antal og evt. bortfaldsdato |

Tvetydige detaljer implementeres med den mest udbredte fortolkning, markeres med kommentar i `ferieRegler.ts` og en kort note i UI'et.

## 3. Mappe- og komponentstruktur

```
ferieapp/
├── README.md                     # Hvad, hvordan køres, hvor opdateres reglerne
├── PLAN.md                       # Dette dokument
├── index.html
├── package.json
├── vite.config.ts                # Vite + Vitest-konfiguration
├── tsconfig.json
├── tailwind.config / postcss     # (eller Tailwind v4 via @tailwindcss/vite)
└── src/
    ├── main.tsx
    ├── App.tsx                   # Layout: header, beregner, forklaring, disclaimer/footer
    ├── lib/
    │   ├── ferieRegler.ts        # ⭐ AL regel-logik + konstanter (rene funktioner)
    │   ├── ferieRegler.test.ts   # Enhedstests (Vitest)
    │   ├── datoUtils.ts          # Små dato-hjælpere (måneder mellem datoer osv.)
    │   └── format.ts             # Dansk talformat (Intl.NumberFormat('da-DK'))
    ├── hooks/
    │   └── useLocalStorage.ts    # Versioneret persistens af input-objektet
    ├── components/
    │   ├── beregner/
    │   │   ├── BeregnerForm.tsx      # Alle inputfelter med inline-hjælp
    │   │   ├── ResultatPanel.tsx     # Live-output (saldo, kan-afholdes-nu m.m.)
    │   │   ├── AdvarselsListe.tsx    # Nudges: bortfald, hovedferie, 5. ferieuge
    │   │   └── FerieTidslinje.tsx    # Visuel tidslinje for ferieår + afholdelsesperiode
    │   ├── forklaring/
    │   │   ├── ForklaringSektion.tsx # "Sådan virker ferieloven"
    │   │   └── FaqAccordion.tsx      # Tilgængelig accordion (<details> el. ARIA)
    │   └── ui/
    │       ├── Felt.tsx              # Label + input + hjælpetekst + fejl
    │       ├── Toggle.tsx            # Privat/offentlig sektor-toggle
    │       └── StatusBadge.tsx       # Farve + ikon + tekst (grøn/gul/rød)
    └── styles/ (evt. index.css med Tailwind-direktiver)
```

## 4. Design af regel-modulet (`ferieRegler.ts`)

Rene funktioner uden DOM/React-afhængigheder. Skitseret API:

```ts
// Konstanter (alle med kildehenvisning + SIDST VERIFICERET-note)
export const OPTJENING_PR_MAANED = 2.08;        // Ferieloven § 5
export const DAGE_PR_FERIEAAR = 25;
export const BORTFALD_GRAENSE_DAGE = 20;        // 4 uger
// ... periode-konstanter for ferieår, afholdelsesperiode, hovedferieperiode

// Typer
export interface BrugerInput {
  ansaettelsesdato: string | null;   // null = ansat hele ferieåret
  sektor: 'privat' | 'offentlig';
  feriefridagePrAar: number;         // 0 hvis ingen
  afholdteFeriedage: number;
  afholdteFeriefridage: number;
  dagsDato: string;                  // default = i dag, kan simuleres
}

export interface FerieStatus {
  optjentTilDato: number;
  kanAfholdesNu: number;
  restFeriedage: number;
  restFeriefridage: number;
  iFareForBortfald: number;          // dage over 5.-ferieuge-grænsen ift. 31/12
  femteFerieuge: { dage: number; kanOverfoeres: boolean; frist: string };
  hovedferie: { muligt: boolean; dageTilRaadighed: number };
  advarsler: Advarsel[];             // strukturerede nudges til UI'et
}

// Kernefunktioner
export function beregnFerieaar(dagsDato: Date): { start: Date; slut: Date };
export function beregnAfholdelsesperiode(ferieaarStart: Date): { start: Date; slut: Date };
export function beregnOptjentFerie(ansaettelsesdato: Date | null, dagsDato: Date): number;
export function beregnFerieStatus(input: BrugerInput): FerieStatus;  // samlet facade
```

UI'et kalder kun `beregnFerieStatus` og læser konstanterne — ingen regel-logik i komponenter.

## 5. Datamodel & persistens

- Ét objekt under nøglen **`ferieapp:input:v1`** i `localStorage`.
- `useLocalStorage`-hooken validerer ved load (ugyldig/forældet data → defaults) og er forberedt til migrering ved `v2`.
- Ingen personoplysninger gemmes — kun tal og datoer til beregningen.

## 6. Byggetrin (faseplan)

Bygges trinvist med kørende tests efter hvert trin:

### Fase 0 — Projektopsætning
- Scaffold Vite + React + TypeScript i `ferieapp/`, tilføj Tailwind og Vitest.
- Strict TypeScript (`strict: true`, ingen `any` i regel-modulet).
- Verificér at `npm install`, `npm run dev` og `npm test` kører.

### Fase 1 — Regel-modul + tests (fundamentet)
- Implementér `ferieRegler.ts` med alle konstanter, typer og rene funktioner.
- Skriv enhedstests, inkl. kant-tilfælde:
  - Ansættelse midt i ferieåret (delvis optjening).
  - Ansættelsesdato før ferieårets start ("ansat hele ferieåret").
  - Årsskifte og 31/12-bortfaldsgrænsen (dagen før/på/efter).
  - Ferieårsskifte 31/8 → 1/9.
  - 5. ferieuge: præcis 20 vs. 21+ restdage.
  - Negative/tomme/ugyldige input håndteres pænt.
  - Offentlig vs. privat feriefridags-logik.
- **Definition of done:** Alle tests grønne; ingen UI-kode rørt endnu.

### Fase 2 — Beregner-UI ("Min ferie")
- `BeregnerForm` med alle inputfelter, fornuftige defaults og inline-hjælp.
- `ResultatPanel` med live-opdatering (ren afledning af state → `beregnFerieStatus`).
- `AdvarselsListe` med status-badges (farve + ikon + tekst).
- `FerieTidslinje`: simpel visuel linje med markører for "i dag", ferieårets slut og 31/12.
- `localStorage`-persistens kobles på.
- **Definition of done:** Beregneren virker live på mobilbredde; ingen konsolfejl.

### Fase 3 — Forklaringssektion + disclaimer
- "Sådan virker ferieloven" som korte afsnit + FAQ-accordion.
- Tal i teksten (2,08 / 25 / 16 mdr. osv.) hentes fra konstanterne i `ferieRegler.ts`.
- Nævn kort (uden beregning): ferietillæg min. 1 % / feriegodtgørelse 12,5 %, feriehindringer (barsel/sygdom), Store bededag afskaffet som helligdag fra 2024.
- Tydelig, venlig disclaimer: vejledende værktøj; tjek overenskomst/kontrakt/fagforening.

### Fase 4 — Finpudsning & kvalitet
- Tilgængelighed: tastaturnavigation, labels, fokus-styling, kontrast (WCAG AA), `aria-live` på resultatpanelet.
- Dansk talformat overalt via `format.ts`.
- Responsivt gennemsyn mobil → desktop.
- `README.md`: hvad værktøjet gør, hvordan det køres, og **hvor reglerne opdateres** ved lovændringer.
- Slutverifikation: `npm run dev` og `npm test` kører rent.

## 7. Uden for scope i v1

Login/backend/database, multi-bruger/HR-administration, eksport til løn-/HR-systemer, andre sprog end dansk, samt fuld beregning af feriedagpenge/barsel/sygdom (nævnes kun i forklaringen).

## 8. Åbne spørgsmål til afklaring (blokerer ikke fase 0–1)

1. **Placering:** Skal appen ligge i `ferieapp/` i dette repo (som planlagt her), eller i et selvstændigt repo? Dette repo er en ComfyUI-fork, så et separat repo kan være renere på sigt.
2. **Afholdte feriefridage:** Skal afholdte feriefridage indtastes separat fra afholdte feriedage (planen antager ja, for korrekt separat saldo)?
3. **Deltid:** Prompten siger optjeningen er ens for fuldtid/deltid — skal der vises en kort note om at en ferieuge altid koster 5 dage, eller skal deltid have et eget inputfelt? (Planen antager: kun en note, intet ekstra felt.)
4. **Privat bortfaldsdato for feriefridage:** Frivilligt datofelt med advarsel når datoen nærmer sig — er det tilstrækkeligt for v1? (Planen antager ja.)

## 9. Ændret under byggeriet

Reglerne er kontrolleret mod ferieloven (LBK nr. 152 af 20/02/2024), borger.dk, statens feriecirkulære og KL's vejledning den 23. december 2026. Det gav disse ændringer:

- **To ferieår ad gangen.** Fra 1. september til 31. december kan der holdes ferie fra både det gamle og det nye ferieår. Afholdte dage gemmes derfor pr. ferieår i stedet for som ét tal, og resultatet er en liste med ét eller to ferieår.
- **Fare for bortfald** er ubrugte dage inden for de første 20, ikke dagene over 20. Dage over 20 (5. ferieuge) kan overføres eller udbetales.
- **Et helt ferieår giver 25 dage**, selv om 12 × 2,08 er 24,96.
- **Ansættelse midt i en måned** giver 0,07 dag pr. dag, dog højst 2,08.
- **Feriefridage i det offentlige** optjenes måned for måned i kalenderåret før perioden 1. maj - 30. april.
- **Store bededag** blev afskaffet fra 2024, ikke 2026.
- `dagsDato` er et argument til `beregnFerieStatus` i stedet for en del af det gemte input, så en gammel dato aldrig bliver husket.

Ikke med i første version: ferie overført fra tidligere år og fratrædelse.
