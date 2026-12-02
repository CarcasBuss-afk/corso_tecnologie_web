/* Caccia al bug · L'ascensore (Modulo 4, lezione 6).
 * Il codice c'è già: un prompt, Number(), un if/else con il colore. Tre guasti, uno per fase:
 * il pulsante non collegato, il confronto sbagliato, il colore che non cambia. */
import { clic, CSS_BASE, domandaFatta, risposte, ROSSI, stile, testo, VERDI } from './aiuti';
import { FASE_BUG, officinaRotta, segnalazione, type Guasto } from './bug';
import { generatore, scegli, type Compito } from './tipi';

const PALAZZI = ['Palazzo Aurora', 'Condominio Le Rose', 'Torre Belvedere', 'Residenza del Parco', 'Palazzo dei Tigli'] as const;
const CUSTODI = ['Franco', 'Rosa', 'Pietro', 'Anna', 'Sergio', 'Lucia'] as const;

export function generaAscensore(seme: number): Compito {
  const rnd = generatore(seme);
  const palazzo = scegli(rnd, PALAZZI);
  const custode = scegli(rnd, CUSTODI);
  const portata = scegli(rnd, [300, 320, 400, 480] as const);

  const html = `<h1>🛗 ${palazzo}</h1>
<button id="btnSali">Controlla il peso</button>
<p id="messaggio">L'ascensore aspetta.</p>`;

  const PARTE = 'Si parte';
  const TROPPO = 'Troppo peso: qualcuno scenda';
  const leggero = portata - 90;
  const pesante = portata + 60;

  const CODICE = `function controlla() {
  let testo = prompt("Quanti chili in tutto?");
  let peso = Number(testo);
  let messaggio = document.getElementById("messaggio");
  if (peso > ${portata}) {
    messaggio.innerHTML = "${TROPPO}";
    messaggio.style.color = "red";
  } else {
    messaggio.innerHTML = "${PARTE}";
    messaggio.style.color = "green";
  }
}

document.getElementById("btnSali").addEventListener("click", controlla);`;

  const guasti: Guasto[] = [
    scegli(rnd, [
      { giusto: 'getElementById("btnSali")', rotto: 'getElementById("btnsali")' },
      { giusto: '"click", controlla)', rotto: '"clik", controlla)' },
      { giusto: '"click", controlla)', rotto: '"click", controllo)' },
    ]),
    // I tre guasti del confronto si vedono in tre modi diversi: la segnalazione dice quello che si vede.
    scegli(rnd, [
      { giusto: `peso > ${portata}`, rotto: `peso >= ${portata}`, sintomo: `sbaglia in un caso solo: con ${portata} kg esatti dice «${TROPPO}». La portata è ${portata} kg compresi: con ${portata} si deve ancora partire.` },
      { giusto: `peso > ${portata}`, rotto: `peso < ${portata}`, sintomo: `decide al contrario: con ${leggero} kg dice «${TROPPO}» e con ${pesante} kg dice «${PARTE}». La portata è ${portata} kg.` },
      { giusto: `peso > ${portata}`, rotto: `peso > ${portata}0`, sintomo: `fa partire sempre: anche con ${pesante} kg dice «${PARTE}». La portata è ${portata} kg.` },
    ]),
    scegli(rnd, [
      { giusto: 'messaggio.style.color = "red"', rotto: 'messaggio.style.color = "green"' },
      { giusto: 'messaggio.style.color = "red"', rotto: 'messaggio.color = "red"' },
      { giusto: 'messaggio.style.color = "red"', rotto: 'messaggio.style.color = "rosso"' },
    ]),
  ];
  const { codiceIniziale, soluzioni } = officinaRotta(CODICE, guasti);

  const pesa = (chili: number) => [risposte(String(chili)), clic('btnSali', 'Controlla il peso')];
  const dice = (atteso: string, chili: number, hint: string) => testo('messaggio', atteso, `Con ${chili} kg il messaggio dice «${atteso}»`, hint);

  return {
    scheda: {
      id: 'ascensore',
      titolo: "L'ascensore guasto",
      lezione: 'Modulo 4 · Lezione 6',
      committente: `${custode}, che fa la portineria di «${palazzo}», ha una pagina che controlla il peso prima di far partire l'ascensore. L'ha scritta un tecnico di fretta, e non funziona.`,
      prodotto: 'Una pagina già scritta, con tre errori da trovare e correggere.',
      dati: [`portata dell'ascensore: ${portata} kg`, `fino a ${portata} kg compresi si parte`, `sopra i ${portata} kg qualcuno deve scendere`],
      risultatoFinale: [
        '«Controlla il peso» chiede i chili con prompt.',
        `Fino a ${portata} kg dice «${PARTE}», in verde.`,
        `Sopra i ${portata} kg dice «${TROPPO}», in rosso.`,
      ],
    },
    pagina: { html, css: CSS_BASE },
    pannelli: ['js'],
    fasi: [
      {
        consegna: segnalazione(1, custode, 'Premo «Controlla il peso» e non succede niente: non mi chiede nemmeno i chili.'),
        ...FASE_BUG,
        prove: [
          {
            nome: 'premendo il pulsante',
            passi: [
              ...pesa(leggero),
              domandaFatta(1, 'Al clic la pagina chiede i chili', 'Il pulsante non arriva alla funzione: si guarda la riga del collegamento, pezzo per pezzo (l\'id del pulsante, la parola "click", il nome della funzione).'),
            ],
          },
        ],
        codiceIniziale,
      },
      {
        consegna: segnalazione(2, custode, `Adesso i chili li chiede, ma ${guasti[1].sintomo}`),
        ...FASE_BUG,
        prove: [
          { nome: `rispondendo «${leggero}»`, passi: [...pesa(leggero), dice(PARTE, leggero, 'Si guarda la riga dell\'if: il segno del confronto e il numero.')] },
          { nome: `rispondendo «${pesante}»`, passi: [...pesa(pesante), dice(TROPPO, pesante, `Con ${pesante} kg si è sopra la portata: si guarda il numero scritto nell'if.`)] },
          { nome: `rispondendo proprio «${portata}»`, passi: [...pesa(portata), dice(PARTE, portata, `Con ${portata} kg esatti si parte ancora: il troppo peso comincia sopra, con >.`)] },
        ],
      },
      {
        consegna: segnalazione(3, custode, 'I messaggi ora sono giusti, ma quando il peso è troppo la scritta deve diventare rossa, e non lo diventa.'),
        ...FASE_BUG,
        prove: [
          {
            nome: `rispondendo «${pesante}»`,
            passi: [...pesa(pesante), stile('messaggio', 'color', ROSSI, 'Con troppo peso il messaggio è rosso', 'Si guarda la riga del colore nelle graffe del troppo peso: la proprietà è style.color e il colore si scrive in inglese.')],
          },
          {
            nome: `rispondendo «${leggero}»`,
            passi: [...pesa(leggero), stile('messaggio', 'color', VERDI, 'Quando si parte il messaggio è verde', 'Il verde nelle graffe dell\'else deve restare.')],
          },
          {
            nome: `rispondendo «${leggero}» e poi «${pesante}»`,
            passi: [...pesa(leggero), ...pesa(pesante), dice(TROPPO, pesante, 'Il testo della fase prima deve restare.'), stile('messaggio', 'color', ROSSI, 'Dopo il secondo clic il messaggio è diventato rosso', 'Ogni strada mette il suo colore.')],
          },
        ],
      },
    ],
    soluzioni,
  };
}
