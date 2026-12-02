/* La verifica completa di una consegna, come la fa il server: prima il correttore in jsdom
 * (la pagina fa la cosa giusta?), poi i conti sul testo del codice (struttura.ts), infine,
 * solo se promossa, il giudice (è scritta come chiede la fase?). È qui perché il giudice è
 * lento e può fallire: si chiama FUORI dalle transazioni Firestore. */
import 'server-only';
import { giudica } from '../giudiceClient';
import { hintGiudice } from '../giudice';
import { eseguiProveServer } from './esecutoreServer';
import { fattiJs } from './fatti';
import { controlloStruttura } from './struttura';
import type { Fase, Sorgente, Valutazione } from './tipi';
import { ERRORI_SENZA_INDIZIO, soloSintomo, valuta } from './valuta';

/** `erroriFase`: gli errori già fatti in questa fase. Nelle fasi senza indizi i primi dicono solo che cosa non va. */
export async function verificaConsegna(fase: Fase, sorgente: Sorgente, erroriFase = 0): Promise<Valutazione> {
  const esiti = eseguiProveServer(sorgente, fase.prove);
  const valutazione = valuta(fase.prove, esiti, fase.senzaIndizi ? undefined : sorgente.js);
  if (!valutazione.promosso) {
    const sintomo = fase.senzaIndizi && erroriFase < ERRORI_SENZA_INDIZIO ? soloSintomo(fase.prove, esiti, erroriFase) : null;
    return sintomo ? { ...valutazione, hint: sintomo } : valutazione;
  }
  const struttura = controlloStruttura(fase, sorgente.js);
  if (struttura) return { ...valutazione, promosso: false, hint: struttura, giudizio: { esito: 'CONTROLLO', motivo: struttura } };
  if (!fase.regola) return valutazione;

  const verdetto = await giudica({ consegna: fase.consegna, regola: fase.regola, codice: sorgente.js, fatti: fattiJs(sorgente.js) });
  if (verdetto.genuino) return { ...valutazione, giudizio: { esito: verdetto.guasto ? 'GUASTO' : 'OK' } };
  return { ...valutazione, promosso: false, hint: hintGiudice(verdetto.motivo, sorgente.js), giudizio: { esito: 'NO', motivo: verdetto.motivo } };
}
