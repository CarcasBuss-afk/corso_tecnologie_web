import { describe, expect, it } from 'vitest';
import { ELENCO_COMPITI, generaCompito, type CompitoId } from '../compiti/index';
import { eseguiProveServer } from './esecutoreServer';
import { controlloStruttura } from './struttura';
import { valuta } from './valuta';

/* Gli errori visti simulando gli allievi sui tre compiti della Lezione 7 (convertitore,
 * pizzeria, gita). Il seme 42 dà: convertitore con «Giorni in ore»; pizzeria 7 € e 3 €, sconto
 * da 40 €; gita con esempio 563 €, 19 partecipanti, biglietto 7 €. */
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

describe('Lezione 7: i messaggi per gli errori tipici', () => {
  it('la trappola del +: i numeri attaccati invece di sommati', () => {
    const C3 = soluzione('convertitore', 2);
    const nelTesto = cambia(cambia(C3, '  let totale = m * 60 + s;\n', ''), '+ totale +', '+ m * 60 + s +');
    expect(esito('convertitore', 2, nelTesto)).toBe(
      "Il paragrafo «tempo» dice «Tempo totale: 30039 secondi», invece deve dire «Tempo totale: 339 secondi». Il + ha attaccato 300 e 39 uno dopo l'altro, come due testi, invece di sommarli.",
    );
    const senzaNumber = cambia(soluzione('gita', 0), /Number\((casella\w+\.value)\)/g, '$1');
    expect(esito('gita', 0, senzaNumber)).toMatch(/dice «Totale: 563133 €», invece deve dire «Totale: 696 €»\. Il \+ ha attaccato 563 e 133 /);
    // Un numero sbagliato per un altro motivo non riceve l'indizio.
    const parentesi = cambia(soluzione('gita', 0), 'pullman + biglietto * partecipanti', '(pullman + biglietto) * partecipanti');
    expect(esito('gita', 0, parentesi)).toMatch(/deve dire «Totale: 696 €»\.$/);
  });

  it('NaN detto a parole', () => {
    const js = cambia(soluzione('convertitore', 0), '.value)', ')');
    expect(esito('convertitore', 0, js)).toMatch(/dice «NaN minuti sono NaN secondi», .* NaN vuol dire «non è un numero»/);
  });

  it('la sottrazione al contrario non è punteggiatura', () => {
    const js = cambia(soluzione('gita', 3), 'let mancano = totale - raccolti;', 'let mancano = raccolti - totale;');
    expect(esito('gita', 3, js)).toBe(
      'Il paragrafo «cassa» dice «Mancano -82 €», invece deve dire «Mancano 82 €». Il numero è giusto ma con il segno meno: la sottrazione è fatta al contrario.',
    );
  });

  it('lo stesso nome per la casella in alto e per il numero nella funzione', () => {
    const js = `let pullman = document.getElementById("pullman");
let partecipanti = document.getElementById("partecipanti");
let biglietto = document.getElementById("biglietto");
let tasto = document.getElementById("btnCalcola");
let paragrafo = document.getElementById("totale");
function calcola() {
  let pullman = Number(pullman.value);
  let totale = pullman + Number(biglietto.value) * Number(partecipanti.value);
  paragrafo.innerHTML = "Totale: " + totale + " €";
}
tasto.addEventListener("click", calcola);`;
    expect(esito('gita', 0, js)).toMatch(/^Usi «pullman» prima della riga in cui la dichiari con let\. Se fuori dalla funzione c'è già una «pullman» .* dai due nomi diversi\./);
  });

  it("l'id senza virgolette", () => {
    const js = cambia(soluzione('convertitore', 0), 'getElementById("numero")', 'getElementById(numero)');
    expect(esito('convertitore', 0, js)).toMatch(/^A getElementById hai dato un nome senza virgolette/);
  });

  it('innerHtml: non dà errore, ma non scrive', () => {
    const js = cambia(soluzione('convertitore', 0), '.innerHTML', '.innerHtml');
    expect(esito('convertitore', 0, js)).toMatch(/^Il paragrafo «risultato» è vuoto, .* Riga 4: hai scritto «innerHtml», ma si scrive «innerHTML»/);
  });

  it('il nome della funzione fra virgolette in addEventListener', () => {
    const js = cambia(soluzione('convertitore', 0), '"click", minutiInSecondi', '"click", "minutiInSecondi"');
    expect(esito('convertitore', 0, js)).toMatch(/^In addEventListener, dopo "click", ci va il nome della funzione così com'è: senza virgolette e senza tonde\./);
  });

  it('=> al posto di >=, e un = solo nel confronto', () => {
    const freccia = cambia(soluzione('pizzeria', 1), 'totale >= 40', 'totale => 40');
    expect(esito('pizzeria', 1, freccia)).toMatch(/Riga 5: nell'if hai scritto =>, ma «maggiore o uguale» si scrive >=\.$/);
    const assegna = cambia(soluzione('gita', 2), 'resto === 0', 'resto = 0');
    expect(esito('gita', 2, assegna)).toMatch(/nelle tonde dell'if c'è un = solo, che assegna invece di confrontare\. Per confrontare si usa ===\.$/);
    const resto = cambia(soluzione('pizzeria', 3), 'totale % persone !== 0', 'totale % persone = 0');
    expect(esito('pizzeria', 3, resto)).toMatch(/^Riga 17: nelle tonde dell'if c'è un = solo/);
  });

  it('manca il + fra due pezzi; × al posto di *', () => {
    const senzaPiu = cambia(soluzione('convertitore', 0), 'n + " minuti sono " + secondi', 'n " minuti sono " + secondi');
    expect(esito('convertitore', 0, senzaPiu)).toMatch(/^Riga 4\. Due pezzi attaccati senza niente in mezzo: fra un testo e una variabile ci vuole il \+\./);
    const per = cambia(soluzione('gita', 0), 'biglietto * partecipanti', 'biglietto × partecipanti');
    expect(esito('gita', 0, per)).toMatch(/^Riga 11: la moltiplicazione si scrive con \* \(asterisco\), non con ×\./);
  });
});

describe('Lezione 7: le due falle', () => {
  it('gli elementi usati con il solo nome dell\'id, senza getElementById, non passano in nessuna fase', () => {
    const js = `function calcolaConto() {
  let p = Number(pizze.value);
  let b = Number(bibite.value);
  let conto = p * 7 + b * 3;
  totale.innerHTML = "Totale: " + conto + " €";
}
btnCalcola.addEventListener("click", calcolaConto);`;
    expect(esito('pizzeria', 0, js)).toBe(
      'La pagina funziona, ma usi «pizze», «bibite», «btnCalcola» e «totale» senza cercarli con getElementById: un elemento della pagina si prende sempre con document.getElementById("…"), anche se il browser a volte lo trova lo stesso.',
    );
    // Una variabile che si chiama come un id, dichiarata con let, non è un elemento usato per nome.
    expect(esito('pizzeria', 4, soluzione('pizzeria', 4))).toBeNull();
  });

  it('lo sconto con > al posto di >= cade sulla prova alla soglia esatta', () => {
    const js = cambia(soluzione('pizzeria', 1), 'totale >= 40', 'totale > 40');
    expect(esito('pizzeria', 1, js)).toMatch(/40 € esatti\. Il paragrafo «totale» dice «Totale: 40 €», invece deve dire «Totale: 35 € \(sconto di 5 €\)»\./);
  });

  it('le soluzioni di tutti i compiti passano ancora, con più semi', () => {
    for (const id of ELENCO_COMPITI) {
      for (const seme of [1, 42, 77]) {
        const c = generaCompito(id, seme);
        c.fasi.forEach((f, i) => {
          const js = c.soluzioni[i];
          const v = valuta(f.prove, eseguiProveServer({ ...c.pagina, js }, f.prove), js);
          expect(v.promosso ? controlloStruttura(f, js) : v.hint, `${id} seme ${seme} fase ${i + 1}`).toBeNull();
        });
      }
    }
  }, 120_000);
});
