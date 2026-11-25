import { describe, expect, it } from 'vitest';
import { generaCompito, type CompitoId } from '../compiti/index';
import { eseguiProveServer } from './esecutoreServer';
import { controlloStruttura } from './struttura';
import { valuta } from './valuta';

/* Gli errori visti simulando gli allievi sui tre compiti della Lezione 6 (termometro, porta,
 * quiz): il messaggio deve dire l'errore fatto, e la falla degli elementi senza variabile
 * deve restare chiusa. Il seme 42 dà termometro 27/34, porta pizza42/16, quiz con Madrid. */
const esito = (id: CompitoId, fase: number, js: string) => {
  const c = generaCompito(id, 42);
  const f = c.fasi[fase];
  const v = valuta(f.prove, eseguiProveServer({ ...c.pagina, js }, f.prove), js);
  return v.promosso ? controlloStruttura(f, js) : v.hint;
};
const soluzione = (id: CompitoId, fase: number) => generaCompito(id, 42).soluzioni[fase];

describe('Lezione 6: i messaggi per gli errori tipici', () => {
  it('le soluzioni passano ancora, con i controlli nuovi', () => {
    for (const [id, fasi] of [['termometro', 3], ['porta', 6], ['quiz', 5]] as const) {
      for (let f = 0; f < fasi; f++) expect(esito(id, f, soluzione(id, f)), `${id} fase ${f + 1}`).toBeNull();
    }
  });

  it('addEventListener con le tonde dopo il nome della funzione', () => {
    const js = soluzione('termometro', 0).replace('"click", misuraAcqua)', '"click", misuraAcqua())');
    expect(esito('termometro', 0, js)).toMatch(/^Il pulsante «Misura l'acqua» ha il suo addEventListener, ma senza una funzione da chiamare: dopo "click" va il nome della funzione senza le tonde/);
  });

  it('un testo senza virgolette', () => {
    const js = soluzione('porta', 0).replace('"pizza42"', 'pizza42');
    expect(js).not.toBe(soluzione('porta', 0));
    expect(esito('porta', 0, js)).toMatch(/^«pizza42» non esiste: se è un testo, va fra virgolette\./);
  });

  it('il paragrafo e il numero con lo stesso nome', () => {
    // «eta» è l'elemento in alto, ma dentro la funzione diventa il numero degli anni.
    const js = soluzione('porta', 5).replace('let anni = Number(testo);', 'eta = Number(testo);').replace(/anni >=/g, 'eta >=').replace(/\+ anni \+/g, '+ eta +');
    const h = esito('porta', 5, js) ?? '';
    expect(h).toMatch(/Usi «innerHTML» su un numero \(«\d+»\), non su un elemento della pagina/);
    expect(h).toMatch(/Dai due nomi diversi/);
  });

  it('due variabili dichiarate con lo stesso nome dicono quale', () => {
    const js = soluzione('quiz', 3).replace('let paragrafoPartite =', 'let partite =');
    expect(esito('quiz', 3, js)).toMatch(/Hai dichiarato due volte «partite» con let/);
  });

  it('un testo che deve essere vuoto', () => {
    const js = soluzione('quiz', 4).replace('  giudizio.innerHTML = "";\n', '');
    expect(js).not.toBe(soluzione('quiz', 4));
    expect(esito('quiz', 4, js)).toMatch(/Il paragrafo «giudizio» dice «Bravo», invece deve essere vuoto\.$/);
  });

  it('else con le tonde, if senza tonde: la riga e che cosa non va', () => {
    const conTonde = soluzione('termometro', 0).replace('} else {', '} else (gradi < 27) {');
    expect(esito('termometro', 0, conTonde)).toMatch(/^Riga 7: dopo else non ci vanno le tonde\. .* \(SyntaxError: Unexpected token '\{'/);
    const senzaTonde = soluzione('termometro', 2).replace('} else if (gradi >= 27) {', '} else if {');
    expect(senzaTonde).not.toBe(soluzione('termometro', 2));
    expect(esito('termometro', 2, senzaTonde)).toMatch(/^Riga 8: dopo if ci vuole la condizione fra tonde/);
  });

  it('gli altri errori di scrittura dicono la riga', () => {
    const js = soluzione('termometro', 0).replace('messaggio.innerHTML = "Si può nuotare";', 'messaggio.innerHTML = "Si può nuotare;');
    expect(esito('termometro', 0, js)).toMatch(/^Riga 6\. C'è un carattere che JavaScript non capisce/);
  });

  it('il colore scritto in italiano', () => {
    const js = soluzione('termometro', 1).replace('"green"', '"verde"');
    expect(esito('termometro', 1, js)).toMatch(/deve essere un verde\. Nel codice hai scritto «verde»: il browser conosce i nomi dei colori solo in inglese \(green\)/);
    // Un colore inglese sbagliato non riceve l'indizio.
    expect(esito('termometro', 1, soluzione('termometro', 1).replace('"green"', '"blue"'))).not.toMatch(/inglese/);
  });
});

describe('Lezione 6: gli elementi in alto', () => {
  it('la porta riordinata senza variabili (il browser dà i nomi degli id) non passa', () => {
    // Il codice della fase 5 con le righe di getElementById cancellate e niente in alto.
    const js = soluzione('porta', 4)
      .replace(/  let (esito|eta|giudizio) = document\.getElementById\("\w+"\);\n/g, '')
      .replace(/document\.getElementById\("(btn\w+)"\)/g, '$1');
    expect(js).not.toContain('getElementById');
    expect(esito('porta', 5, js)).toBe(
      'La pagina funziona, ma non cerchi mai «btnEntra», «esito», «btnEta», «eta», «btnVoto» e «giudizio» con getElementById: in questa fase ogni elemento che usi si cerca una volta, in alto, e si mette in una variabile.',
    );
  });

  it('le variabili in fondo al codice, sotto le funzioni, non passano', () => {
    const s = soluzione('porta', 5);
    const taglio = s.indexOf('function entra');
    const fine = s.indexOf('tastoEntra.addEventListener');
    const js = s.slice(taglio, fine) + s.slice(0, taglio) + s.slice(fine);
    expect(esito('porta', 5, js)).toMatch(/con getElementById sotto le funzioni: in questa fase gli elementi si cercano in alto, prima delle funzioni/);
  });

  it('il quiz con il paragrafo del punteggio usato senza variabile non passa', () => {
    const js = soluzione('quiz', 0).replace('let punteggio = document.getElementById("punteggio");\n', '');
    expect(js).not.toBe(soluzione('quiz', 0));
    expect(esito('quiz', 0, js)).toMatch(/^La pagina funziona, ma non cerchi mai «punteggio» con getElementById/);
  });
});
