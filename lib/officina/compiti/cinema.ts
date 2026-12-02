/* Caccia al bug · Il cinema (Modulo 4, lezione 8).
 * Il codice c'è già: due pulsanti, uno decide con ||, l'altro con && dopo aver controllato che
 * il nome non sia vuoto. Tre guasti, uno per fase: l'oppure sbagliato, i limiti dei posti, il
 * controllo del nome vuoto. */
import { clic, CSS_BASE, scrivi, testo } from './aiuti';
import { FASE_BUG, officinaRotta, segnalazione, type Guasto } from './bug';
import { generatore, scegli, type Compito } from './tipi';

const CINEMA = ['Cinema Lux', 'Cinema Odeon', 'Cinema Splendor', 'Cinema Astra', 'Cinema Ariston'] as const;
const CASSIERI = ['Paola', 'Gianni', 'Irene', 'Mauro', 'Silvia', 'Carlo'] as const;

export function generaCinema(seme: number): Compito {
  const rnd = generatore(seme);
  const cinema = scegli(rnd, CINEMA);
  const chi = scegli(rnd, CASSIERI);
  const bambini = scegli(rnd, [10, 12, 14] as const);
  const anziani = scegli(rnd, [60, 65, 70] as const);
  const massimo = scegli(rnd, [4, 5, 6, 8] as const);

  const html = `<h1>🍿 ${cinema}</h1>
<label>Età: <input id="eta" type="number"></label>
<button id="btnSconto">Che biglietto ho?</button>
<p id="prezzo"></p>
<label>Nome: <input id="nome" type="text"></label>
<label>Posti: <input id="posti" type="number"></label>
<button id="btnPrenota">Prenota</button>
<p id="esito"></p>`;

  const RIDOTTO = 'Biglietto ridotto';
  const INTERO = 'Biglietto intero';
  const FATTA = 'Prenotazione fatta';
  const NON_VALIDO = 'Numero di posti non valido';
  const SENZA_NOME = 'Scrivi il tuo nome';

  const CODICE = `function biglietto() {
  let eta = Number(document.getElementById("eta").value);
  let prezzo = document.getElementById("prezzo");
  if (eta < ${bambini} || eta >= ${anziani}) {
    prezzo.innerHTML = "${RIDOTTO}";
  } else {
    prezzo.innerHTML = "${INTERO}";
  }
}

function prenota() {
  let nome = document.getElementById("nome").value;
  let posti = Number(document.getElementById("posti").value);
  let esito = document.getElementById("esito");
  if (nome === "") {
    esito.innerHTML = "${SENZA_NOME}";
  } else if (posti >= 1 && posti <= ${massimo}) {
    esito.innerHTML = "${FATTA}";
  } else {
    esito.innerHTML = "${NON_VALIDO}";
  }
}

document.getElementById("btnSconto").addEventListener("click", biglietto);
document.getElementById("btnPrenota").addEventListener("click", prenota);`;

  const guasti: Guasto[] = [
    // Nelle prime due fasi i guasti si vedono in modi diversi: la segnalazione dice quello che si vede.
    scegli(rnd, [
      { giusto: `eta < ${bambini} || eta >= ${anziani}`, rotto: `eta < ${bambini} && eta >= ${anziani}`, sintomo: `non dà mai il ridotto, né a un bambino di ${bambini - 3} anni né a un signore di ${anziani + 6}. Il ridotto spetta a chi ha meno di ${bambini} anni oppure almeno ${anziani}.` },
      { giusto: `eta < ${bambini} || eta >= ${anziani}`, rotto: `eta > ${bambini} || eta >= ${anziani}`, sintomo: `fa pagare l'intero a un bambino di ${bambini - 3} anni e dà il ridotto a chi ne ha 30. Il ridotto spetta a chi ha meno di ${bambini} anni oppure almeno ${anziani}.` },
      { giusto: `eta < ${bambini} || eta >= ${anziani}`, rotto: `eta < ${bambini} || eta > ${anziani}`, sintomo: `sbaglia in un caso solo: a chi ha ${anziani} anni esatti fa pagare l'intero. Il ridotto spetta a chi ha meno di ${bambini} anni oppure almeno ${anziani}, e ${anziani} è compreso.` },
    ]),
    scegli(rnd, [
      { giusto: `posti >= 1 && posti <= ${massimo}`, rotto: `posti >= 1 || posti <= ${massimo}`, sintomo: `la pagina accetta qualunque numero: dice «${FATTA}» anche con 0 posti o con ${massimo + 1}.` },
      { giusto: `posti >= 1 && posti <= ${massimo}`, rotto: `posti > 1 && posti <= ${massimo}`, sintomo: `con 1 posto solo la pagina dice «${NON_VALIDO}».` },
      { giusto: `posti >= 1 && posti <= ${massimo}`, rotto: `posti >= 1 && posti < ${massimo}`, sintomo: `con ${massimo} posti la pagina dice «${NON_VALIDO}».` },
    ]),
    scegli(rnd, [
      { giusto: 'nome === ""', rotto: 'nome === " "' },
      { giusto: 'nome === ""', rotto: 'nome = ""' },
      { giusto: 'nome === ""', rotto: 'posti === ""' },
    ]),
  ];
  const { codiceIniziale, soluzioni } = officinaRotta(CODICE, guasti);

  const provaEta = (eta: number, atteso: string, hint: string) => ({
    nome: `con ${eta} anni`,
    passi: [scrivi('eta', String(eta), 'Età'), clic('btnSconto', 'Che biglietto ho?'), testo('prezzo', atteso, `Il paragrafo dice «${atteso}»`, hint)],
  });
  const provaPosti = (nome: string, posti: number, atteso: string, hint: string) => ({
    nome: `${nome === '' ? 'senza nome' : `con il nome «${nome}»`} e ${posti} ${posti === 1 ? 'posto' : 'posti'}`,
    passi: [scrivi('nome', nome, 'Nome'), scrivi('posti', String(posti), 'Posti'), clic('btnPrenota', 'Prenota'), testo('esito', atteso, `Il paragrafo dice «${atteso}»`, hint)],
  });

  return {
    scheda: {
      id: 'cinema',
      titolo: 'La cassa del cinema in tilt',
      lezione: 'Modulo 4 · Lezione 8',
      committente: `${chi} lavora alla cassa del «${cinema}». La pagina dei biglietti l'ha scritta qualcuno prima, e sbaglia: i clienti protestano.`,
      prodotto: 'Una pagina già scritta, con tre errori da trovare e correggere.',
      dati: [
        `biglietto ridotto: meno di ${bambini} anni oppure almeno ${anziani} anni`,
        `posti per prenotazione: da 1 a ${massimo}, compresi`,
        'senza il nome non si prenota',
      ],
      risultatoFinale: [
        `«Che biglietto ho?» dice «${RIDOTTO}» a chi ha meno di ${bambini} anni oppure almeno ${anziani}; agli altri «${INTERO}».`,
        `«Prenota» dice «${FATTA}» con un numero di posti da 1 a ${massimo}; altrimenti «${NON_VALIDO}».`,
        `Se il nome è vuoto, «Prenota» dice «${SENZA_NOME}».`,
      ],
    },
    pagina: { html, css: CSS_BASE },
    pannelli: ['js'],
    fasi: [
      {
        consegna: segnalazione(1, chi, `Il pulsante «Che biglietto ho?» sbaglia: ${guasti[0].sintomo}`),
        ...FASE_BUG,
        prove: [
          provaEta(bambini - 3, RIDOTTO, 'Si guarda la riga dell\'if del biglietto: i segni dei due confronti e l\'operatore che li unisce.'),
          provaEta(anziani + 6, RIDOTTO, 'Basta UNA delle due condizioni: bambini oppure anziani.'),
          provaEta(anziani, RIDOTTO, `«Almeno ${anziani}» comprende ${anziani}: il confronto è >=.`),
          provaEta(30, INTERO, 'Con 30 anni nessuna delle due condizioni è vera: biglietto intero.'),
          provaEta(bambini, INTERO, `«Meno di ${bambini}» non comprende ${bambini}.`),
        ],
        codiceIniziale,
      },
      {
        consegna: segnalazione(2, chi, `Ora tocca a «Prenota»: si possono prendere da 1 a ${massimo} posti, compresi, ma ${guasti[1].sintomo}`),
        ...FASE_BUG,
        prove: [
          provaPosti('Luca', 2, FATTA, 'Si guarda la riga con i due confronti sui posti.'),
          provaPosti('Luca', 1, FATTA, 'Un posto solo si può prenotare: «da 1» comprende 1.'),
          provaPosti('Luca', massimo, FATTA, `${massimo} posti si possono prenotare: «fino a ${massimo}» comprende ${massimo}.`),
          provaPosti('Luca', massimo + 1, NON_VALIDO, `${massimo + 1} posti sono troppi: devono essere vere TUTTE E DUE le condizioni.`),
          provaPosti('Luca', 0, NON_VALIDO, 'Zero posti non è una prenotazione.'),
        ],
      },
      {
        consegna: segnalazione(3, chi, 'Ultima cosa: se uno lascia il nome vuoto la pagina prenota lo stesso, e io non so di chi sono i posti.'),
        ...FASE_BUG,
        prove: [
          provaPosti('', 2, SENZA_NOME, 'Si guarda il primo if di prenota: che cosa confronta, con che cosa, e con quale segno. Il testo vuoto sono due virgolette attaccate.'),
          provaPosti('Marta', 2, FATTA, 'Con il nome scritto la prenotazione deve andare come nella fase 2.'),
          provaPosti('Marta', massimo + 1, NON_VALIDO, 'Il controllo dei posti della fase 2 deve restare.'),
        ],
      },
    ],
    soluzioni,
  };
}
