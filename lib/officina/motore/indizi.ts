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
  [/\belse\s+if\s*\{|\bif\s*\{/, 'dopo if ci vuole la condizione fra tonde, prima della graffa: if (…) {.'],
  [/\belseif\b|\belsif\b/, 'else if si scrive in due parole staccate.'],
  [/\bif\s*\([^)\n]*\)\s*;?\s*else\b/, "fra le tonde dell'if e l'else mancano le graffe con dentro le istruzioni."],
];

/** Un = solo dentro le tonde di un if (assegna, non confronta), o => al posto di >=: dove, e che cosa. */
export function indizioConfronto(js: string): string | null {
  const codice = spogliaConRighe(js);
  const re = /\bif\s*\(([^)\n]*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(codice))) {
    const riga = rigaDi(codice, m.index);
    if (/=>/.test(m[1])) return `Riga ${riga}: nell'if hai scritto =>, ma «maggiore o uguale» si scrive >=.`;
    if (/(?<![=!<>])=(?![=>])/.test(m[1])) return `Riga ${riga}: nelle tonde dell'if c'è un = solo, che assegna invece di confrontare. Per confrontare si usa ===.`;
  }
  return null;
}

/** Per un errore di sintassi: la riga e che cosa c'è di sbagliato, se è uno degli errori di scrittura tipici. */
export function indizioSintassi(js: string, errore: string): string | null {
  if (!/SyntaxError/.test(errore)) return null;
  const codice = spogliaConRighe(js);
  if (/Unexpected token/.test(errore)) {
    for (const [re, frase] of SCRITTURA_IF) {
      const m = codice.match(re);
      if (m && m.index !== undefined) return `Riga ${rigaDi(codice, m.index)}: ${frase}`;
    }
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
