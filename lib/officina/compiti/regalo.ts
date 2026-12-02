/* Caccia al bug · Il regalo di compleanno (Modulo 4, lezione 7).
 * Il codice c'è già: tre caselle lette con Number(), una somma e una divisione. Tre guasti, uno
 * per fase: un id sbagliato che ferma tutto, la trappola del + fra testi e numeri, il conto
 * della quota. I numeri delle prove danno sempre quote intere. */
import { clic, CSS_BASE, scrivi, testo, testoContiene } from './aiuti';
import { FASE_BUG, officinaRotta, segnalazione, type Guasto } from './bug';
import { generatore, scegli, type Compito } from './tipi';

const FESTEGGIATI = ['Matteo', 'Sofia', 'Leonardo', 'Giulia', 'Tommaso', 'Aurora'] as const;
const ORGANIZZATORI = ['Elisa', 'Riccardo', 'Marta', 'Samuele', 'Noemi', 'Pietro'] as const;

export function generaRegalo(seme: number): Compito {
  const rnd = generatore(seme);
  const festeggiato = scegli(rnd, FESTEGGIATI);
  const chi = scegli(rnd, ORGANIZZATORI);
  const amici = scegli(rnd, [4, 5, 6] as const);
  const biglietto = scegli(rnd, [2, 3, 4, 5] as const);

  const html = `<h1>🎁 Il regalo per ${festeggiato}</h1>
<label>Regalo (€): <input id="regalo" type="number" value="0"></label>
<label>Biglietto d'auguri (€): <input id="biglietto" type="number" value="0"></label>
<label>Amici: <input id="amici" type="number" value="1"></label>
<button id="btnCalcola">Calcola</button>
<p id="totale"></p>
<p id="quota"></p>`;

  const CODICE = `function calcola() {
  let regalo = Number(document.getElementById("regalo").value);
  let biglietto = Number(document.getElementById("biglietto").value);
  let amici = Number(document.getElementById("amici").value);
  let totale = regalo + biglietto;
  let quota = totale / amici;
  document.getElementById("totale").innerHTML = "Spesa totale: " + totale + " €";
  document.getElementById("quota").innerHTML = "A testa: " + quota + " €";
}

document.getElementById("btnCalcola").addEventListener("click", calcola);`;

  /** Una spesa con quota intera: il regalo è scelto perché il totale si divida per gli amici. */
  const spesa = (quota: number, quanti: number, costoBiglietto: number) => ({ regalo: quota * quanti - costoBiglietto, biglietto: costoBiglietto, amici: quanti, totale: quota * quanti, quota });
  const esempio = spesa(8, amici, biglietto);
  const altra = spesa(11, amici + 1, biglietto + 1);

  const guasti: Guasto[] = [
    scegli(rnd, [
      { giusto: 'getElementById("amici")', rotto: 'getElementById("Amici")' },
      { giusto: 'getElementById("totale").innerHTML', rotto: 'getElementById("total").innerHTML' },
      { giusto: 'getElementById("btnCalcola")', rotto: 'getElementById("btnCalcolo")' },
    ]),
    scegli(rnd, [
      { giusto: 'Number(document.getElementById("biglietto").value)', rotto: 'document.getElementById("biglietto").value' },
      { giusto: '"Spesa totale: " + totale + " €"', rotto: '"Spesa totale: " + regalo + biglietto + " €"' },
    ]),
    // Il sintomo è la quota sbagliata che esce con l'esempio, scritta come la scrive la pagina: ogni guasto ne dà una diversa.
    scegli(rnd, [
      { giusto: 'totale / amici', rotto: 'totale * amici', sintomo: String(esempio.totale * esempio.amici) },
      { giusto: 'totale / amici', rotto: 'regalo / amici', sintomo: String(esempio.regalo / esempio.amici) },
      { giusto: 'totale / amici', rotto: 'amici / totale', sintomo: String(esempio.amici / esempio.totale) },
    ]),
  ];
  const { codiceIniziale, soluzioni } = officinaRotta(CODICE, guasti);

  const compila = (s: ReturnType<typeof spesa>) => [
    scrivi('regalo', String(s.regalo), 'Regalo (€)'),
    scrivi('biglietto', String(s.biglietto), "Biglietto d'auguri (€)"),
    scrivi('amici', String(s.amici), 'Amici'),
    clic('btnCalcola', 'Calcola'),
  ];
  const nome = (s: ReturnType<typeof spesa>) => `regalo ${s.regalo} €, biglietto ${s.biglietto} €, ${s.amici} amici`;
  const fraseTotale = (s: ReturnType<typeof spesa>) => `Spesa totale: ${s.totale} €`;
  const fraseQuota = (s: ReturnType<typeof spesa>) => `A testa: ${s.quota} €`;

  return {
    scheda: {
      id: 'regalo',
      titolo: 'Il regalo dai conti sbagliati',
      lezione: 'Modulo 4 · Lezione 7',
      committente: `${chi} raccoglie i soldi per il regalo di ${festeggiato}. Ha trovato una pagina che fa i conti, ma i numeri che escono non tornano mai.`,
      prodotto: 'Una pagina già scritta, con tre errori da trovare e correggere.',
      dati: [
        'la spesa totale è il regalo più il biglietto',
        'la quota è la spesa totale divisa per gli amici',
        `un esempio: ${nome(esempio)} → spesa ${esempio.totale} €, ${esempio.quota} € a testa`,
      ],
      risultatoFinale: [
        `«Calcola» scrive la spesa totale, per esempio «${fraseTotale(esempio)}».`,
        `Sotto scrive la quota di ognuno, per esempio «${fraseQuota(esempio)}».`,
      ],
    },
    pagina: { html, css: CSS_BASE },
    pannelli: ['js'],
    fasi: [
      {
        consegna: segnalazione(1, chi, 'Riempio le caselle, premo «Calcola» e sotto non compare niente: né la spesa né la quota.'),
        ...FASE_BUG,
        prove: [
          {
            nome: nome(esempio),
            passi: [
              ...compila(esempio),
              testoContiene('totale', 'Spesa totale:', 'Compare la riga della spesa totale', 'La funzione si ferma prima di scrivere: si confrontano gli id scritti nel codice con quelli della pagina, lettera per lettera, maiuscole comprese.'),
              testoContiene('quota', 'A testa:', 'Compare la riga della quota', 'La funzione si ferma prima di arrivare in fondo: si confrontano gli id del codice con quelli della pagina.'),
            ],
          },
        ],
        codiceIniziale,
      },
      {
        consegna: segnalazione(2, chi, `Ora le righe compaiono, ma la spesa totale è sbagliata: con un regalo da ${esempio.regalo} € e un biglietto da ${esempio.biglietto} € deve fare ${esempio.totale} €, e invece esce ${esempio.regalo}${esempio.biglietto} €.`),
        ...FASE_BUG,
        prove: [
          { nome: nome(esempio), passi: [...compila(esempio), testo('totale', fraseTotale(esempio), `La spesa dice «${fraseTotale(esempio)}»`, 'Se i due numeri si sono attaccati invece di sommarsi, è la trappola del +: fra un testo e un numero il + attacca. Si guarda dove manca Number() o dove la somma è finita dentro la frase.')] },
          { nome: nome(altra), passi: [...compila(altra), testo('totale', fraseTotale(altra), `La spesa dice «${fraseTotale(altra)}»`, 'La somma deve essere fatta fra due numeri, prima di entrare nella frase.')] },
        ],
      },
      {
        consegna: segnalazione(3, chi, `La spesa adesso è giusta, la quota no: ${esempio.totale} € divisi fra ${esempio.amici} amici fanno ${esempio.quota} € a testa, e invece esce ${guasti[2].sintomo} €.`),
        ...FASE_BUG,
        prove: [
          { nome: nome(esempio), passi: [...compila(esempio), testo('quota', fraseQuota(esempio), `La quota dice «${fraseQuota(esempio)}»`, 'Si guarda la riga che calcola la quota: che cosa si divide, per che cosa, e con quale operatore.')] },
          { nome: nome(altra), passi: [...compila(altra), testo('quota', fraseQuota(altra), `La quota dice «${fraseQuota(altra)}»`, 'La quota è la spesa totale (regalo più biglietto) divisa per gli amici.')] },
          { nome: `${nome(altra)}: la spesa`, passi: [...compila(altra), testo('totale', fraseTotale(altra), `La spesa dice ancora «${fraseTotale(altra)}»`, 'La spesa totale della fase prima deve restare giusta.')] },
        ],
      },
    ],
    soluzioni,
  };
}
