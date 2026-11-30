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
  const codice = spogliaConRighe(js);
  for (const { testo, riga } of condizioni(codice)) {
    if (/=>/.test(testo)) return `Riga ${riga}: nell'if hai scritto =>, ma «maggiore o uguale» si scrive >=.`;
    if (/(?<![=!<>])=(?![=>])/.test(testo)) return `Riga ${riga}: nelle tonde dell'if c'è un = solo, che assegna invece di confrontare. Per confrontare si usa ===.`;
  }
  const nelReturn = codice.match(/\breturn\b[^;\n]*[^=!<>\n]=(?![=>])/);
  if (nelReturn && nelReturn.index !== undefined) {
    return `Riga ${rigaDi(codice, nelReturn.index)}: nel return c'è un = solo, che assegna invece di confrontare. Per confrontare si usa ===.`;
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
  const finto = conTesti.match(/(?:===|!==|==|!=)\s*["'](true|false|ok|annulla)["']/i) ?? conTesti.match(/\breturn\s*["'](true|false)["']/i);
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
  if (/Invalid left-hand side in assignment/.test(errore)) return indizioConfronto(js);
  if (!/SyntaxError/.test(errore)) return null;
  const codice = spogliaConRighe(js);
  const funzione = indizioScritturaFunzione(codice, errore);
  if (funzione) return funzione;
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
  // Anche il colore restituito da una funzione con return: finisce nello stile lo stesso.
  const m = senzaCommenti.match(/(?:\.style\.\w+\s*=|\breturn)\s*["'`]\s*([A-Za-zàèéìòù]+)\s*["'`]/g) ?? [];
  for (const assegnazione of m) {
    const scritto = assegnazione.match(/["'`]\s*([A-Za-zàèéìòù]+)\s*["'`]/)?.[1] ?? '';
    const inglese = COLORI_ITALIANI[scritto.toLowerCase()];
    if (inglese) return `Nel codice hai scritto «${scritto}»: il browser conosce i nomi dei colori solo in inglese (${inglese}), e un nome che non conosce lo ignora.`;
  }
  return null;
}

/* ------------------------------------------------------------- le funzioni */

type Funzione = { nome: string; parametri: string[]; corpo: string; riga: number };

/** Le funzioni dichiarate con function: nome, parametri, corpo (le graffe si contano) e riga. */
function funzioni(codice: string): Funzione[] {
  const trovate: Funzione[] = [];
  const re = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(codice))) {
    let aperte = 1;
    let i = re.lastIndex;
    while (i < codice.length && aperte > 0) {
      if (codice[i] === '{') aperte++;
      else if (codice[i] === '}') aperte--;
      i++;
    }
    trovate.push({
      nome: m[1],
      parametri: m[2].split(',').map((p) => p.trim()).filter(Boolean),
      corpo: codice.slice(re.lastIndex, i),
      riga: rigaDi(codice, m.index),
    });
  }
  return trovate;
}

const DUE_FUNZIONI = (f: Funzione) => `Riga ${f.riga}: ci sono due funzioni che si chiamano «${f.nome}», e la seconda prende il posto della prima. Ogni funzione ha il suo nome.`;
const doppione = (tutte: Funzione[]) => tutte.find((f, i) => tutte.findIndex((g) => g.nome === f.nome) < i);

/** Gli errori di scrittura tipici di function e return, che il browser chiama in tanti modi diversi. */
function indizioScritturaFunzione(codice: string, errore: string): string | null {
  const qui = (m: RegExpMatchArray | null, frase: string) => (m && m.index !== undefined ? `Riga ${rigaDi(codice, m.index)}: ${frase}` : null);
  const tonde = /\bfunction\s+[A-Za-z_$][\w$]*\s*\(([^)\n]*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = tonde.exec(codice))) {
    const dentro = m[1];
    if (/["']/.test(dentro)) return qui(m, 'fra le tonde di function vanno i nomi dei parametri, senza virgolette: sono variabili che ricevono i valori.');
    if (/\b(?:let|const|var)\b/.test(dentro)) return qui(m, 'i parametri si scrivono senza let: fra le tonde di function basta il nome.');
    if (/[\w$]\s+[\w$]/.test(dentro)) return qui(m, 'i parametri si separano con la virgola: function nome(primo, secondo).');
  }
  if (/Function statements require a function name/.test(errore)) return qui(codice.match(/\bfunction\s*\(/), 'dopo function ci vuole il nome della funzione, prima delle tonde.');
  const maiuscolo = codice.match(/\b(?:Return|RETURN)\b/);
  if (maiuscolo) return qui(maiuscolo, 'return si scrive tutto minuscolo.');
  const uguale = codice.match(/\breturn\s*=(?!=)/);
  if (uguale) return qui(uguale, 'dopo return va subito il valore da restituire, senza =.');
  const doppia = errore.match(/Identifier '([^']+)' has already been declared/);
  if (doppia && funzioni(codice).some((f) => f.nome === doppia[1])) {
    return `«${doppia[1]}» è già il nome di una funzione: una variabile non può chiamarsi come una funzione. Cambia il nome alla variabile.`;
  }
  return null;
}

/**
 * Per un errore che non è di scrittura: la variabile chiamata come la funzione, la variabile
 * usata fuori dalle graffe dove è nata, due funzioni con lo stesso nome.
 */
export function indizioErrore(js: string, errore: string): string | null {
  const codice = spogliaConRighe(js);
  const tutte = funzioni(codice);
  const doppia = doppione(tutte);
  if (doppia) return DUE_FUNZIONI(doppia);
  const prima = errore.match(/Cannot access '([^']+)' before initialization/);
  if (prima && tutte.some((f) => f.nome === prima[1])) {
    return `«${prima[1]}» è già il nome di una funzione: se chiami così anche la variabile, la variabile nasconde la funzione. Dai alla variabile un altro nome, per esempio let risultato = ${prima[1]}(…).`;
  }
  const manca = errore.match(/(?:ReferenceError:\s+)?([A-Za-z_$][\w$]*) is not defined/);
  if (manca) {
    const nome = manca[1];
    const dichiarata = new RegExp(`\\b(?:let|const|var)\\s+${nome}\\b`).test(codice) || tutte.some((f) => f.parametri.includes(nome));
    if (dichiarata) {
      const riga = errore.match(/line (\d+)/);
      return `«${nome}» esiste solo dentro la funzione, o dentro le graffe, in cui è dichiarata: ${riga ? `alla riga ${riga[1]}` : 'qui'} non si vede. Se serve a un'altra funzione, passala fra le tonde quando la chiami.`;
    }
  }
  return null;
}

/**
 * Gli errori con le funzioni che non danno errore ma sbagliano il risultato: il return che manca,
 * la funzione scritta senza tonde, la funzione di calcolo collegata al pulsante, le righe dopo il
 * return, la chiamata finita fra virgolette.
 */
export function indizioFunzioni(js: string): string | null {
  const codice = spogliaConRighe(js);
  const tutte = funzioni(codice);
  if (tutte.length === 0) return null;
  const qui = (indice: number, frase: string) => `Riga ${rigaDi(codice, indice)}: ${frase}`;

  const doppia = doppione(tutte);
  if (doppia) return DUE_FUNZIONI(doppia);

  // Le stringhe sono già ridotte a "": il "click" di addEventListener è una coppia di virgolette.
  const collegate = /addEventListener\(\s*(?:""|'')\s*,\s*([A-Za-z_$][\w$]*)\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = collegate.exec(codice))) {
    const nome = m[1];
    const f = tutte.find((x) => x.nome === nome);
    if (f && f.parametri.length > 0) {
      return qui(m.index, `al pulsante hai collegato «${f.nome}», che ha ${f.parametri.length === 1 ? 'un parametro' : 'dei parametri'} fra le tonde. Al clic il browser ci mette dentro il clic, non un numero. Al pulsante si collega una funzione senza parametri, che legge le caselle e poi chiama le altre.`);
    }
  }

  // Per i controlli sui nomi usati male si tolgono le dichiarazioni e i collegamenti ai pulsanti.
  const spazi = (t: string) => t.replace(/[^\n]/g, ' ');
  const uso = codice.replace(/\bfunction\s+[A-Za-z_$][\w$]*/g, spazi).replace(/addEventListener\([^)\n]*\)/g, spazi);
  for (const f of tutte) {
    const elemento = uso.match(new RegExp(`(?<![\\w$.])${f.nome}\\.(?:innerHTML|textContent|value|style)\\b`));
    if (elemento && elemento.index !== undefined) {
      return qui(elemento.index, `«${f.nome}» nel tuo codice è la funzione, non un elemento della pagina. L'elemento si prende con document.getElementById("${f.nome}").`);
    }
  }
  for (const f of tutte) {
    const usata = new RegExp(`[=+\\-*/(,!]\\s*${f.nome}\\s*\\(|\\breturn\\s+${f.nome}\\s*\\(`).test(uso);
    if (usata && !/\breturn\b/.test(f.corpo)) {
      return `Riga ${f.riga}: la funzione «${f.nome}» non ha il return. Senza return non restituisce niente, e chi la chiama riceve undefined.`;
    }
    if (usata && /\breturn[ \t]*(?:;|\n)/.test(f.corpo)) {
      return `Riga ${f.riga}: nella funzione «${f.nome}» c'è un return senza niente dopo. Il valore da restituire va sulla stessa riga: un return da solo restituisce undefined.`;
    }
  }
  for (const f of tutte) {
    const nuda = uso.match(new RegExp(`(?<![\\w$.])${f.nome}\\b(?!\\s*[\\w$(.]|\\s*=(?!=))`));
    const nascosta = new RegExp(`\\b(?:let|const|var)\\s+${f.nome}\\b`).test(codice) || tutte.some((g) => g.parametri.includes(f.nome));
    if (nuda && nuda.index !== undefined && !nascosta) {
      return qui(nuda.index, `«${f.nome}» è scritta senza le tonde: così è la funzione stessa, non il suo risultato. Per chiamarla servono le tonde${f.parametri.length > 0 ? `, con dentro i valori: ${f.nome}(…)` : `: ${f.nome}()`}.`);
    }
  }
  for (const f of tutte) {
    const vuota = f.parametri.length > 0 ? uso.match(new RegExp(`(?<![\\w$.])${f.nome}\\s*\\(\\s*\\)`)) : null;
    if (vuota && vuota.index !== undefined) {
      return qui(vuota.index, `«${f.nome}()» è chiamata con le tonde vuote, ma la funzione aspetta ${f.parametri.length === 1 ? 'un valore' : `${f.parametri.length} valori`}: fra le tonde va quello che deve ricevere. Un parametro che non riceve niente vale undefined.`);
    }
  }
  const dopo = codice.match(/(?:^|\n)[ \t]*return\b[^\n]*\n(?:[ \t]*\n)*[ \t]*([^\s}])/);
  if (dopo && dopo.index !== undefined) {
    return qui(dopo.index + dopo[0].length - 1, 'questa riga viene dopo un return, e non verrà mai eseguita: return chiude la funzione. Quello che deve succedere va scritto prima del return.');
  }

  // La chiamata finita dentro le virgolette: qui serve il contenuto dei testi.
  const conTesti = js
    .replace(/\r\n?/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, spazi)
    .replace(/\/\/[^\n]*/g, ' ');
  // I testi si prendono uno per uno, dall'apertura alla chiusura: fra due testi c'è codice vero.
  const testi = /"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'/g;
  while ((m = testi.exec(conTesti))) {
    const contenuto = m[1] ?? m[2] ?? '';
    const f = tutte.find((x) => new RegExp(`(?<![\\w$])${x.nome}\\s*\\(`).test(contenuto));
    if (f) {
      return `Riga ${rigaDi(conTesti, m.index)}: «${f.nome}(…)» è dentro le virgolette, quindi è un pezzo di testo e non una chiamata. La chiamata va scritta fuori dalle virgolette.`;
    }
  }
  return null;
}

/**
 * Una casella dei numeri letta senza Number(): quello che arriva da .value è un testo, e il + lo
 * attacca. Si guardano solo le caselle in cui la prova ha scritto un numero.
 */
export function indizioSenzaNumber(js: string, idNumerici: string[]): string | null {
  const codice = js
    .replace(/\r\n?/g, '\n')
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, ' ');
  for (const id of idNumerici) {
    const cerca = `document\\.getElementById\\(\\s*["']${id}["']\\s*\\)`;
    const elemento = codice.match(new RegExp(`\\b([A-Za-z_$][\\w$]*)\\s*=\\s*${cerca}\\s*;`));
    const letture = new RegExp(`(Number\\(\\s*)?(?:${cerca}${elemento ? `|\\b${elemento[1]}` : ''})\\.value\\b`, 'g');
    let m: RegExpExecArray | null;
    while ((m = letture.exec(codice))) {
      if (m[1]) continue;
      const variabile = codice.slice(0, m.index).match(/\b([A-Za-z_$][\w$]*)\s*=\s*$/);
      if (variabile && new RegExp(`Number\\(\\s*${variabile[1]}\\s*\\)`).test(codice)) continue;
      return `Riga ${rigaDi(codice, m.index)}: la casella «${id}» è letta senza Number(). Quello che arriva da .value è un testo, e il + attacca i testi invece di sommarli.`;
    }
  }
  return null;
}
