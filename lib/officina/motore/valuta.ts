/* Dagli esiti delle prove al verdetto per l'allievo: promosso o no, e l'hint da mostrare.
 * L'hint è l'errore fatto, in una frase (messaggi.ts): non i consigli. La prima prova è
 * quella che vede; se passa quella e cade su una nascosta, l'hint dice con quali valori:
 * il programma deve funzionare per chiunque, non per i valori che ha davanti. Quei valori li
 * sceglie la correzione: il messaggio lo dice, altrimenti l'allievo li scrive nel codice.
 * Modulo puro: lo usano il browser e il server. */
import { traduciErroreJs } from './erroriJs';
import { indizioColore, indizioConfronto, indizioErrore, indizioFunzioni, indizioLogica, indizioProprieta, indizioSenzaNumber, indizioSintassi } from './indizi';
import { messaggioControllo, messaggioErrore } from './messaggi';
import { eControllo, type Controllo, type EsitoControllo, type EsitoProva, type Prova, type Valutazione } from './tipi';

const ultimo = <T>(a: T[]): T | undefined => a[a.length - 1];

/** La nota scritta nel compito per un controllo fallito, con quello che c'è davvero: per il tutor. */
export function hintControllo(c: EsitoControllo): string {
  const attuale = c.attuale && c.attuale !== '' ? ` Adesso: «${c.attuale}».` : '';
  return `${c.hint}${attuale}`;
}

/** I controlli di una prova, nell'ordine: gli esiti dei controlli sono allineati a questi. */
const controlliDi = (prova: Prova): Controllo[] => prova.passi.filter(eControllo);

/**
 * Il testo è quello giusto ma con i numeri sbagliati: forse una casella dei numeri è letta senza
 * Number(). Si guardano le caselle in cui questa prova ha scritto un numero.
 */
function senzaNumber(esito: EsitoControllo, c: Controllo, prova: Prova, js: string): string | null {
  if (c.controlla !== 'testo' || c.uguale === undefined) return null;
  const NUMERO = /-?\d+(?:\.\d+)?/g;
  const attuale = esito.attuale ?? '';
  if (attuale === c.uguale || attuale.replace(NUMERO, '#') !== c.uguale.replace(NUMERO, '#')) return null;
  const id = prova.passi.flatMap((p) => (!eControllo(p) && p.fai === 'scrivi' && /^-?\d/.test(p.valore) && /^#[\w-]+$/.test(p.in) ? [p.in.slice(1)] : []));
  return indizioSenzaNumber(js, [...new Set(id)]);
}

/** L'hint di una prova fallita: prima gli errori della pagina, poi il primo controllo che non passa. */
export function hintProva(p: EsitoProva, prova: Prova, js?: string): string | null {
  if (p.tempoScaduto) return 'La pagina non risponde più: c\'è un ciclo che non finisce mai.';
  if (p.errori.length > 0) {
    // Con il codice dell'allievo si dà l'indizio che la pagina da sola non dà (indizi.ts).
    const indizio = js ? (indizioSintassi(js, p.errori[0]) ?? indizioErrore(js, p.errori[0])) : null;
    if (indizio) return `${indizio} (${p.errori[0].replace(/^Uncaught\s+/i, '').trim()})`;
    return messaggioErrore(p.errori[0], p);
  }
  const controlli = controlliDi(prova);
  const i = p.controlli.findIndex((c) => !c.ok);
  if (i === -1) return null;
  const c = controlli[i];
  if (!c) return hintControllo(p.controlli[i]);
  const messaggio = messaggioControllo(c, p.controlli[i]);
  const collegato = p.controlli[i].dopoClic?.collegato !== false;
  const colore = js && collegato && !p.controlli[i].mancante && c.controlla === 'stile' && /color/i.test(c.proprieta) ? indizioColore(js) : null;
  if (colore) return `${messaggio} ${colore}`;
  // La pagina non è come deve: se nel codice c'è un errore di quelli che non danno errore, lo si dice.
  const muto = js && collegato && !p.controlli[i].mancante ? (indizioConfronto(js) ?? indizioLogica(js) ?? indizioFunzioni(js) ?? indizioProprieta(js) ?? senzaNumber(p.controlli[i], c, prova, js)) : null;
  return muto ? `${messaggio} ${muto}` : messaggio;
}

/** In una fase senza indizi (le cacce al bug), quanti errori prima che la correzione dica dove guardare. */
export const ERRORI_SENZA_INDIZIO = 2;

/**
 * Per i primi errori di una fase senza indizi: solo quello che si vede dalla pagina, senza dire
 * dove guardare. Nemmeno l'errore JavaScript, che con un id sbagliato direbbe già quale. Trovare
 * la riga è il compito; l'hint vero arriva dopo ERRORI_SENZA_INDIZIO errori. `erroriPrima` sono
 * quelli già fatti in questa fase. Senza una prova fallita da raccontare non c'è niente da dire.
 */
export function soloSintomo(prove: Prova[], esiti: EsitoProva[], erroriPrima: number): string | null {
  const indice = esiti.findIndex((e) => !e.ok);
  const esito = esiti[indice];
  if (!esito || esito.tempoScaduto) return null;
  const nome = prove[indice]?.nome ?? esito.nome;
  const fallito = esito.controlli.find((c) => !c.ok);
  if (esito.errori.length === 0 && !fallito) return null;
  const visto =
    esito.errori.length > 0 || !fallito
      ? 'la pagina si ferma con un errore prima di arrivare in fondo.'
      : `doveva andare così: ${fallito.descrizione}.${fallito.attuale ? ` Adesso invece c'è «${fallito.attuale}».` : ''}`;
  const rimasti = ERRORI_SENZA_INDIZIO - erroriPrima;
  const quando = rimasti <= 1 ? 'Al prossimo errore' : `Fra ${rimasti} errori`;
  return `Non va ancora${nome ? ` (${nome})` : ''}: ${visto} Dove guardare lo cerchi tu: prova la pagina e segui il codice riga per riga. ${quando} arriva un indizio.`;
}

/**
 * La frase per chi potrebbe scrivere a mano un valore di una prova nascosta: c'è se il controllo
 * fallito si aspetta di rivedere un testo dato dalla correzione (al prompt o in una casella).
 * I numeri no: un numero nel risultato può essere un caso. Se il problema è un altro (un errore,
 * un pulsante scollegato, un elemento che non c'è) non si dice niente.
 */
function fraseValori(esito: EsitoProva, prova: Prova): string {
  if (esito.tempoScaduto || esito.errori.length > 0) return '';
  const i = esito.controlli.findIndex((c) => !c.ok);
  const fallito = esito.controlli[i];
  const controllo = controlliDi(prova)[i];
  if (!fallito || !controllo || fallito.mancante || (fallito.dopoClic && !fallito.dopoClic.collegato)) return '';
  const atteso = ('uguale' in controllo ? controllo.uguale : undefined) ?? ('contiene' in controllo ? controllo.contiene : undefined);
  if (!atteso) return '';

  const dati = prova.passi.flatMap((p) => {
    if (eControllo(p)) return [];
    if (p.fai === 'prompt') return p.risposte.map((valore) => ({ valore, daPrompt: true }));
    return p.fai === 'scrivi' ? [{ valore: p.valore, daPrompt: false }] : [];
  });
  const attesi = dati.filter((d) => /\p{L}/u.test(d.valore) && atteso.includes(d.valore));
  if (attesi.length === 0) return '';
  // Solo se la pagina dice la frase giusta con un altro valore al posto di quello della prova:
  // se la frase è un'altra, l'errore è altrove e il valore non c'entra.
  const pezzi = attesi.reduce((parti, d) => parti.flatMap((t) => t.split(d.valore)), [atteso]);
  const attuale = fallito.attuale ?? '';
  let da = 0;
  for (const pezzo of pezzi) {
    const qui = attuale.indexOf(pezzo, da);
    if (qui === -1) return '';
    da = qui + pezzo.length;
  }
  if (!attuale.startsWith(pezzi[0]) || !attuale.endsWith(pezzi[pezzi.length - 1])) return '';

  const nomi = attesi.map((d) => `«${d.valore}»`);
  const daPrompt = attesi.every((d) => d.daPrompt);
  if (nomi.length === 1) return ` ${nomi[0]} non va scritto nel codice: deve arrivare ${daPrompt ? 'dalla risposta al prompt' : 'dalla casella'}.`;
  return ` ${nomi.slice(0, -1).join(', ')} e ${nomi[nomi.length - 1]} non vanno scritti nel codice: devono arrivare ${daPrompt ? 'dalle risposte al prompt' : 'dalle caselle'}.`;
}

/**
 * Il verdetto. Gli esiti arrivano nell'ordine delle prove; se mancano (l'esecutore si è
 * fermato prima) la fase non è promossa. Il codice dell'allievo, se c'è, serve solo agli indizi.
 */
export function valuta(prove: Prova[], esiti: EsitoProva[], js?: string): Valutazione {
  const completi = esiti.length === prove.length && esiti.every((e) => e.ok);
  if (completi) return { promosso: true, hint: null, prove: esiti };

  const indice = esiti.findIndex((e) => !e.ok);
  if (indice === -1) {
    return { promosso: false, hint: 'La verifica non è arrivata in fondo: riprova fra un momento.', prove: esiti };
  }
  const esito = esiti[indice];
  const hint = hintProva(esito, prove[indice], js) ?? 'Qualcosa non torna: rileggi la consegna.';
  if (indice === 0) return { promosso: false, hint, prove: esiti };

  // Prova nascosta: la mostrata passa, questa no. Si dicono i valori, perché è il punto.
  const nome = prove[indice].nome ?? esito.nome;
  const introduzione = `Con i valori che vedi funziona, ma la correzione prova la pagina anche da sola${nome ? ` e non va: ${nome}.` : ', con altri valori, e non va.'}`;
  return { promosso: false, hint: `${introduzione} ${hint}${fraseValori(esito, prove[indice])}`, prove: esiti };
}

/** Gli errori di un esito, tradotti: per la checklist e per il tutor. */
export function erroriTradotti(p: EsitoProva): string[] {
  return p.errori.map((e) => (p.idMancanti?.length ? messaggioErrore(e, p) : traduciErroreJs(e)));
}

export { ultimo };
