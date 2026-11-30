/* Gli errori JavaScript del browser, tradotti in hint in italiano per un allievo di 14 anni.
 * Non si riscrive la riga: si dice che cosa guardare. Modulo puro. */

const RIGA = /(?:line|riga)\s+(\d+)/i;

/** I nomi che il corso usa: scritti con le maiuscole sbagliate («Console», «Alert») non esistono. */
const NOMI_DEL_CORSO = ['console', 'document', 'alert', 'prompt', 'confirm', 'Number', 'window'];

/** Il nome fra apici del simbolo che manca, se il messaggio lo contiene. */
function nome(messaggio: string, re: RegExp): string | null {
  const m = messaggio.match(re);
  return m ? m[1] : null;
}

/**
 * Da «Uncaught ReferenceError: salutta is not defined» a «"salutta" non esiste: controlla
 * come l'hai scritto…». Il messaggio originale resta in coda, fra parentesi, perché è quello
 * che vedono nella console di VS Code e devono imparare a leggerlo.
 */
export function traduciErroreJs(messaggio: string): string {
  const m = messaggio.replace(/^Uncaught\s+/i, '').replace(/^Script error\.?$/i, 'Errore nello script').trim();
  // I messaggi del correttore stesso (un'azione che non riesce) sono già in italiano.
  if (/^Non trovo /.test(m)) return `${m}: l'HTML della pagina è quello dato, non va cambiato.`;
  const originale = `(${m})`;

  let n: string | null;
  // Il tipo davanti è facoltativo: gli errori dentro le funzioni dei clic arrivano a volte senza
  // (jsdom scrive solo «nome is not defined»).
  if ((n = nome(m, /(?:ReferenceError:\s+)?(\S+) is not defined/))) {
    const giusto = NOMI_DEL_CORSO.find((g) => g.toLowerCase() === n!.toLowerCase() && g !== n);
    if (giusto) return `«${n}» non esiste: JavaScript distingue maiuscole e minuscole, si scrive «${giusto}». ${originale}`;
    return `«${n}» non esiste: se è un testo, va fra virgolette. Se è il nome di una variabile o di una funzione, controlla come l'hai scritto (maiuscole e minuscole contano) e se l'hai dichiarato con let prima di usarlo. ${originale}`;
  }
  // eta.innerHTML = ... quando «eta» è diventata il numero degli anni: due variabili con lo stesso nome.
  let su: RegExpMatchArray | null;
  if ((su = m.match(/Cannot create property '([^']+)' on (number|string|boolean) '([^']*)'/))) {
    const cosa = su[2] === 'number' ? 'un numero' : su[2] === 'string' ? 'un testo' : 'un vero/falso';
    return `Usi «${su[1]}» su ${cosa} («${su[3]}»), non su un elemento della pagina: forse due variabili hanno lo stesso nome, e quella con ${cosa} ha preso il posto di quella con l'elemento. Dai due nomi diversi. ${originale}`;
  }
  if (/Cannot (?:read|set) propert(?:y|ies) of undefined/.test(m)) {
    const prop = nome(m, /(?:reading|setting) '([^']+)'/);
    return `Chiedi ${prop ? `«${prop}»` : 'qualcosa'} a una cosa che non esiste (undefined): guarda che cosa c'è scritto prima del punto. Se è una variabile, forse contiene un numero o un testo e non un elemento della pagina. ${originale}`;
  }
  if (/Cannot (?:read|set) propert(?:y|ies) of null/.test(m) || /null is not an object/.test(m)) {
    const prop = nome(m, /reading '([^']+)'/) ?? nome(m, /setting '([^']+)'/) ?? nome(m, /evaluating '[^.]+\.([^'.]+)'/);
    return `getElementById non ha trovato l'elemento: l'id che hai scritto fra virgolette deve essere uguale a quello nell'HTML, lettera per lettera${prop ? ` (poi gli chiedi «${prop}», ma lui è null)` : ''}. ${originale}`;
  }
  if ((n = nome(m, /(?:TypeError:\s+)?(\S+) is not a function/))) {
    return `«${n}» non è una funzione: controlla il nome (è quello che hai dato con function?) e che ci siano le parentesi tonde solo dove servono. ${originale}`;
  }
  if (/SyntaxError/.test(m)) {
    if (/Unexpected end of input/.test(m)) return `Manca qualcosa alla fine: una graffa } o una parentesi ) che chiude. Conta le aperte e le chiuse. ${originale}`;
    // La riga è quella dove JavaScript si è fermato: l'errore è lì o poco sopra.
    const r = m.match(RIGA);
    const dove = r ? `Riga ${r[1]}. ` : '';
    if (/missing \) after argument list/.test(m)) return `${dove}Manca una parentesi tonda che chiude ) dopo gli argomenti di una funzione, oppure manca la virgola fra due valori dentro le tonde. ${originale}`;
    if (/Invalid or unexpected token/.test(m)) return `${dove}C'è un carattere che JavaScript non capisce: una virgoletta non chiusa, un apostrofo nel testo, un simbolo di troppo. ${originale}`;
    if (/Unexpected (?:string|number|template string)/.test(m)) return `${dove}Due pezzi attaccati senza niente in mezzo: fra un testo e una variabile ci vuole il +. ${originale}`;
    if (/Unexpected identifier/.test(m)) return `${dove}Due parole attaccate senza il simbolo che le lega: controlla punti, parentesi e virgolette nella riga. ${originale}`;
    if (/Unexpected token/.test(m)) return `${dove}C'è un simbolo fuori posto: una parentesi, una graffa o una virgola che non torna. ${originale}`;
    if (/has already been declared/.test(m)) {
      const doppia = nome(m, /Identifier '([^']+)'/);
      return `${dove}Hai dichiarato due volte ${doppia ? `«${doppia}»` : 'la stessa variabile'} con let: la seconda volta basta il nome, senza let. Se sono due cose diverse (un elemento della pagina e un numero, per esempio), dai due nomi diversi. ${originale}`;
    }
    return `${dove}Errore di scrittura nel codice: controlla parentesi, graffe e virgolette. ${originale}`;
  }
  if (/Assignment to constant variable/.test(m)) {
    return `Stai cambiando una variabile dichiarata con const: se deve cambiare, dichiarala con let. ${originale}`;
  }
  if ((n = nome(m, /Cannot access '([^']+)' before initialization/))) {
    return `Usi «${n}» prima della riga in cui la dichiari con let. Se fuori dalla funzione c'è già una «${n}» (un elemento della pagina, per esempio), quella dichiarata dentro la nasconde: dai due nomi diversi. Se invece «${n}» è anche il nome di una funzione che stai chiamando, cambia il nome alla variabile. ${originale}`;
  }
  if (/Failed to execute 'addEventListener'/.test(m)) {
    return `In addEventListener, dopo "click", ci va il nome della funzione così com'è: senza virgolette e senza tonde. ${originale}`;
  }
  if (/is not iterable|Cannot access .* before initialization/.test(m)) {
    return `Usi una variabile prima di averla dichiarata: sposta il let più in alto. Se la variabile si chiama come la funzione che stai chiamando (let media = media(...)), cambia il nome alla variabile. ${originale}`;
  }
  const riga = m.match(RIGA);
  return `La pagina ha dato un errore${riga ? ` alla riga ${riga[1]}` : ''}: ${m}`;
}
