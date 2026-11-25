/* Compito 4 · La porta del club (Modulo 4, lezione 6).
 * Idea nuova: decidere. if/else su un testo (la parola d'ordine), poi su un numero con
 * Number() e >=, con il numero dentro il messaggio, e infine else if a tre vie. Nella sesta
 * fase il codice si riordina: ogni elemento in una variabile, cercato una volta sola. */
import { clic, CSS_BASE, domandaFatta, risposte, ROSSI, stile, testo, VERDI } from './aiuti';
import { generatore, intero, REGOLE, scegli, type Compito } from './tipi';

const CLUB = ['Club dei Lettori', 'Club della Robotica', 'Club del Calcetto', 'Club dei Fumetti', 'Club di Scacchi'] as const;
const PAROLE = ['apriti', 'sesamo', 'pizza42', 'drago', 'galassia', 'fulmine'] as const;

export function generaPorta(seme: number): Compito {
  const rnd = generatore(seme);
  const club = scegli(rnd, CLUB);
  const parola = scegli(rnd, PAROLE);
  const etaMinima = scegli(rnd, [12, 14, 16] as const);
  const sbagliata = parola === 'drago' ? 'gatto' : 'drago';
  const etaOk = etaMinima + intero(rnd, 1, 4);
  const etaNo = etaMinima - intero(rnd, 1, 3);

  const html = `<h1>🚪 ${club}</h1>
<button id="btnEntra">Entra</button>
<p id="esito">La porta è chiusa.</p>
<button id="btnEta">Controlla l'età</button>
<p id="eta"></p>
<button id="btnVoto">Il voto del socio</button>
<p id="giudizio"></p>`;

  const BENVENUTO = 'Benvenuto nel club!';
  const SBAGLIATA = 'Parola sbagliata!';
  const puoi = (e: number) => `Hai ${e} anni: puoi entrare`;
  const giovane = (e: number) => `Hai ${e} anni: troppo giovane, servono ${etaMinima}`;

  return {
    scheda: {
      id: 'porta',
      titolo: 'La porta del club',
      lezione: 'Modulo 4 · Lezione 6',
      committente: `Il «${club}» vuole una porta digitale: chi sa la parola d'ordine entra, chi non la sa no. All'ingresso si controlla l'età, e un pulsante dà un giudizio al voto di un socio.`,
      prodotto: 'Una pagina che prende decisioni con if, else ed else if, e le mostra con il testo e il colore giusto.',
      dati: [`parola d'ordine: ${parola}`, `età minima: ${etaMinima} anni`, 'voto: da 9 Ottimo, da 6 Sufficiente, sotto il 6 Insufficiente'],
      risultatoFinale: [
        `«Entra» chiede la parola d'ordine: «${BENVENUTO}» in verde se è giusta, «${SBAGLIATA}» in rosso se no.`,
        `«Controlla l'età» chiede gli anni e dice se si può entrare (da ${etaMinima} anni in su), con l'età nel messaggio.`,
        '«Il voto del socio» chiede un voto e risponde Ottimo, Sufficiente o Insufficiente.',
        'Il codice è in ordine: ogni elemento sta in una variabile, cercato una volta sola.',
      ],
    },
    pagina: { html, css: CSS_BASE },
    pannelli: ['js'],
    fasi: [
      {
        consegna: `**Entra** (id \`btnEntra\`) chiede la parola d'ordine con \`prompt\`.\n1. Se la risposta è \`${parola}\`, il paragrafo dell'esito (id \`esito\`) dice esattamente \`${BENVENUTO}\`, senza emoji.\n2. Altrimenti dice esattamente \`${SBAGLIATA}\`.\nLa parola si confronta con \`===\`. È un testo: nel codice va fra virgolette. La scelta la fanno \`if\` ed \`else\`.`,
        regola: `${REGOLE.treGesti} ${REGOLE.decisioneConIf} La parola si confronta con ===.`,
        prove: [
          {
            nome: `rispondendo «${parola}»`,
            passi: [
              risposte(parola),
              clic('btnEntra', 'Entra'),
              domandaFatta(1, 'La pagina chiede la parola d\'ordine', 'Non è comparsa nessuna domanda: il prompt va dentro la funzione.'),
              testo('esito', BENVENUTO, `Con la parola giusta l'esito dice «${BENVENUTO}»`, 'Confronta la risposta con la parola d\'ordine fra virgolette usando === dentro le tonde dell\'if.'),
            ],
          },
          {
            nome: `rispondendo «${sbagliata}»`,
            passi: [risposte(sbagliata), clic('btnEntra', 'Entra'), testo('esito', SBAGLIATA, `Con una parola sbagliata l'esito dice «${SBAGLIATA}»`, 'Le graffe dell\'else servono a questo: quando il confronto è falso.')],
          },
        ],
        codiceIniziale: '// 1. Scrivi la funzione\n\n// 2. Collega il pulsante alla funzione\n',
      },
      {
        consegna: 'Il colore dice tutto a colpo d\'occhio: con la parola giusta l\'esito diventa **verde**, con quella sbagliata **rosso**. Si usa `style.color`: è il colore del testo, non lo sfondo. Il verde va nelle graffe dell\'`if`, il rosso nelle graffe dell\'`else`.',
        regola: `${REGOLE.treGesti} ${REGOLE.decisioneConIf}`,
        prove: [
          {
            nome: `rispondendo «${parola}»`,
            passi: [
              risposte(parola),
              clic('btnEntra', 'Entra'),
              testo('esito', BENVENUTO, `L'esito dice «${BENVENUTO}»`, 'Il testo della fase prima deve restare.'),
              stile('esito', 'color', VERDI, 'L\'esito è verde', 'Nelle graffe dell\'if metti style.color a un verde (green).'),
            ],
          },
          {
            nome: `rispondendo «${sbagliata}»`,
            passi: [risposte(sbagliata), clic('btnEntra', 'Entra'), testo('esito', SBAGLIATA, `L'esito dice «${SBAGLIATA}»`, 'L\'else deve restare.'), stile('esito', 'color', ROSSI, 'L\'esito è rosso', 'Nelle graffe dell\'else metti style.color a un rosso (red).')],
          },
        ],
      },
      {
        consegna: `Ora tocca al secondo pulsante, **Controlla l'età** (id \`btnEta\`). Scrivi una **nuova funzione** sotto \`entra\` e collegala al suo pulsante: \`entra\` resta com'è.\n1. La nuova funzione chiede gli anni con \`prompt\` e li trasforma in numero con \`Number()\`.\n2. Da ${etaMinima} anni in su (\`>=\`) il paragrafo dell'età (id \`eta\`, senza accento) dice esattamente \`Puoi entrare\`.\n3. Altrimenti dice esattamente \`Troppo giovane\`.\nIl ${etaMinima} si scrive senza virgolette: è un numero.`,
        regola: `${REGOLE.treGesti} ${REGOLE.decisioneConIf} La risposta si converte con Number() e si confronta con >= (o equivalente).`,
        prove: [
          {
            nome: `rispondendo «${etaOk}»`,
            passi: [
              risposte(String(etaOk)),
              clic('btnEta', "Controlla l'età"),
              testo('eta', 'Puoi entrare', `Con ${etaOk} anni dice «Puoi entrare»`, 'Prima Number() sulla risposta, poi il confronto con >= e il numero senza virgolette.'),
            ],
          },
          {
            nome: `rispondendo «${etaNo}»`,
            passi: [risposte(String(etaNo)), clic('btnEta', "Controlla l'età"), testo('eta', 'Troppo giovane', `Con ${etaNo} anni dice «Troppo giovane»`, 'L\'else serve per chi non ha l\'età.')],
          },
          {
            nome: `rispondendo proprio «${etaMinima}»`,
            passi: [risposte(String(etaMinima)), clic('btnEta', "Controlla l'età"), testo('eta', 'Puoi entrare', `Con ${etaMinima} anni esatti si entra`, `Chi ha esattamente ${etaMinima} anni entra: il confronto giusto è «maggiore o uguale».`)],
          },
        ],
      },
      {
        consegna: `Ora il messaggio dell'età dice anche gli anni risposti. Per esempio, con ${etaOk} anni dice \`${puoi(etaOk)}\` e con ${etaNo} anni dice \`${giovane(etaNo)}\`.\n1. Il numero degli anni cambia a ogni risposta: nel messaggio ci va la **variabile**, non un numero scritto a mano.\n2. Nelle graffe dell'\`if\` il messaggio è fatto di tre pezzi uniti dal \`+\`: \`"Hai "\`, poi la variabile, poi \`" anni: puoi entrare"\`.\n3. Nelle graffe dell'\`else\` cambia solo l'ultimo pezzo: \`" anni: troppo giovane, servono ${etaMinima}"\`. Il ${etaMinima} lo scrivi direttamente nel testo.\nGli spazi stanno dentro le virgolette, e dopo i due punti si scrive minuscolo.`,
        regola: `${REGOLE.treGesti} ${REGOLE.decisioneConIf} ${REGOLE.datiDalPrompt}`,
        prove: [
          {
            nome: `rispondendo «${etaOk}»`,
            passi: [risposte(String(etaOk)), clic('btnEta', "Controlla l'età"), testo('eta', puoi(etaOk), `Dice «${puoi(etaOk)}»`, 'Costruisci il testo con tre pezzi: «Hai », la variabile, « anni: puoi entrare».')],
          },
          {
            nome: `rispondendo «${etaNo}»`,
            passi: [risposte(String(etaNo)), clic('btnEta', "Controlla l'età"), testo('eta', giovane(etaNo), `Dice «${giovane(etaNo)}»`, `Nell'else il testo finisce con «servono ${etaMinima}».`)],
          },
          {
            nome: `rispondendo «${etaOk + 10}»`,
            passi: [risposte(String(etaOk + 10)), clic('btnEta', "Controlla l'età"), testo('eta', puoi(etaOk + 10), `Dice «${puoi(etaOk + 10)}»`, 'Il numero nel messaggio deve essere quello risposto.')],
          },
        ],
      },
      {
        consegna: '**Il voto del socio** (id `btnVoto`) chiede un voto con `prompt` e lo trasforma in numero con `Number()`. Scrivi una nuova funzione e collegala al pulsante, come per gli altri due. Nel paragrafo (id `giudizio`) va solo la parola, senza emoji né punto esclamativo:\n1. Da 9 in su dice `Ottimo`.\n2. Da 6 in su dice `Sufficiente`.\n3. Sotto il 6 dice `Insufficiente`.\nLe tre vie sono `if`, `else if` ed `else`: prima si controlla il 9, poi il 6.',
        regola: `${REGOLE.treGesti} La scelta a tre vie la fa un if / else if / else sul voto convertito con Number(): non valgono testi fissi.`,
        prove: [
          { nome: 'rispondendo «10»', passi: [risposte('10'), clic('btnVoto', 'Il voto del socio'), testo('giudizio', 'Ottimo', 'Con 10 dice «Ottimo»', 'Il primo if controlla il voto da 9 in su.')] },
          { nome: 'rispondendo «7»', passi: [risposte('7'), clic('btnVoto', 'Il voto del socio'), testo('giudizio', 'Sufficiente', 'Con 7 dice «Sufficiente»', 'L\'else if controlla da 6 in su: viene dopo il 9, l\'ordine conta.')] },
          { nome: 'rispondendo «4»', passi: [risposte('4'), clic('btnVoto', 'Il voto del socio'), testo('giudizio', 'Insufficiente', 'Con 4 dice «Insufficiente»', 'L\'else finale prende tutto il resto.')] },
          { nome: 'rispondendo «9»', passi: [risposte('9'), clic('btnVoto', 'Il voto del socio'), testo('giudizio', 'Ottimo', 'Con 9 esatto dice «Ottimo»', 'Da 9 in su: maggiore o uguale.')] },
        ],
      },
      {
        consegna:
          'La porta funziona: ora **riordina il codice**, come nella Lezione 4.\n1. In alto, fuori dalle funzioni, salva in una variabile ogni elemento che usi: i tre paragrafi (`esito`, `eta`, `giudizio`) e i tre pulsanti (`btnEntra`, `btnEta`, `btnVoto`). I nomi delle variabili li scegli tu.\n2. Dentro le funzioni cancella le righe con `getElementById`: ora le funzioni usano le variabili di sopra.\n3. Anche i collegamenti con `addEventListener` partono dalle variabili dei pulsanti.\nAlla fine ogni id si cerca con `getElementById` **una volta sola**. Attento ai nomi: se il paragrafo si chiama `eta`, il numero degli anni dentro la funzione deve avere un altro nome (per esempio `anni`). La porta deve fare esattamente le stesse cose di prima.',
        regola: `${REGOLE.treGesti} ${REGOLE.decisioneConIf} ${REGOLE.elementiInVariabili}`,
        elementiInAlto: true,
        prove: [
          {
            nome: 'tutti i pulsanti, uno dopo l\'altro',
            passi: [
              risposte(parola),
              clic('btnEntra', 'Entra'),
              testo('esito', BENVENUTO, `Con la parola giusta l'esito dice «${BENVENUTO}»`, 'Entra deve fare come prima, con la variabile dell\'esito.'),
              stile('esito', 'color', VERDI, 'L\'esito è verde', 'Il colore si cambia dalla variabile dell\'esito.'),
              risposte(String(etaOk)),
              clic('btnEta', "Controlla l'età"),
              testo('eta', puoi(etaOk), `Con ${etaOk} anni dice «${puoi(etaOk)}»`, 'Controlla l\'età deve fare come prima.'),
              risposte('7'),
              clic('btnVoto', 'Il voto del socio'),
              testo('giudizio', 'Sufficiente', 'Con 7 dice «Sufficiente»', 'Il voto del socio deve fare come prima.'),
            ],
          },
          {
            nome: 'con le risposte che non vanno',
            passi: [
              risposte(sbagliata),
              clic('btnEntra', 'Entra'),
              testo('esito', SBAGLIATA, `Con una parola sbagliata dice «${SBAGLIATA}»`, 'L\'else resta.'),
              stile('esito', 'color', ROSSI, 'L\'esito è rosso', 'Il rosso resta nelle graffe dell\'else.'),
              risposte(String(etaNo)),
              clic('btnEta', "Controlla l'età"),
              testo('eta', giovane(etaNo), `Con ${etaNo} anni dice «${giovane(etaNo)}»`, 'L\'else dell\'età resta.'),
              risposte('4'),
              clic('btnVoto', 'Il voto del socio'),
              testo('giudizio', 'Insufficiente', 'Con 4 dice «Insufficiente»', 'L\'else finale resta.'),
            ],
          },
        ],
      },
    ],
    soluzioni: [
      `function entra() {
  let risposta = prompt("Parola d'ordine?");
  let esito = document.getElementById("esito");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
  }
}

document.getElementById("btnEntra").addEventListener("click", entra);`,
      `function entra() {
  let risposta = prompt("Parola d'ordine?");
  let esito = document.getElementById("esito");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
    esito.style.color = "green";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
    esito.style.color = "red";
  }
}

document.getElementById("btnEntra").addEventListener("click", entra);`,
      `function entra() {
  let risposta = prompt("Parola d'ordine?");
  let esito = document.getElementById("esito");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
    esito.style.color = "green";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
    esito.style.color = "red";
  }
}

function controllaEta() {
  let testo = prompt("Quanti anni hai?");
  let anni = Number(testo);
  let eta = document.getElementById("eta");
  if (anni >= ${etaMinima}) {
    eta.innerHTML = "Puoi entrare";
  } else {
    eta.innerHTML = "Troppo giovane";
  }
}

document.getElementById("btnEntra").addEventListener("click", entra);
document.getElementById("btnEta").addEventListener("click", controllaEta);`,
      `function entra() {
  let risposta = prompt("Parola d'ordine?");
  let esito = document.getElementById("esito");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
    esito.style.color = "green";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
    esito.style.color = "red";
  }
}

function controllaEta() {
  let testo = prompt("Quanti anni hai?");
  let anni = Number(testo);
  let eta = document.getElementById("eta");
  if (anni >= ${etaMinima}) {
    eta.innerHTML = "Hai " + anni + " anni: puoi entrare";
  } else {
    eta.innerHTML = "Hai " + anni + " anni: troppo giovane, servono ${etaMinima}";
  }
}

document.getElementById("btnEntra").addEventListener("click", entra);
document.getElementById("btnEta").addEventListener("click", controllaEta);`,
      `function entra() {
  let risposta = prompt("Parola d'ordine?");
  let esito = document.getElementById("esito");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
    esito.style.color = "green";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
    esito.style.color = "red";
  }
}

function controllaEta() {
  let testo = prompt("Quanti anni hai?");
  let anni = Number(testo);
  let eta = document.getElementById("eta");
  if (anni >= ${etaMinima}) {
    eta.innerHTML = "Hai " + anni + " anni: puoi entrare";
  } else {
    eta.innerHTML = "Hai " + anni + " anni: troppo giovane, servono ${etaMinima}";
  }
}

function valutaVoto() {
  let testo = prompt("Che voto hai preso?");
  let voto = Number(testo);
  let giudizio = document.getElementById("giudizio");
  if (voto >= 9) {
    giudizio.innerHTML = "Ottimo";
  } else if (voto >= 6) {
    giudizio.innerHTML = "Sufficiente";
  } else {
    giudizio.innerHTML = "Insufficiente";
  }
}

document.getElementById("btnEntra").addEventListener("click", entra);
document.getElementById("btnEta").addEventListener("click", controllaEta);
document.getElementById("btnVoto").addEventListener("click", valutaVoto);`,
      `let esito = document.getElementById("esito");
let eta = document.getElementById("eta");
let giudizio = document.getElementById("giudizio");
let tastoEntra = document.getElementById("btnEntra");
let tastoEta = document.getElementById("btnEta");
let tastoVoto = document.getElementById("btnVoto");

function entra() {
  let risposta = prompt("Parola d'ordine?");
  if (risposta === "${parola}") {
    esito.innerHTML = "${BENVENUTO}";
    esito.style.color = "green";
  } else {
    esito.innerHTML = "${SBAGLIATA}";
    esito.style.color = "red";
  }
}

function controllaEta() {
  let testo = prompt("Quanti anni hai?");
  let anni = Number(testo);
  if (anni >= ${etaMinima}) {
    eta.innerHTML = "Hai " + anni + " anni: puoi entrare";
  } else {
    eta.innerHTML = "Hai " + anni + " anni: troppo giovane, servono ${etaMinima}";
  }
}

function valutaVoto() {
  let testo = prompt("Che voto hai preso?");
  let voto = Number(testo);
  if (voto >= 9) {
    giudizio.innerHTML = "Ottimo";
  } else if (voto >= 6) {
    giudizio.innerHTML = "Sufficiente";
  } else {
    giudizio.innerHTML = "Insufficiente";
  }
}

tastoEntra.addEventListener("click", entra);
tastoEta.addEventListener("click", controllaEta);
tastoVoto.addEventListener("click", valutaVoto);`,
    ],
  };
}
