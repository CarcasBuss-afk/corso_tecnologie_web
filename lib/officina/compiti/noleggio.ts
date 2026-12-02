/* Caccia al bug · Il noleggio delle bici (Modulo 4, lezione 9).
 * Il codice c'è già: tre funzioni di calcolo con parametri e return, chiamate dalla funzione
 * del pulsante. Tre guasti, uno per fase: un return o un argomento che manca, il conto dei
 * caschi, lo sconto. Le prove della fase 2 stanno sotto la soglia dello sconto. */
import { clic, CSS_BASE, scrivi, testo } from './aiuti';
import { FASE_BUG, officinaRotta, segnalazione, type Guasto } from './bug';
import { generatore, scegli, type Compito } from './tipi';

const NEGOZI = ['Bici del Lago', 'Due Ruote', 'Pedala Felice', 'La Ciclofficina', 'Ruota Libera'] as const;
const TITOLARI = ['Enrico', 'Claudia', 'Beppe', 'Monica', 'Dario', 'Teresa'] as const;

export function generaNoleggio(seme: number): Compito {
  const rnd = generatore(seme);
  const negozio = scegli(rnd, NEGOZI);
  const chi = scegli(rnd, TITOLARI);
  const tariffa = scegli(rnd, [4, 5, 6] as const);
  const casco = scegli(rnd, [2, 3] as const);
  const oreSoglia = scegli(rnd, [4, 5] as const);
  const soglia = tariffa * oreSoglia;
  const sconto = scegli(rnd, [3, 5] as const);

  const html = `<h1>🚲 ${negozio}</h1>
<label>Ore: <input id="ore" type="number" value="0"></label>
<label>Caschi: <input id="caschi" type="number" value="0"></label>
<button id="btnCalcola">Calcola</button>
<p id="noleggio"></p>
<p id="totale"></p>`;

  const CODICE = `function costoNoleggio(ore) {
  return ore * ${tariffa};
}

function costoCaschi(quanti) {
  return quanti * ${casco};
}

function conSconto(prezzo) {
  if (prezzo >= ${soglia}) {
    return prezzo - ${sconto};
  } else {
    return prezzo;
  }
}

function calcola() {
  let ore = Number(document.getElementById("ore").value);
  let caschi = Number(document.getElementById("caschi").value);
  let prezzo = costoNoleggio(ore) + costoCaschi(caschi);
  document.getElementById("noleggio").innerHTML = "Noleggio: " + costoNoleggio(ore) + " €";
  document.getElementById("totale").innerHTML = "Totale: " + conSconto(prezzo) + " €";
}

document.getElementById("btnCalcola").addEventListener("click", calcola);`;

  const guasti: Guasto[] = [
    // I guasti di una fase si vedono in modi diversi: la segnalazione dice quello che si vede (nella fase 2, il totale che esce con 2 ore e 1 casco).
    scegli(rnd, [
      { giusto: `return ore * ${tariffa};`, rotto: `ore * ${tariffa};`, sintomo: 'la riga del noleggio dice «Noleggio: undefined €».' },
      { giusto: '"Noleggio: " + costoNoleggio(ore)', rotto: '"Noleggio: " + costoNoleggio()', sintomo: 'la riga del noleggio dice «Noleggio: NaN €».' },
      { giusto: `return ore * ${tariffa};`, rotto: `return tempo * ${tariffa};`, sintomo: 'non compare niente: né il noleggio né il totale.' },
    ]),
    scegli(rnd, [
      { giusto: 'costoCaschi(caschi)', rotto: 'costoCaschi(ore)', sintomo: String(2 * tariffa + 2 * casco) },
      { giusto: `return quanti * ${casco};`, rotto: `return quanti + ${casco};`, sintomo: String(2 * tariffa + 1 + casco) },
      { giusto: 'costoNoleggio(ore) + costoCaschi(caschi)', rotto: 'costoNoleggio(ore)', sintomo: String(2 * tariffa) },
    ]),
    scegli(rnd, [
      { giusto: `return prezzo - ${sconto};`, rotto: `prezzo - ${sconto};`, sintomo: `quando il prezzo arriva a ${soglia} € la pagina dice «Totale: undefined €».` },
      { giusto: `prezzo >= ${soglia}`, rotto: `prezzo > ${soglia}`, sintomo: `con ${soglia} € esatti il totale resta ${soglia} €: lo sconto arriva solo sopra.` },
      { giusto: 'conSconto(prezzo) + " €"', rotto: 'prezzo + " €"', sintomo: 'il totale non scende mai, nemmeno con un prezzo ben più alto.' },
    ]),
  ];
  const { codiceIniziale, soluzioni } = officinaRotta(CODICE, guasti);

  const pieno = (ore: number, caschi: number) => ore * tariffa + caschi * casco;
  const totale = (ore: number, caschi: number) => (pieno(ore, caschi) >= soglia ? pieno(ore, caschi) - sconto : pieno(ore, caschi));
  const compila = (ore: number, caschi: number) => [scrivi('ore', String(ore), 'Ore'), scrivi('caschi', String(caschi), 'Caschi'), clic('btnCalcola', 'Calcola')];
  const nome = (ore: number, caschi: number) => `con ${ore} ore e ${caschi} ${caschi === 1 ? 'casco' : 'caschi'}`;
  const provaNoleggio = (ore: number, caschi: number, hint: string) => ({
    nome: nome(ore, caschi),
    passi: [...compila(ore, caschi), testo('noleggio', `Noleggio: ${ore * tariffa} €`, `Il primo paragrafo dice «Noleggio: ${ore * tariffa} €»`, hint)],
  });
  const provaTotale = (ore: number, caschi: number, hint: string) => ({
    nome: nome(ore, caschi),
    passi: [...compila(ore, caschi), testo('totale', `Totale: ${totale(ore, caschi)} €`, `Il secondo paragrafo dice «Totale: ${totale(ore, caschi)} €»`, hint)],
  });

  return {
    scheda: {
      id: 'noleggio',
      titolo: 'Il noleggio che sbaglia i conti',
      lezione: 'Modulo 4 · Lezione 9',
      committente: `${chi} noleggia biciclette da «${negozio}». La pagina del preventivo fa tre conti con tre funzioni, scritte da un amico: nessuno dei tre conti esce giusto.`,
      prodotto: 'Una pagina già scritta, con tre errori da trovare e correggere.',
      dati: [
        `noleggio: ${tariffa} € all'ora`,
        `casco: ${casco} € l'uno`,
        `sconto: da ${soglia} € in su si tolgono ${sconto} €`,
      ],
      risultatoFinale: [
        `«Calcola» scrive il costo delle ore, per esempio «Noleggio: ${2 * tariffa} €» con 2 ore.`,
        `Sotto scrive il totale con i caschi, per esempio «Totale: ${totale(2, 1)} €» con 2 ore e 1 casco.`,
        `Da ${soglia} € in su il totale scende di ${sconto} €.`,
      ],
    },
    pagina: { html, css: CSS_BASE },
    pannelli: ['js'],
    fasi: [
      {
        consegna: segnalazione(1, chi, `Premo «Calcola» e ${guasti[0].sintomo} Con 2 ore deve dire «Noleggio: ${2 * tariffa} €».`),
        ...FASE_BUG,
        prove: [
          provaNoleggio(2, 1, 'Si segue il numero delle ore: dalla casella, alla chiamata di costoNoleggio, al parametro, al return. In un punto si perde.'),
          provaNoleggio(3, 0, 'Una funzione di calcolo riceve il valore fra le parentesi e lo restituisce con return.'),
        ],
        codiceIniziale,
      },
      {
        consegna: segnalazione(2, chi, `Il noleggio ora è giusto, il totale no: con 2 ore e 1 casco deve fare ${pieno(2, 1)} €, e invece esce ${guasti[1].sintomo} €.`),
        ...FASE_BUG,
        prove: [
          provaTotale(2, 1, 'Si guarda come nasce il prezzo: quali funzioni si sommano, che cosa riceve ognuna fra le parentesi, e che conto fa costoCaschi.'),
          provaTotale(1, 3, `Tre caschi costano ${3 * casco} €: ogni funzione riceve il suo numero.`),
          provaNoleggio(2, 1, 'La riga del noleggio della fase 1 deve restare giusta.'),
        ],
      },
      {
        consegna: segnalazione(3, chi, `Manca solo lo sconto: da ${soglia} € in su si tolgono ${sconto} €, ma ${guasti[2].sintomo}`),
        ...FASE_BUG,
        prove: [
          provaTotale(oreSoglia + 2, 2, 'Si guarda la funzione conSconto e la riga che scrive il totale: lo sconto va calcolato, restituito e usato.'),
          provaTotale(oreSoglia, 0, `Con ${soglia} € esatti lo sconto c'è già: «da ${soglia} in su» si scrive >=.`),
          provaTotale(2, 1, 'Sotto la soglia il totale resta quello della fase 2.'),
        ],
      },
    ],
    soluzioni,
  };
}
