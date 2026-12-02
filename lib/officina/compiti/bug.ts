/* La caccia al bug: il quarto compito di una lezione, facoltativo, dopo la sfida. Il codice è
 * già scritto e ha tre guasti; ogni fase è la segnalazione di chi usa la pagina («premo e non
 * succede niente») e si passa riparando quel guasto. Il guasto di ogni fase esce dal seme fra
 * due o tre varianti, così il vicino di banco non ha lo stesso errore nella stessa riga.
 *
 * Le prove di una fase guardano solo quello che il suo guasto rompe: devono passare anche con i
 * guasti delle fasi dopo ancora nel codice, e non passare finché il suo c'è (compiti.test.ts). */
import type { Fase } from '../motore/tipi';
import { REGOLE } from './tipi';

/** Un guasto: il pezzo giusto del codice (ci sta una volta sola) e quello rotto che lo sostituisce. */
export interface Guasto {
  giusto: string;
  rotto: string;
  /** Il sintomo di questo guasto, con le parole di chi usa la pagina: quando le varianti di una fase si vedono in modo diverso. */
  sintomo?: string;
}

/** Il codice con questi guasti dentro. */
export function rompi(codice: string, guasti: readonly Guasto[]): string {
  return guasti.reduce((js, g) => {
    if (js.split(g.giusto).length !== 2) throw new Error(`Caccia al bug: «${g.giusto}» deve stare nel codice una volta sola`);
    return js.replace(g.giusto, () => g.rotto);
  }, codice);
}

/** Dal codice giusto e dai tre guasti (uno per fase): il codice da cui si parte e le soluzioni fase per fase. */
export function officinaRotta(codice: string, guasti: readonly Guasto[]): { codiceIniziale: string; soluzioni: string[] } {
  return {
    codiceIniziale: `// Questo codice ha ${guasti.length} errori: trovali e correggili, uno per fase.\n${rompi(codice, guasti)}\n`,
    soluzioni: guasti.map((_, i) => rompi(codice, guasti.slice(i + 1))),
  };
}

/** L'inizio della consegna di ogni fase: la segnalazione di chi usa la pagina. */
export function segnalazione(numero: number, chi: string, parole: string): string {
  const come =
    numero === 1
      ? 'Il codice è già scritto, ma dentro ci sono **tre errori**. Cerca il primo: leggi il codice riga per riga e confrontalo con la scheda. Correggi solo quello che serve, senza riscrivere tutto.'
      : `${numero === 2 ? 'Il primo errore non era il solo' : 'Resta un ultimo errore'}. Cerca quello che spiega questa segnalazione e correggilo: il resto deve continuare a funzionare. Se l'avevi già corretto strada facendo, consegna così com'è.`;
  return `🐞 **Segnalazione ${numero} di 3.** ${chi} scrive: «${parole}»\n${come}`;
}

/** La regola per il giudice: il codice è dato, vale qualunque riparazione che lo lasci com'era. */
const REGOLA_BUG = `È una caccia al bug: il codice era già scritto e l'allievo corregge gli errori che ci sono dentro. Vale qualunque correzione che faccia funzionare la pagina lasciando il codice com'era, anche se altri errori (quelli delle fasi dopo) ci sono ancora. Non vale cancellare tutto e scrivere a mano i risultati. ${REGOLE.treGesti}`;

/** Quello che hanno in comune le fasi di una caccia al bug: la regola, e niente indizi presi dal codice (direbbero la riga del guasto). */
export const FASE_BUG: Pick<Fase, 'regola' | 'senzaIndizi'> = { regola: REGOLA_BUG, senzaIndizi: true };
