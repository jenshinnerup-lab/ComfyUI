import { useEffect, useState } from 'react';
import type { BrugerInput } from '../lib/ferieRegler';
import { LAGER_NOEGLE, laesInput } from '../lib/lager';

function hent(): BrugerInput {
  try {
    return laesInput(localStorage.getItem(LAGER_NOEGLE));
  } catch {
    // localStorage kan være slået fra. Så virker appen bare uden at huske.
    return laesInput(null);
  }
}

/** Brugerens input, gemt i browseren. */
export function useGemtInput() {
  const [input, setInput] = useState(hent);

  useEffect(() => {
    try {
      localStorage.setItem(LAGER_NOEGLE, JSON.stringify(input));
    } catch {
      // Se hent().
    }
  }, [input]);

  return [input, setInput] as const;
}
