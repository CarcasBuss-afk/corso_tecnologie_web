import { describe, expect, it } from 'vitest';
import { generaCompito, type CompitoId } from '../compiti/index';
import { eseguiProveServer } from './esecutoreServer';
import { controlloStruttura } from './struttura';
import { valuta } from './valuta';

/* Gli errori visti simulando gli allievi sui tre compiti della Lezione 9 (raddoppiatore,
 * magliette, pagella). Il seme 42 dà: raddoppiatore con doppio(29) e la tabellina del 9;
 * magliette a 10 € e 4 €, spedizione 4 € gratis da 100 €, codice TIFO10. */
const esito = (id: CompitoId, fase: number, js: string) => {
  const c = generaCompito(id, 42);
  const f = c.fasi[fase];
  const v = valuta(f.prove, eseguiProveServer({ ...c.pagina, js }, f.prove), js);
  return v.promosso ? controlloStruttura(f, js) : v.hint;
};
const soluzione = (id: CompitoId, fase: number) => generaCompito(id, 42).soluzioni[fase];
const cambia = (s: string, da: string | RegExp, a: string) => {
  const r = s.replace(da, a);
  if (r === s) throw new Error(`sostituzione a vuoto: ${da}`);
  return r;
};

const R1 = soluzione('raddoppiatore', 0);
const R2 = soluzione('raddoppiatore', 1);
const R3 = soluzione('raddoppiatore', 2);

describe('Lezione 9: il return', () => {
  it('manca il return: lo dice la console e lo dice il paragrafo', () => {
    expect(esito('raddoppiatore', 0, cambia(R1, 'return numero * 2;', 'numero * 2;'))).toBe(
      'Nella console c\'è «undefined», «undefined», ma manca la riga «10». «undefined» vuol dire che la funzione chiamata non ha restituito niente: controlla il return. Riga 1: la funzione «doppio» non ha il return. Senza return non restituisce niente, e chi la chiama riceve undefined.',
    );
    expect(esito('raddoppiatore', 1, cambia(R2, 'return numero * 2;', 'numero * 2;'))).toMatch(/Riga 1: la funzione «doppio» non ha il return\./);
  });

  it('il return da solo, con il valore sulla riga sotto', () => {
    expect(esito('raddoppiatore', 0, cambia(R1, 'return numero * 2;', 'return\n  numero * 2;'))).toMatch(/Riga 1: nella funzione «doppio» c'è un return senza niente dopo\./);
  });

  it('le righe dopo il return non vengono eseguite', () => {
    const js = 'function doppio(numero) {\n  return numero * 2;\n  console.log(doppio(5));\n  console.log(doppio(29));\n}';
    expect(esito('raddoppiatore', 0, js)).toMatch(/^Nella console non compare niente, .* Riga 3: questa riga viene dopo un return, e non verrà mai eseguita/);
  });

  it('Return maiuscolo, return con =, = solo nel return', () => {
    expect(esito('raddoppiatore', 0, cambia(R1, 'return', 'Return'))).toMatch(/^Riga 2: return si scrive tutto minuscolo\./);
    expect(esito('raddoppiatore', 0, cambia(R1, 'return numero', 'return = numero'))).toMatch(/^Riga 2: dopo return va subito il valore da restituire, senza =\./);
    const M5 = cambia(soluzione('magliette', 4), 'return codice === "TIFO10";', 'return codice = "TIFO10";');
    expect(esito('magliette', 4, M5)).toMatch(/Riga \d+: nel return c'è un = solo, che assegna invece di confrontare\./);
  });

  it('true fra virgolette e il colore in italiano, restituiti con return', () => {
    const P3 = cambia(soluzione('pagella', 2), '  return v >= 1 && v <= 10;', '  if (v >= 1 && v <= 10) {\n    return "true";\n  } else {\n    return "false";\n  }');
    expect(esito('pagella', 2, P3)).toMatch(/Riga \d+: «true» fra virgolette è un testo, non il valore vero\/falso\./);
    const P4 = cambia(cambia(soluzione('pagella', 3), 'return "red";', 'return "rosso";'), 'return "green";', 'return "verde";');
    expect(esito('pagella', 3, P4)).toMatch(/Nel codice hai scritto «rosso»: il browser conosce i nomi dei colori solo in inglese \(red\)/);
  });
});

describe('Lezione 9: chiamare la funzione', () => {
  it('senza le tonde', () => {
    expect(esito('raddoppiatore', 1, cambia(R2, 'doppio(n);', 'doppio;'))).toMatch(/Riga 7: «doppio» è scritta senza le tonde: così è la funzione stessa, non il suo risultato\. Per chiamarla servono le tonde, con dentro i valori: doppio\(…\)\.$/);
    const M5 = cambia(soluzione('magliette', 4), 'if (codiceValido(codice))', 'if (codiceValido)');
    expect(esito('magliette', 4, M5)).toMatch(/Riga \d+: «codiceValido» è scritta senza le tonde/);
    const M4 = cambia(soluzione('magliette', 3), 'totaleOrdine() / persone', 'totaleOrdine / persone');
    expect(esito('magliette', 3, M4)).toMatch(/Per chiamarla servono le tonde: totaleOrdine\(\)\.$/);
  });

  it('con le tonde vuote', () => {
    expect(esito('raddoppiatore', 1, cambia(R2, 'doppio(n);', 'doppio();'))).toMatch(/Riga 7: «doppio\(\)» è chiamata con le tonde vuote, ma la funzione aspetta un valore/);
  });

  it('fra virgolette: solo quando la chiamata è davvero dentro un testo', () => {
    expect(esito('raddoppiatore', 1, cambia(R2, '" è " + doppio(n);', '" è doppio(n)";'))).toMatch(/Riga 7: «doppio\(…\)» è dentro le virgolette, quindi è un pezzo di testo e non una chiamata\./);
    // "Spedizione: " + spedizione(merce) + " €" è giusto: la chiamata è fra due testi, non dentro.
    const M3 = cambia(soluzione('magliette', 2), 'merce >= 100', 'merce > 100');
    expect(esito('magliette', 2, M3)).not.toMatch(/virgolette/);
  });

  it('la funzione di calcolo collegata al pulsante, o la funzione del pulsante con un parametro', () => {
    const diretta = 'function doppio(numero) {\n  return numero * 2;\n}\ndocument.getElementById("btnDoppio").addEventListener("click", doppio);';
    expect(esito('raddoppiatore', 1, diretta)).toMatch(/^Il paragrafo «risultato» è vuoto, .* Riga 4: al pulsante hai collegato «doppio», che ha un parametro fra le tonde\./);
    const conParametro = cambia(cambia(R2, 'function raddoppia()', 'function raddoppia(n)'), '  let n = Number(document.getElementById("numero").value);\n', '');
    expect(esito('raddoppiatore', 1, conParametro)).toMatch(/\[object MouseEvent\].* al pulsante hai collegato «raddoppia», che ha un parametro fra le tonde\./);
  });

  it('i parametri: fra virgolette, con let, senza virgola', () => {
    expect(esito('raddoppiatore', 0, cambia(R1, 'doppio(numero)', 'doppio("numero")'))).toMatch(/^Riga 1: fra le tonde di function vanno i nomi dei parametri, senza virgolette/);
    expect(esito('raddoppiatore', 0, cambia(R1, 'doppio(numero)', 'doppio(let numero)'))).toMatch(/^Riga 1: i parametri si scrivono senza let/);
    expect(esito('raddoppiatore', 2, cambia(R3, 'moltiplica(numero, volte)', 'moltiplica(numero volte)'))).toMatch(/^Riga 5: i parametri si separano con la virgola/);
    expect(esito('raddoppiatore', 2, cambia(R3, 'moltiplica(n, 9)', 'moltiplica(n 9)'))).toMatch(/oppure manca la virgola fra due valori dentro le tonde\./);
  });
});

describe('Lezione 9: i nomi', () => {
  it('la variabile chiamata come la funzione', () => {
    const P1 = soluzione('pagella', 0);
    const dentro = cambia(P1, '  document.getElementById("media").innerHTML = "Media: " + media(a, b, c);', '  let media = media(a, b, c);\n  document.getElementById("media").innerHTML = "Media: " + media;');
    expect(esito('pagella', 0, dentro)).toMatch(/^«media» è già il nome di una funzione: se chiami così anche la variabile, la variabile nasconde la funzione\. Dai alla variabile un altro nome/);
    expect(esito('pagella', 0, `let media = document.getElementById("media");\n${P1}`)).toMatch(/^«media» è già il nome di una funzione: una variabile non può chiamarsi come una funzione\./);
  });

  it('la funzione usata come se fosse il paragrafo', () => {
    const js = cambia(soluzione('pagella', 0), 'document.getElementById("media").innerHTML', 'media.innerHTML');
    expect(esito('pagella', 0, js)).toMatch(/Riga 9: «media» nel tuo codice è la funzione, non un elemento della pagina\. L'elemento si prende con document\.getElementById\("media"\)\.$/);
  });

  it('due funzioni con lo stesso nome', () => {
    const js = cambia(cambia(R2, 'function raddoppia()', 'function doppio()'), '"click", raddoppia', '"click", doppio');
    expect(esito('raddoppiatore', 1, js)).toMatch(/^Riga 5: ci sono due funzioni che si chiamano «doppio», e la seconda prende il posto della prima\./);
  });

  it('la variabile usata fuori dalla funzione dove è dichiarata', () => {
    const js = cambia(cambia(soluzione('pagella', 1), 'function giudizio(m) {', 'function giudizio() {'), 'giudizio(m);', 'giudizio();');
    expect(esito('pagella', 1, js)).toMatch(/^«m» esiste solo dentro la funzione, o dentro le graffe, in cui è dichiarata: alla riga 6 non si vede\./);
    // Un nome che non è dichiarato da nessuna parte resta con il messaggio di sempre.
    expect(esito('raddoppiatore', 0, cambia(R1, 'doppio(5)', 'Doppio(5)'))).toMatch(/^«Doppio» non esiste/);
  });
});

describe('Lezione 9: Number() dimenticato e i buchi della pagella', () => {
  it('la casella dei numeri letta senza Number, quando la somma viene sbagliata', () => {
    const js = soluzione('pagella', 0).replace(/Number\((document\.getElementById\("voto\d"\)\.value)\)/g, '$1');
    expect(esito('pagella', 0, js)).toMatch(/Riga 6: la casella «voto1» è letta senza Number\(\)\. Quello che arriva da \.value è un testo/);
    // Con Number() al suo posto, un numero sbagliato per un altro motivo non riceve l'indizio.
    expect(esito('pagella', 0, cambia(soluzione('pagella', 0), '/ 3', '/ 2'))).not.toMatch(/Number/);
  });

  it('il giudizio di prima deve sparire quando un voto non è valido', () => {
    const js = cambia(soluzione('pagella', 2), '    document.getElementById("giudizio").innerHTML = "";\n', '');
    expect(esito('pagella', 2, js)).toMatch(/poi con i voti 11, \d+, \d+\. Il paragrafo «giudizio» dice «Giudizio: \w+», invece deve essere vuoto\./);
  });

  it('il voto che serve: 1 è un voto, 0 no', () => {
    const P5 = soluzione('pagella', 4);
    expect(esito('pagella', 4, cambia(P5, 'voto < 1', 'voto <= 1'))).toMatch(/con i voti 8, 8, 7 e la media 6\. .* deve dire «Ti serve almeno 1»/);
    expect(esito('pagella', 4, cambia(P5, 'voto < 1', 'voto < 0'))).toMatch(/con i voti 8, 8, 8 e la media 6\. .* dice «Ti serve almeno 0», invece deve dire «Ce la fai con qualsiasi voto»/);
  });
});
