/* I controlli sul testo del codice, per le fasi in cui la pagina funziona già e si chiede di
 * riordinare il codice (Lezione 4: «anche i pulsanti in una variabile») o di mettere un valore
 * in una costante. Il correttore non li vede, perché la pagina fa le stesse cose; un conto sul
 * codice sì, esatto e senza IA. Il messaggio dice l'errore fatto, come gli altri. Modulo puro. */
import { spoglia } from './fatti';
import type { Fase, Prova } from './tipi';

/** Una ricerca con getElementById: l'id e se sta dentro un blocco { } (una funzione, di solito). */
export interface Ricerca {
  id: string;
  dentro: boolean;
  /** Sta sotto la prima funzione dichiarata: in fondo al codice, non in alto. */
  sotto: boolean;
}

const RICERCA = /^getElementById\(\s*(["'`])([^"'`]*)\1\s*\)/;

/**
 * Le ricerche con getElementById, nell'ordine. Si scorre il codice tenendo il conto delle
 * graffe aperte, saltando stringhe e commenti: una ricerca con graffe aperte sta dentro una
 * funzione (o un if), una a zero sta in alto.
 */
export function ricercheGetElementById(js: string): Ricerca[] {
  return analizza(js).ricerche;
}

/** Quanti commenti ci sono nel codice (di una riga con // o su più righe), fuori dalle stringhe. */
export function contaCommenti(js: string): number {
  return analizza(js).commenti;
}

function analizza(js: string): { ricerche: Ricerca[]; commenti: number } {
  const ricerche: Ricerca[] = [];
  let commenti = 0;
  let profondita = 0;
  let funzioneVista = false;
  let i = 0;
  while (i < js.length) {
    const c = js[i];
    if (c === '/' && js[i + 1] === '/') {
      commenti += 1;
      const fine = js.indexOf('\n', i);
      i = fine === -1 ? js.length : fine;
    } else if (c === '/' && js[i + 1] === '*') {
      commenti += 1;
      const fine = js.indexOf('*/', i + 2);
      i = fine === -1 ? js.length : fine + 2;
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < js.length && js[j] !== c && !(c !== '`' && js[j] === '\n')) j += js[j] === '\\' ? 2 : 1;
      i = j + 1;
    } else if (c === '{') {
      profondita += 1;
      i += 1;
    } else if (c === '}') {
      profondita = Math.max(0, profondita - 1);
      i += 1;
    } else if (c === 'f' && profondita === 0 && /^function\b/.test(js.slice(i, i + 9)) && !/[\w$.]/.test(js[i - 1] ?? '')) {
      funzioneVista = true;
      i += 8;
    } else if (c === 'g' && js.startsWith('getElementById', i)) {
      const m = js.slice(i).match(RICERCA);
      if (m) {
        ricerche.push({ id: m[2], dentro: profondita > 0, sotto: funzioneVista });
        i += m[0].length;
      } else {
        i += 1;
      }
    } else {
      i += 1;
    }
  }
  return { ricerche, commenti };
}

/** Il codice senza i commenti, con le stringhe intatte (un «//» dentro le virgolette resta). */
export function senzaCommenti(js: string): string {
  let fuori = '';
  let i = 0;
  while (i < js.length) {
    const c = js[i];
    if (c === '/' && js[i + 1] === '/') {
      const fine = js.indexOf('\n', i);
      i = fine === -1 ? js.length : fine;
    } else if (c === '/' && js[i + 1] === '*') {
      const fine = js.indexOf('*/', i + 2);
      i = fine === -1 ? js.length : fine + 2;
      fuori += ' ';
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      while (j < js.length && js[j] !== c && !(c !== '`' && js[j] === '\n')) j += js[j] === '\\' ? 2 : 1;
      fuori += js.slice(i, j + 1);
      i = j + 1;
    } else {
      fuori += c;
      i += 1;
    }
  }
  return fuori;
}

/** Se il testo compare da solo fra virgolette (doppie, singole o apici inversi), commenti esclusi. */
export function traVirgolette(js: string, testo: string): boolean {
  const codice = senzaCommenti(js);
  return ['"', "'", '`'].some((q) => codice.includes(q + testo + q));
}

/** Quante volte il testo compare nel codice, commenti esclusi. */
export function volteNelCodice(js: string, testo: string): number {
  return testo === '' ? 0 : senzaCommenti(js).split(testo).length - 1;
}

const elenca = (voci: string[]) => (voci.length === 1 ? voci[0] : `${voci.slice(0, -1).join(', ')} e ${voci[voci.length - 1]}`);

/**
 * Gli elementi usati con il solo nome dell'id (totale.innerHTML = ...), senza getElementById e
 * senza una variabile: il browser lo lascia fare, ma il corso no, e fuori dall'Officina è un
 * codice che si rompe appena una variabile prende lo stesso nome. Si guardano solo gli id che
 * le prove toccano e che nel codice compaiono davvero come nome seguito dal punto.
 */
function senzaCercare(prove: Prova[], js: string): string | null {
  const cercati = new Set(ricercheGetElementById(js).map((r) => r.id));
  const codice = spoglia(js);
  const usati = idDelleProve(prove).filter((id) => {
    if (cercati.has(id)) return false;
    if (new RegExp(`(?:let|const|var)\\s+${id}(?![\\w$])`).test(codice)) return false;
    return new RegExp(`(?<![\\w$.])${id}\\s*\\.`).test(codice);
  });
  if (usati.length === 0) return null;
  const nomi = usati.map((id) => `«${id}»`);
  return `La pagina funziona, ma usi ${elenca(nomi)} senza ${usati.length === 1 ? 'cercarlo' : 'cercarli'} con getElementById: un elemento della pagina si prende sempre con document.getElementById("…"), anche se il browser a volte lo trova lo stesso.`;
}

/** Il messaggio per l'allievo se il codice non rispetta i controlli sul testo della fase; null se va bene. */
/** Gli id che le prove toccano (clic, caselle, controlli): sono gli elementi che il codice usa di sicuro. */
export function idDelleProve(prove: Prova[]): string[] {
  const id = new Set<string>();
  for (const prova of prove) {
    for (const p of prova.passi) {
      const selettore = 'su' in p ? p.su : 'in' in p ? p.in : 'di' in p ? p.di : '';
      if (/^#[\w-]+$/.test(selettore)) id.add(selettore.slice(1));
    }
  }
  return [...id];
}

export function controlloStruttura(fase: Pick<Fase, 'elementiInAlto' | 'almenoCommenti' | 'scrittoUnaVolta'> & { prove?: Prova[] }, js: string): string | null {
  if (fase.scrittoUnaVolta) {
    const { testo, cosa } = fase.scrittoUnaVolta;
    const volte = volteNelCodice(js, testo);
    if (volte > 1) {
      return `La pagina funziona, ma nel codice ${cosa} «${testo}» è scritto ${volte} volte: va scritto una volta sola, nella const, e nei messaggi si usa la costante.`;
    }
    // Nella costante va il solo valore, non la frase intera: «"Benvenuto da Pane e Fantasia, "» non vale.
    if (!traVirgolette(js, testo)) {
      return `La pagina funziona, ma nel codice non c'è ${cosa}, «${testo}», da solo fra virgolette: la costante contiene solo il nome, e il resto del messaggio si scrive fuori, unito con il +.`;
    }
  }
  if (fase.almenoCommenti) {
    const n = contaCommenti(js);
    if (n < fase.almenoCommenti) {
      const quanti = n === 0 ? "non c'è nessun commento" : n === 1 ? "c'è un commento solo" : `ci sono ${n} commenti`;
      return `Il programma funziona, ma nel codice ${quanti}: in questa fase ne servono almeno ${fase.almenoCommenti}.`;
    }
  }
  if (!fase.elementiInAlto) return senzaCercare(fase.prove ?? [], js);
  const ricerche = ricercheGetElementById(js);

  const conti = new Map<string, number>();
  for (const r of ricerche) conti.set(r.id, (conti.get(r.id) ?? 0) + 1);
  const ripetuti = [...conti].filter(([, n]) => n > 1);
  if (ripetuti.length > 0) {
    return `La pagina funziona, ma con getElementById cerchi ${elenca(ripetuti.map(([id, n]) => `«${id}» ${n} volte`))}: in questa fase ogni elemento si cerca una volta sola.`;
  }

  const dentro = [...new Set(ricerche.filter((r) => r.dentro).map((r) => `«${r.id}»`))];
  if (dentro.length > 0) {
    return `La pagina funziona, ma cerchi ${elenca(dentro)} con getElementById dentro una funzione: in questa fase gli elementi si cercano in alto, fuori dalle funzioni.`;
  }

  const sotto = ricerche.filter((r) => r.sotto).map((r) => `«${r.id}»`);
  if (sotto.length > 0) {
    return `La pagina funziona, ma cerchi ${elenca(sotto)} con getElementById sotto le funzioni: in questa fase gli elementi si cercano in alto, prima delle funzioni, ognuno nella sua variabile.`;
  }

  // Senza variabile la pagina funziona lo stesso: il browser dà a ogni elemento un nome uguale
  // al suo id. Ma non è quello che la fase chiede, e fuori da qui non ci si può contare.
  const mai = idDelleProve(fase.prove ?? []).filter((id) => !conti.has(id)).map((id) => `«${id}»`);
  if (mai.length > 0) {
    return `La pagina funziona, ma non cerchi mai ${elenca(mai)} con getElementById: in questa fase ogni elemento che usi si cerca una volta, in alto, e si mette in una variabile.`;
  }
  return null;
}
