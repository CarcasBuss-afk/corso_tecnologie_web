/* Gli indizi presi dal testo del codice, per gli errori in cui la pagina da sola dice poco:
 * «simbolo fuori posto» per un else con le tonde, «il colore è #222222» per chi ha scritto
 * "verde". Si guardano solo quando la prova è già fallita in quel modo: non sono regole, sono
 * la frase che un docente direbbe guardando lo schermo. Modulo puro. */

/** Via commenti e contenuto delle stringhe, tenendo gli a capo: i numeri di riga restano quelli dell'editor. */
function spogliaConRighe(js: string): string {
  const soloACapo = (m: string) => m.replace(/[^\n]/g, ' ');
  return js
    .replace(/\r\n?/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, soloACapo)
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\\n]|\\.)*'/g, "''")
    .replace(/`(?:[^`\\]|\\.)*`/g, soloACapo);
}

const rigaDi = (codice: string, indice: number) => codice.slice(0, indice).split('\n').length;

/** Gli errori di scrittura tipici di if / else, che il browser chiama tutti «Unexpected token». */
const SCRITTURA_IF: [RegExp, string][] = [
  [/\belse\s*\(/, "dopo else non ci vanno le tonde. La condizione si scrive solo dopo if o dopo else if: l'else da solo prende tutto quello che resta."],
  [/\bif\s*\{/, 'dopo if ci vuole la condizione fra tonde, prima della graffa: if (…) {.'],
  [/\bif\s+[^(\s]/, 'dopo if la condizione va scritta tutta fra tonde: if (…) {.'],
  [/\belseif\b|\belsif\b/, 'else if si scrive in due parole staccate.'],
  [/\bif\s*\([^)\n]*\)\s*;?\s*else\b/, "fra le tonde dell'if e l'else mancano le graffe con dentro le istruzioni."],
];

/** Le condizioni degli if, con la riga. Le tonde si contano: (a || b) && !(c) resta intera. */
function condizioni(codice: string): { testo: string; riga: number }[] {
  const trovate: { testo: string; riga: number }[] = [];
  const re = /\bif\s*\(/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(codice))) {
    let aperte = 1;
    let i = re.lastIndex;
    while (i < codice.length && aperte > 0 && codice[i] !== '{' && codice[i] !== '\n') {
      if (codice[i] === '(') aperte++;
      else if (codice[i] === ')') aperte--;
      i++;
    }
    trovate.push({ testo: codice.slice(re.lastIndex, aperte === 0 ? i - 1 : i), riga: rigaDi(codice, m.index) });
  }
  return trovate;
}

/** Un = solo dentro le tonde di un if (assegna, non confronta), o => al posto di >=: dove, e che cosa. */
export function indizioConfronto(js: string): string | null {
  for (const { testo, riga } of condizioni(spogliaConRighe(js))) {
    if (/=>/.test(testo)) return `Riga ${riga}: nell'if hai scritto =>, ma «maggiore o uguale» si scrive >=.`;
    if (/(?<![=!<>])=(?![=>])/.test(testo)) return `Riga ${riga}: nelle tonde dell'if c'è un = solo, che assegna invece di confrontare. Per confrontare si usa ===.`;
  }
  return null;
}

const CONFRONTO = '(?:===|!==|==|!=|>=|<=|<|>)';

/**
 * Gli errori con &&, || e ! che non danno errore ma sbagliano il risultato: due confronti in fila
 * (10 <= ora <= 22), un confronto a metà (eta < 13 || 65), il ! davanti a una variabile invece
 * che al confronto (!ora >= 17), true e false fra virgolette.
 */
export function indizioLogica(js: string): string | null {
  for (const { testo, riga } of condizioni(spogliaConRighe(js))) {
    if (new RegExp(`[\\w.]+\\s*(?:<=?|>=?)\\s*[\\w.]+\\s*(?:<=?|>=?)\\s*[\\w.]+`).test(testo)) {
      return `Riga ${riga}: due confronti in fila sulla stessa variabile non funzionano. Si scrivono due confronti interi, uniti da &&: il primo, poi &&, poi il secondo con la variabile ripetuta.`;
    }
    const parti = testo.split(/&&|\|\|/);
    if (parti.length > 1 && parti.some((p) => /^(?:\d+(?:\.\d+)?|""|'')$/.test(p.replace(/[\s()!]/g, '')))) {
      const operatore = testo.includes('||') ? '||' : '&&';
      return `Riga ${riga}: accanto a ${operatore} c'è un valore da solo, senza confronto. Ogni confronto va scritto per intero, con la variabile davanti anche la seconda volta.`;
    }
    const negata = testo.match(new RegExp(`!\\s*([A-Za-z_][\\w.]*)\\s*(${CONFRONTO})`));
    if (negata) {
      return `Riga ${riga}: il ! capovolge solo «${negata[1]}», non tutto il confronto. Metti il confronto fra tonde, !(${negata[1]} ${negata[2]} …), oppure scrivi il confronto contrario.`;
    }
  }
  // Qui serve il contenuto delle virgolette: si tolgono solo i commenti.
  const conTesti = js
    .replace(/\r\n?/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, ' ');
  const finto = conTesti.match(/(?:===|!==|==|!=)\s*["'](true|false|ok|annulla)["']/i);
  if (finto && finto.index !== undefined) {
    const riga = rigaDi(conTesti, finto.index);
    if (/^(?:true|false)$/i.test(finto[1])) return `Riga ${riga}: «${finto[1]}» fra virgolette è un testo, non il valore vero/falso. true e false si scrivono senza virgolette.`;
    return `Riga ${riga}: confirm non dà il testo del pulsante. Dà true con OK e false con Annulla, senza virgolette.`;
  }
  return null;
}

/** Le parole al posto dei simboli: «e» per &&, «oppure» per ||, «non» per !. */
const PAROLE_LOGICHE: Record<string, string> = { and: '&&', e: '&&', or: '||', o: '||', oppure: '||', not: '!', non: '!' };

/** Gli errori di scrittura tipici di &&, || e !, che il browser chiama «Unexpected token» o «Unexpected identifier». */
function indizioScritturaLogica(codice: string): string | null {
  const qui = (m: RegExpMatchArray | null, frase: string) => (m && m.index !== undefined ? `Riga ${rigaDi(codice, m.index)}: ${frase}` : null);
  const puntini = qui(codice.match(/\.\.\./), 'i tre puntini della consegna stanno al posto del codice che devi scrivere tu: vanno sostituiti.');
  if (puntini) return puntini;
  const staccato = codice.match(/\|\s+\||&\s+&/);
  if (staccato) return qui(staccato, `${staccato[0][0] === '|' ? '||' : '&&'} si scrive con i due simboli attaccati, senza spazio in mezzo.`);
  const fuori = codice.match(/\bif\s*\([^()\n]*\)\s*(&&|\|\|)/);
  if (fuori) return qui(fuori, `la condizione dell'if sta tutta dentro una sola coppia di tonde: if (… ${fuori[1]} …) {. Qui le tonde si chiudono prima di ${fuori[1]}.`);
  const aMeta = codice.match(new RegExp(`(&&|\\|\\|)\\s*${CONFRONTO}`));
  if (aMeta) return qui(aMeta, `dopo ${aMeta[1]} manca la variabile. Ogni confronto va scritto per intero, con la variabile davanti anche la seconda volta.`);
  const dietro = codice.match(/[\w)]\s*!\s*\)/);
  if (dietro) return qui(dietro, 'il ! si scrive davanti a quello che capovolge (!risposta), non dietro.');
  for (const { testo, riga } of condizioni(codice)) {
    const parola = testo.match(/[\w")]\s+(and|or|not|e|o|oppure|non)\s+[\w"!(]/i) ?? testo.match(/^\s*(not|non)\s+\w/i);
    if (parola) {
      const simbolo = PAROLE_LOGICHE[parola[1].toLowerCase()];
      return `Riga ${riga}: «${parola[1]}» in JavaScript si scrive ${simbolo}${simbolo === '!' ? ', attaccato davanti alla variabile' : ''}.`;
    }
  }
  return null;
}

/** Per un errore di sintassi: la riga e che cosa c'è di sbagliato, se è uno degli errori di scrittura tipici. */
export function indizioSintassi(js: string, errore: string): string | null {
  if (!/SyntaxError/.test(errore)) return null;
  const codice = spogliaConRighe(js);
  if (/Malformed arrow function/.test(errore)) return indizioConfronto(js);
  if (/Unexpected (?:token|identifier)/.test(errore)) {
    for (const [re, frase] of SCRITTURA_IF) {
      const m = codice.match(re);
      if (m && m.index !== undefined) return `Riga ${rigaDi(codice, m.index)}: ${frase}`;
    }
    const logica = indizioScritturaLogica(codice);
    if (logica) return logica;
    const minore = codice.match(/=</);
    if (minore && minore.index !== undefined) return `Riga ${rigaDi(codice, minore.index)}: «minore o uguale» si scrive <=, con il minore davanti.`;
  }
  if (/Invalid or unexpected token/.test(errore)) {
    const per = codice.match(/[×÷]/);
    if (per && per.index !== undefined) {
      return `Riga ${rigaDi(codice, per.index)}: ${per[0] === '×' ? 'la moltiplicazione si scrive con * (asterisco), non con ×' : 'la divisione si scrive con / (barra), non con ÷'}.`;
    }
  }
  if (/Invalid left-hand side in assignment/.test(errore)) return indizioConfronto(js);
  return null;
}

/** I nomi che il corso usa dopo il punto: scritti con le maiuscole sbagliate non danno errore, ma non fanno niente. */
const PROPRIETA_DEL_CORSO = ['innerHTML', 'textContent', 'value', 'style', 'color', 'backgroundColor', 'fontSize', 'classList'];

/** Per un controllo che trova la pagina com'era: una proprietà scritta con le maiuscole sbagliate (innerHtml). */
export function indizioProprieta(js: string): string | null {
  const codice = spogliaConRighe(js);
  const re = /\.([A-Za-z]+)\s*=(?!=)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(codice))) {
    const scritto = m[1];
    const giusto = PROPRIETA_DEL_CORSO.find((p) => p.toLowerCase() === scritto.toLowerCase() && p !== scritto);
    if (giusto) return `Riga ${rigaDi(codice, m.index)}: hai scritto «${scritto}», ma si scrive «${giusto}». JavaScript distingue maiuscole e minuscole, e un nome sbagliato qui non dà errore: semplicemente non fa niente.`;
  }
  return null;
}

/** I colori scritti in italiano: il browser non li conosce e lascia il colore di prima. */
const COLORI_ITALIANI: Record<string, string> = {
  verde: 'green',
  rosso: 'red',
  giallo: 'yellow',
  blu: 'blue',
  azzurro: 'lightblue',
  arancione: 'orange',
  arancio: 'orange',
  viola: 'purple',
  rosa: 'pink',
  nero: 'black',
  bianco: 'white',
  grigio: 'gray',
  marrone: 'brown',
};

/** Per un controllo su un colore: il nome italiano assegnato a uno stile nel codice, se c'è. */
export function indizioColore(js: string): string | null {
  const senzaCommenti = js.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const m = senzaCommenti.match(/\.style\.\w+\s*=\s*["'`]\s*([A-Za-zàèéìòù]+)\s*["'`]/g) ?? [];
  for (const assegnazione of m) {
    const scritto = assegnazione.match(/["'`]\s*([A-Za-zàèéìòù]+)\s*["'`]/)?.[1] ?? '';
    const inglese = COLORI_ITALIANI[scritto.toLowerCase()];
    if (inglese) return `Nel codice hai scritto «${scritto}»: il browser conosce i nomi dei colori solo in inglese (${inglese}), e un nome che non conosce lo ignora.`;
  }
  return null;
}
