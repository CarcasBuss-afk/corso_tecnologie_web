import { getLezioniByModuloSlug } from '@/lib/moduli';
import LessonLayout from '@/components/layout/LessonLayout';
import LessonHeader from '@/components/layout/LessonHeader';
import CodeExample from '@/components/didattica/CodeExample';
import Exercise from '@/components/didattica/Exercise';
import JavaScriptDemo from '@/components/didattica/JavaScriptDemo';
import Challenge from '@/components/didattica/Challenge';
import AllenatiOfficina from '@/components/didattica/AllenatiOfficina';

/* La pagina dell'esercizio guidato, uguale a ogni passo tranne il CSS e lo script: così i numeri
 * delle righe evidenziate restano gli stessi. Con il CSS lo script comincia alla riga 75. */
const STILE_ESERCIZIO = `  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #e0f2f1;
    }

    .quaderno {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #00897b;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    input {
      width: 45%;
      padding: 10px;
      font-size: 16px;
    }

    button {
      padding: 10px 15px;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      background-color: #00897b;
      color: white;
      cursor: pointer;
    }

    .lista {
      font-size: 18px;
      line-height: 1.8;
    }

    .totale {
      font-size: 20px;
      font-weight: bold;
      color: #00695c;
    }

    .grandi {
      font-size: 14px;
      color: #757575;
    }
  </style>
`;

function paginaEsercizio(stile: string, script: string): string {
  return `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Le Spese della Settimana</title>
${stile}</head>
<body>

  <div class="quaderno">
    <h1>💸 Le spese della settimana</h1>

    <form id="modulo">
      <input type="number" id="importo" placeholder="Quanti euro?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="lista" id="lista"></p>
    <p class="totale" id="totale"></p>
    <p class="grandi" id="grandi"></p>
  </div>
${script}
</body>
</html>`;
}

const SCRIPT_LISTA = `
  <script>
    let spese = [12, 3, 25, 8];

    function mostraSpese() {
      let testo = "";

      for (let i = 0; i < spese.length; i++) {
        testo = testo + (i + 1) + ". " + spese[i] + " €<br>";
      }

      document.getElementById("lista").innerHTML = testo;
    }

    mostraSpese();
  </script>
`;

const SCRIPT_TOTALE = `
  <script>
    let spese = [12, 3, 25, 8];

    function mostraSpese() {
      let testo = "";
      let totale = 0;

      for (let i = 0; i < spese.length; i++) {
        testo = testo + (i + 1) + ". " + spese[i] + " €<br>";
        totale = totale + spese[i];
      }

      document.getElementById("lista").innerHTML = testo;
      document.getElementById("totale").innerHTML = "Totale: " + totale + " €";
    }

    mostraSpese();
  </script>
`;

const MOSTRA_SPESE_COMPLETA = `    let spese = [12, 3, 25, 8];

    function mostraSpese() {
      let testo = "";
      let totale = 0;
      let grandi = 0;

      for (let i = 0; i < spese.length; i++) {
        testo = testo + (i + 1) + ". " + spese[i] + " €";

        if (spese[i] > 10) {
          testo = testo + " 🔥";
          grandi++;
        }

        testo = testo + "<br>";
        totale = totale + spese[i];
      }

      document.getElementById("lista").innerHTML = testo;
      document.getElementById("totale").innerHTML = "Totale: " + totale + " €";
      document.getElementById("grandi").innerHTML = "Spese sopra i 10 €: " + grandi;
    }
`;

const SCRIPT_GRANDI = `
  <script>
${MOSTRA_SPESE_COMPLETA}
    mostraSpese();
  </script>
`;

const SCRIPT_AGGIUNGI = `
  <script>
${MOSTRA_SPESE_COMPLETA}
    function aggiungi(event) {
      event.preventDefault();
      let importo = Number(document.getElementById("importo").value);

      if (importo > 0) {
        spese.push(importo);
        mostraSpese();
        document.getElementById("importo").value = "";
      } else {
        document.getElementById("grandi").innerHTML = "⚠️ Scrivi un numero più grande di 0!";
      }
    }

    document.getElementById("modulo").addEventListener("submit", aggiungi);
    mostraSpese();
  </script>
`;

export default function Lezione13CicloFor() {
  const lezioni = getLezioniByModuloSlug('modulo-4-javascript');

  return (
    <LessonLayout
      moduloSlug="modulo-4-javascript"
      moduloTitolo="Modulo 4: JavaScript - Interattività"
      lezioni={lezioni}
      lezioneSlug="lezione-13-ciclo-for"
      lezioneTitolo="Il Ciclo for"
    >
      <LessonHeader
        numero={13}
        titolo="Il Ciclo for"
        durata="2 ore"
        difficolta="media"
        obiettivi={[
          'Ripetere le stesse istruzioni tante volte con il ciclo for, scrivendole una volta sola',
          'Capire le tre parti del for: da dove parte, fino a quando continua, come va avanti',
          'Scorrere una lista dal primo all\'ultimo elemento, usando i come indice',
          'Costruire un testo, sommare e contare dentro un ciclo, anche decidendo con if per ogni elemento'
        ]}
      />

      {/* Introduzione */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">Cento Volte la Stessa Riga</h2>

        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-8 rounded-lg mb-6">
          <p className="text-xl mb-4">
            Nella lista dei voti ci sono sei numeri e vuoi sommarli tutti. Scrivi <strong>voti[0] + voti[1] + voti[2] + voti[3]</strong>...
          </p>
          <p className="text-2xl font-bold">
            E quando i voti sono trenta? E se la lista cresce con push? 😵
          </p>
        </div>

        <p className="text-lg mb-6">
          Pensa all&apos;<strong>appello</strong> in classe: il prof non ha una frase diversa per ogni allievo. Fa <strong>sempre la stessa cosa</strong>
          {' '}(legge un nome, aspetta &quot;presente&quot;) e la ripete <strong>per ogni nome</strong> del registro, dal primo all&apos;ultimo. In
          JavaScript questo si chiama <strong>ciclo</strong>: scrivi le istruzioni <strong>una volta sola</strong> e dici quante volte ripeterle. Il
          ciclo più usato si scrive con la parola <strong>for</strong>.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 my-8">
          <div className="bg-teal-50 p-5 rounded-lg border-2 border-teal-200">
            <div className="text-4xl mb-3">🔁</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">for</h3>
            <p className="text-gray-600 text-sm">
              <strong>Ripete</strong> le istruzioni fra le graffe
            </p>
          </div>

          <div className="bg-cyan-50 p-5 rounded-lg border-2 border-cyan-200">
            <div className="text-4xl mb-3">🧮</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">i</h3>
            <p className="text-gray-600 text-sm">
              Il <strong>contatore</strong>: dice a che giro sei
            </p>
          </div>

          <div className="bg-sky-50 p-5 rounded-lg border-2 border-sky-200">
            <div className="text-4xl mb-3">📋</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">lista[i]</h3>
            <p className="text-gray-600 text-sm">
              A ogni giro, <strong>un elemento diverso</strong>
            </p>
          </div>

          <div className="bg-emerald-50 p-5 rounded-lg border-2 border-emerald-200">
            <div className="text-4xl mb-3">🧺</div>
            <h3 className="font-bold text-gray-900 mb-2">Il cestino</h3>
            <p className="text-gray-600 text-sm">
              Una variabile che <strong>raccoglie</strong> giro dopo giro
            </p>
          </div>
        </div>
      </section>

      {/* Le tre parti del for */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🔁 Il for: Ripetere Senza Riscrivere</h2>

        <p className="text-lg mb-4">
          Ecco lo stesso lavoro, scritto in due modi: salutare cinque volte.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-6 items-start">
          <CodeExample
            title="Prima: una riga per ogni volta"
            code={`console.log("Ciao!");
console.log("Ciao!");
console.log("Ciao!");
console.log("Ciao!");
console.log("Ciao!");`}
            language="javascript"
          />
          <CodeExample
            title="Ora: una riga sola, ripetuta 5 volte"
            code={`for (let i = 0; i < 5; i++) {
  console.log("Ciao!");
}`}
            language="javascript"
          />
        </div>

        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-6 rounded-lg mb-6">
          <h3 className="text-xl font-bold mb-3 text-white">📘 Come Funziona</h3>
          <div className="bg-black/30 p-4 rounded border-2 border-white/30">
            <p className="font-mono text-yellow-200">for (partenza; condizione; passo) {'{'}</p>
            <p className="font-mono text-yellow-200 pl-4">istruzioni da ripetere</p>
            <p className="font-mono text-yellow-200">{'}'}</p>
          </div>
          <ul className="text-sm mt-3 text-white/90 space-y-1">
            <li>• Fra le tonde ci sono <strong>tre parti</strong>, separate da due <strong>punti e virgola</strong>.</li>
            <li>• Fra le graffe ci sono le istruzioni da ripetere: ogni ripetizione si chiama <strong>giro</strong>.</li>
            <li>• Dopo la tonda che chiude <strong>non</strong> va il punto e virgola: come dopo if.</li>
          </ul>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-teal-50 border-2 border-teal-200 rounded-lg p-5">
            <p className="font-mono font-bold text-teal-800 mb-2">let i = 0</p>
            <p className="font-bold text-gray-900 mb-1">1. La partenza</p>
            <p className="text-gray-700 text-sm">
              Crea il contatore <code className="bg-teal-100 px-1 rounded">i</code> e lo mette a 0. Succede <strong>una volta sola</strong>, prima del
              primo giro.
            </p>
          </div>
          <div className="bg-cyan-50 border-2 border-cyan-200 rounded-lg p-5">
            <p className="font-mono font-bold text-cyan-800 mb-2">i &lt; 5</p>
            <p className="font-bold text-gray-900 mb-1">2. La condizione</p>
            <p className="text-gray-700 text-sm">
              È la domanda fatta <strong>prima di ogni giro</strong>: &quot;i è ancora minore di 5?&quot;. Se è vera si fa il giro, se è falsa il ciclo
              finisce.
            </p>
          </div>
          <div className="bg-sky-50 border-2 border-sky-200 rounded-lg p-5">
            <p className="font-mono font-bold text-sky-800 mb-2">i++</p>
            <p className="font-bold text-gray-900 mb-1">3. Il passo</p>
            <p className="text-gray-700 text-sm">
              Succede <strong>alla fine di ogni giro</strong>: il contatore aumenta di 1, con il <code className="bg-sky-100 px-1 rounded">++</code>
              {' '}della Lezione 7.
            </p>
          </div>
        </div>

        <p className="text-gray-700 mb-4">
          Il contatore <code className="bg-gray-100 px-2 py-1 rounded">i</code> è una variabile normale: dentro le graffe la puoi leggere e usare.
          A ogni giro vale un numero diverso.
        </p>

        <CodeExample
          title="Il contatore cambia a ogni giro"
          code={`for (let i = 0; i < 5; i++) {
  console.log("Giro numero " + i);
}

// Giro numero 0
// Giro numero 1
// Giro numero 2
// Giro numero 3
// Giro numero 4`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mt-6 mb-6 overflow-x-auto">
          <p className="font-bold text-gray-900 mb-3">🔍 Che cosa succede, un giro alla volta</p>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="py-2 pr-4">i vale</th>
                <th className="py-2 pr-4">i &lt; 5 ?</th>
                <th className="py-2">Che cosa fa</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">0</td><td className="py-1 pr-4">vero</td><td className="py-1">scrive Giro numero 0, poi i diventa 1</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">1</td><td className="py-1 pr-4">vero</td><td className="py-1">scrive Giro numero 1, poi i diventa 2</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">2</td><td className="py-1 pr-4">vero</td><td className="py-1">scrive Giro numero 2, poi i diventa 3</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">3</td><td className="py-1 pr-4">vero</td><td className="py-1">scrive Giro numero 3, poi i diventa 4</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">4</td><td className="py-1 pr-4">vero</td><td className="py-1">scrive Giro numero 4, poi i diventa 5</td></tr>
              <tr><td className="py-1 pr-4">5</td><td className="py-1 pr-4 text-red-600 font-bold">falso</td><td className="py-1">il ciclo finisce: si passa alla riga dopo la graffa</td></tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 mt-3">
            Cinque giri, con i che vale 0, 1, 2, 3 e 4: <strong>si parte da 0</strong>, proprio come gli indici delle liste. Non è un caso, e fra poco
            vedrai perché.
          </p>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded mb-6">
          <h3 className="font-bold text-blue-800 mb-2">🔧 Le tre parti le decidi tu</h3>
          <p className="text-gray-700 mb-3">
            Se ti serve contare come le persone, da 1 a 10, cambia la partenza e la condizione. Qui sotto c&apos;è la tabellina del 7.
          </p>
          <code className="block bg-white p-3 rounded border border-blue-200 text-sm whitespace-pre-wrap">{`for (let i = 1; i <= 10; i++) {
  console.log("7 x " + i + " = " + 7 * i);
}`}</code>
        </div>

        <p className="text-gray-700 mb-4">
          In pagina, però, non puoi usare <code className="bg-gray-100 px-2 py-1 rounded">innerHTML = ...</code> a ogni giro: ogni volta
          cancellerebbe quello che c&apos;era prima. Serve un <strong>cestino</strong>: una variabile creata <strong>prima</strong> del ciclo, vuota,
          dove a ogni giro aggiungi un pezzo. Finito il ciclo, scrivi in pagina tutto il cestino in un colpo solo.
        </p>

        <CodeExample
          title="Il cestino: si parte da vuoto e si aggiunge a ogni giro"
          code={`let stelle = "";

for (let i = 0; i < 3; i++) {
  stelle = stelle + "⭐";
}

// dopo il ciclo, stelle contiene ⭐⭐⭐`}
          language="javascript"
          showLineNumbers
        />

        <p className="text-gray-700 mt-4 mb-4">
          La riga <code className="bg-gray-100 px-2 py-1 rounded">stelle = stelle + &quot;⭐&quot;</code> si legge da destra: &quot;prendi quello
          che c&apos;è già in stelle, attaccaci una stella, e rimetti tutto in stelle&quot;.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="Le Stelle"
          description="Scrivi un numero e premi Disegna: il ciclo fa tanti giri quante stelle hai chiesto"
          height="280px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      text-align: center;
      background-color: #1a237e;
      color: white;
    }
    input {
      width: 70px;
      padding: 8px;
      font-size: 16px;
    }
    button {
      padding: 8px 15px;
      font-size: 16px;
      cursor: pointer;
    }
    p {
      font-size: 24px;
    }
  </style>
</head>
<body>
  <h2>🌌 Il cielo di stanotte</h2>

  <input type="number" id="quante" value="5">
  <button id="btnDisegna">Disegna</button>

  <p id="cielo"></p>

  <script>
    function disegna() {
      let quante = Number(document.getElementById("quante").value);
      let stelle = "";

      if (quante > 100) {
        quante = 100;
      }

      for (let i = 0; i < quante; i++) {
        stelle = stelle + "⭐";
      }

      document.getElementById("cielo").innerHTML = stelle;
    }

    document.getElementById("btnDisegna").addEventListener("click", disegna);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-teal-50 border-2 border-teal-200 rounded-lg p-5">
            <p className="font-bold text-teal-800 mb-2">🎚️ I giri li decide una variabile</p>
            <p className="text-gray-700 text-sm">
              Nella condizione non c&apos;è un numero fisso ma <code className="bg-teal-100 px-1 rounded">i &lt; quante</code>: il ciclo fa tanti giri
              quanti ne chiede chi usa la pagina. Con 0 non fa nemmeno un giro, e il cielo resta vuoto.
            </p>
          </div>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-5">
            <p className="font-bold text-amber-800 mb-2">🛑 Perché il limite a 100?</p>
            <p className="text-gray-700 text-sm">
              Un ciclo è velocissimo, ma non infinito: con un milione di stelle la pagina si bloccherebbe per un po&apos;. L&apos;if prima del ciclo
              mette un tetto.
            </p>
          </div>
        </div>
      </section>

      {/* Scorrere una lista */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">📋 Scorrere una Lista</h2>

        <p className="text-lg mb-4">
          Ecco perché si parte da 0. Una lista di tre elementi ha gli indici 0, 1 e 2; un ciclo che parte da 0 e continua finché
          {' '}<code className="bg-gray-100 px-2 py-1 rounded">i &lt; amici.length</code> fa passare i proprio per <strong>0, 1 e 2</strong>. Quindi
          {' '}<code className="bg-gray-100 px-2 py-1 rounded text-blue-600">amici[i]</code> è, a ogni giro, <strong>un elemento diverso</strong>.
        </p>

        <CodeExample
          title="Lo stesso saluto per ogni amico"
          code={`let amici = ["Luca", "Sara", "Omar"];

for (let i = 0; i < amici.length; i++) {
  console.log("Ciao " + amici[i] + "!");
}

// Ciao Luca!
// Ciao Sara!
// Ciao Omar!`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mt-6 mb-6">
          <div className="flex flex-wrap gap-3 justify-center">
            <div className="text-center">
              <div className="font-mono text-xs text-gray-500 mb-1">giro con i = 0</div>
              <div className="bg-white border-4 border-teal-400 rounded-lg px-5 py-4 font-bold text-gray-900">Luca</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[i] è amici[0]</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-xs text-gray-500 mb-1">giro con i = 1</div>
              <div className="bg-white border-4 border-teal-400 rounded-lg px-5 py-4 font-bold text-gray-900">Sara</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[i] è amici[1]</div>
            </div>
            <div className="text-center">
              <div className="font-mono text-xs text-gray-500 mb-1">giro con i = 2</div>
              <div className="bg-white border-4 border-teal-400 rounded-lg px-5 py-4 font-bold text-gray-900">Omar</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[i] è amici[2]</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4 text-center">
            Quando i diventa 3, la condizione <code className="bg-gray-200 px-1 rounded">3 &lt; 3</code> è falsa: il ciclo si ferma da solo, subito
            dopo l&apos;ultimo elemento.
          </p>
        </div>

        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-6 rounded-lg mb-6">
          <h3 className="text-xl font-bold mb-3 text-white">📘 La riga da ricordare</h3>
          <div className="bg-black/30 p-4 rounded border-2 border-white/30">
            <p className="font-mono text-yellow-200">for (let i = 0; i &lt; lista.length; i++) {'{'}</p>
            <p className="font-mono text-yellow-200 pl-4">// qui lista[i] è l&apos;elemento di questo giro</p>
            <p className="font-mono text-yellow-200">{'}'}</p>
          </div>
          <p className="text-sm mt-3 text-white/90">
            È sempre uguale: cambia solo il nome della lista. Funziona con tre elementi e con trecento, e anche dopo un push, perché
            {' '}<strong>length si aggiorna da solo</strong>.
          </p>
        </div>

        <p className="text-gray-700 mb-4">
          Con <code className="bg-gray-100 px-2 py-1 rounded">join</code> gli elementi escono tutti uguali. Con il ciclo decidi tu che cosa scrivere
          per ognuno: qui sotto ogni nome ha davanti il suo <strong>numero</strong>, che è <code className="bg-gray-100 px-2 py-1 rounded">i + 1</code>
          {' '}perché le persone contano da 1.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="L'Appello"
          description="Premi il pulsante: il ciclo passa tutti i nomi del registro e li numera"
          height="330px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #e0f2f1;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .registro {
      padding: 15px;
      font-size: 18px;
      line-height: 1.6;
      background-color: white;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h2>📒 Il registro</h2>

  <button id="btnAppello">Fai l'appello</button>

  <p class="registro" id="registro">Il registro è chiuso</p>

  <script>
    let nomi = ["Aisha", "Davide", "Giulia", "Marco", "Sofia"];

    function faiAppello() {
      let testo = "";

      for (let i = 0; i < nomi.length; i++) {
        testo = testo + (i + 1) + ". " + nomi[i] + ": presente!<br>";
      }

      document.getElementById("registro").innerHTML = testo;
    }

    document.getElementById("btnAppello").addEventListener("click", faiAppello);
  </script>
</body>
</html>`}
        />

        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded mt-6">
          <h3 className="font-bold text-blue-800 mb-2">🧺 Il cestino, di nuovo</h3>
          <p className="text-gray-700">
            <code className="bg-blue-100 px-1 rounded">testo</code> nasce vuoto prima del ciclo. A ogni giro gli si attacca una riga intera, che
            finisce con <code className="bg-blue-100 px-1 rounded">&lt;br&gt;</code> per andare a capo. Solo <strong>dopo la graffa che chiude il
            for</strong> il testo completo va in pagina con innerHTML.
          </p>
        </div>
      </section>

      {/* for + if */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🔀 Decidere per Ogni Elemento</h2>

        <p className="text-lg mb-4">
          Dentro le graffe del for puoi mettere tutto quello che conosci, anche un <code className="bg-gray-100 px-2 py-1 rounded">if</code>. Così
          la decisione viene presa <strong>da capo a ogni giro</strong>, guardando l&apos;elemento di quel giro.
        </p>

        <CodeExample
          title="Un if dentro il for"
          code={`let voti = [7, 5, 8];

for (let i = 0; i < voti.length; i++) {
  if (voti[i] >= 6) {
    console.log(voti[i] + " è sufficiente");
  } else {
    console.log(voti[i] + " è da recuperare");
  }
}

// 7 è sufficiente
// 5 è da recuperare
// 8 è sufficiente`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded mt-6 mb-6">
          <h3 className="font-bold text-green-800 mb-2">📐 Le graffe dentro le graffe</h3>
          <p className="text-gray-700">
            Adesso ci sono graffe una dentro l&apos;altra: quelle della funzione, quelle del for, quelle dell&apos;if. Ogni volta che ne apri una,
            sposta le righe dentro <strong>più a destra</strong> (con il tasto Tab) e chiudila subito. Guardando i rientri vedi a colpo d&apos;occhio
            che cosa sta dentro che cosa.
          </p>
        </div>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="I Voti del Quadrimestre"
          description="Il ciclo guarda un voto alla volta e decide il simbolo da mettergli accanto"
          height="360px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fff8e1;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .voti {
      padding: 15px;
      font-size: 20px;
      line-height: 1.6;
      background-color: white;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h2>📝 I miei voti</h2>

  <button id="btnControlla">Controlla i voti</button>

  <p class="voti" id="voti">7 - 5 - 8 - 4 - 6 - 9</p>

  <script>
    let voti = [7, 5, 8, 4, 6, 9];

    function controlla() {
      let testo = "";

      for (let i = 0; i < voti.length; i++) {
        if (voti[i] >= 6) {
          testo = testo + "✅ " + voti[i] + "<br>";
        } else {
          testo = testo + "❌ " + voti[i] + " da recuperare<br>";
        }
      }

      document.getElementById("voti").innerHTML = testo;
    }

    document.getElementById("btnControlla").addEventListener("click", controlla);
  </script>
</body>
</html>`}
        />
      </section>

      {/* Sommare e contare */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🧺 Sommare e Contare</h2>

        <p className="text-lg mb-4">
          Il cestino non raccoglie solo testi. Se parte da <strong>0</strong> e a ogni giro gli aggiungi l&apos;elemento, alla fine contiene la
          {' '}<strong>somma</strong> di tutta la lista. Se invece gli aggiungi 1 solo quando una condizione è vera, alla fine dice
          {' '}<strong>quanti</strong> elementi la rispettano.
        </p>

        <CodeExample
          title="La somma dei voti e quanti sono insufficienti"
          code={`let voti = [7, 5, 8, 4];
let somma = 0;
let insufficienti = 0;

for (let i = 0; i < voti.length; i++) {
  somma = somma + voti[i];

  if (voti[i] < 6) {
    insufficienti++;
  }
}

// somma vale 24, insufficienti vale 2
// la media è somma / voti.length, cioè 6`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mt-6 mb-6 overflow-x-auto">
          <p className="font-bold text-gray-900 mb-3">🔍 La somma che cresce</p>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="py-2 pr-4">i</th>
                <th className="py-2 pr-4">voti[i]</th>
                <th className="py-2">somma dopo il giro</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">0</td><td className="py-1 pr-4">7</td><td className="py-1">0 + 7 = 7</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">1</td><td className="py-1 pr-4">5</td><td className="py-1">7 + 5 = 12</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">2</td><td className="py-1 pr-4">8</td><td className="py-1">12 + 8 = 20</td></tr>
              <tr><td className="py-1 pr-4">3</td><td className="py-1 pr-4">4</td><td className="py-1">20 + 4 = 24</td></tr>
            </tbody>
          </table>
        </div>

        <p className="text-gray-700 mb-4">
          Nella demo ci sono <strong>due liste che vanno insieme</strong>: i prodotti e i loro prezzi, nello stesso ordine. Lo stesso
          {' '}<code className="bg-gray-100 px-2 py-1 rounded">i</code> prende il prodotto da una e il prezzo dall&apos;altra.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="Lo Scontrino"
          description="Premi il pulsante: il ciclo scrive una riga per prodotto e intanto somma i prezzi"
          height="380px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #e8f5e9;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .scontrino {
      padding: 15px;
      font-size: 18px;
      line-height: 1.6;
      background-color: white;
      border-radius: 10px;
    }
    .totale {
      font-size: 22px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h2>🛒 La cartoleria</h2>

  <button id="btnConto">Fai il conto</button>

  <p class="scontrino" id="scontrino">Il carrello è pronto</p>
  <p class="totale" id="totale"></p>

  <script>
    let prodotti = ["Quaderno", "Penna", "Astuccio", "Colla"];
    let prezzi = [3, 1, 12, 2];

    function faiConto() {
      let testo = "";
      let totale = 0;

      for (let i = 0; i < prodotti.length; i++) {
        testo = testo + prodotti[i] + ": " + prezzi[i] + " €<br>";
        totale = totale + prezzi[i];
      }

      document.getElementById("scontrino").innerHTML = testo;
      document.getElementById("totale").innerHTML = "Totale: " + totale + " €";
    }

    document.getElementById("btnConto").addEventListener("click", faiConto);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
            <h3 className="font-bold text-blue-800 mb-2">🧠 Il cestino nasce prima del ciclo</h3>
            <p className="text-gray-700">
              <code className="bg-blue-100 px-1 rounded">let totale = 0</code> sta <strong>dentro la funzione ma prima del for</strong>. Dentro la
              funzione, perché a ogni clic il conto riparte da zero. Prima del for, perché deve ricordare la somma da un giro all&apos;altro.
            </p>
          </div>
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded">
            <h3 className="font-bold text-yellow-800 mb-2">⚠️ Il ciclo che non finisce mai</h3>
            <p className="text-gray-700">
              Se la condizione non diventa mai falsa (per esempio scrivi <code className="bg-yellow-100 px-1 rounded">i--</code> al posto di
              {' '}<code className="bg-yellow-100 px-1 rounded">i++</code>), il ciclo gira per sempre e la pagina si blocca. Niente paura: chiudi la
              scheda del browser, correggi il passo e riapri.
            </p>
          </div>
        </div>
      </section>

      {/* Errori Tipici */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🐛 Errori Tipici</h2>

        <div className="space-y-6">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 1: Le virgole al posto dei punti e virgola</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`for (let i = 0, i < 5, i++) {`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < 5; i++) {`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Le tre parti del for si separano con il <strong>punto e virgola</strong>, non con la virgola. La console segnala un errore di scrittura
              (SyntaxError) e di tutto lo script non parte niente, nemmeno i pulsanti.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 2: Un giro di troppo</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i <= amici.length; i++) {`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < amici.length; i++) {`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Con <code className="bg-white px-1 rounded">&lt;=</code> il ciclo fa anche il giro con i uguale a length, dove non c&apos;è nessun
              elemento: in fondo alla lista compare una riga con <strong>undefined</strong>, e una somma diventa <strong>NaN</strong>. Con le liste
              si usa <code className="bg-white px-1 rounded">&lt;</code>.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 3: La lista intera al posto dell&apos;elemento</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < amici.length; i++) {
  testo = testo + amici + "<br>";
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < amici.length; i++) {
  testo = testo + amici[i] + "<br>";
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Senza <code className="bg-white px-1 rounded">[i]</code> a ogni giro scrivi <strong>tutta la lista</strong>: tre amici, tre righe
              uguali con &quot;Luca,Sara,Omar&quot;. Dentro il ciclo l&apos;elemento del giro è sempre <code className="bg-white px-1 rounded">lista[i]</code>.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 4: Il cestino creato dentro il ciclo</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < voti.length; i++) {
  let somma = 0;
  somma = somma + voti[i];
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let somma = 0;

for (let i = 0; i < voti.length; i++) {
  somma = somma + voti[i];
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              A ogni giro la somma verrebbe ricreata da zero, e in più <strong>fuori dalle graffe del for non esiste</strong>: se la usi dopo il
              ciclo la console dice <code className="bg-white px-1 rounded">somma is not defined</code>. Il cestino si crea prima del for.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 5: Scrivere in pagina a ogni giro</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`for (let i = 0; i < amici.length; i++) {
  document.getElementById("lista").innerHTML = amici[i];
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let testo = "";

for (let i = 0; i < amici.length; i++) {
  testo = testo + amici[i] + "<br>";
}

document.getElementById("lista").innerHTML = testo;`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              <code className="bg-white px-1 rounded">innerHTML = ...</code> <strong>sostituisce</strong> quello che c&apos;era: ogni giro cancella
              il precedente, e in pagina resta solo l&apos;<strong>ultimo</strong> amico. Prima riempi il cestino, poi scrivi una volta sola, dopo il
              ciclo.
            </p>
          </div>
        </div>
      </section>

      {/* Esercizio Guidato */}
      <Exercise
        title="🎯 Esercizio Guidato: Le Spese della Settimana"
        steps={[
          'Crea una cartella "spese-settimana" in VS Code',
          'Dentro la cartella, crea un file "index.html"',
          {
            text: 'Scrivi la struttura HTML: un titolo, un form con una casella per i numeri e il pulsante Aggiungi, e tre paragrafi vuoti che riempirà JavaScript (la lista, il totale, le spese grandi)',
            code: paginaEsercizio('', ''),
            language: 'html',
          },
          {
            text: 'Aggiungi il CSS: un quaderno bianco al centro, con una striscia verde in alto',
            code: paginaEsercizio(STILE_ESERCIZIO, ''),
            language: 'html',
          },
          {
            text: 'La lista: crea l\'array spese con quattro numeri, fuori dalle funzioni. Poi scrivi mostraSpese: un cestino testo che parte vuoto, un ciclo for che per ogni spesa aggiunge una riga con il numero d\'ordine (i + 1) e l\'importo, e dopo il ciclo il testo in pagina. In fondo allo script chiamala. Prova: compaiono le quattro spese numerate',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_LISTA),
            language: 'html',
            highlightLines: [76, 78, 79, 81, 82, 83, 85, 86, 88],
          },
          {
            text: 'Il totale: un secondo cestino, totale, che parte da 0. Dentro lo stesso ciclo aggiungigli la spesa del giro; dopo il ciclo scrivilo nel paragrafo totale. Prova: 12 + 3 + 25 + 8 fa 48',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_TOTALE),
            language: 'html',
            highlightLines: [80, 84, 88],
          },
          {
            text: 'Le spese grandi: dentro il ciclo, un if controlla la spesa del giro. Se supera i 10 euro le attacca una fiamma e aumenta di 1 il contatore grandi. Per questo la riga si costruisce in tre pezzi: prima numero e importo, poi (forse) la fiamma, poi il <br>. Prova: le fiamme sono due',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_GRANDI),
            language: 'html',
            highlightLines: [81, 84, 86, 87, 88, 89, 91, 97],
          },
          {
            text: 'Aggiungere una spesa: la funzione aggiungi parte con il submit del form, legge la casella con Number e, se il numero è maggiore di 0, lo mette nella lista con push e ridisegna tutto con mostraSpese. Il ciclo non va toccato: con una spesa in più fa un giro in più da solo',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_AGGIUNGI),
            language: 'html',
            highlightLines: [100, 101, 102, 104, 105, 106, 107, 108, 109, 110, 111, 113],
          },
          'Apri la pagina e prova tutto: aggiungi 4, poi 30, poi premi Aggiungi con la casella vuota. La lista si allunga, il totale sale e le fiamme compaiono solo sulle spese grandi. Hai scritto un programma che funziona con quattro spese come con quaranta! 🎉'
        ]}
        experiments={[
          'Cambia la soglia delle spese grandi da 10 a 20 euro, nell\'if e nella frase: quante fiamme restano?',
          'Sotto il totale scrivi anche la media: totale / spese.length. Serve un paragrafo nuovo con un suo id',
          'Scrivi la lista al contrario, dall\'ultima spesa alla prima: il ciclo parte da spese.length - 1, continua finché i >= 0 e come passo ha i--',
          'Trova la spesa più alta: un cestino massima che parte da 0 e, dentro il ciclo, un if che lo cambia quando spese[i] è più grande di massima',
          'Aggiungi una seconda lista, giorni, con quattro nomi di giorni: nella riga scrivi giorni[i] al posto del numero d\'ordine. Che cosa compare per le spese aggiunte dopo, e perché?',
        ]}
      />

      {/* Checklist Finale */}
      <section className="mb-12 mt-12">
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>✅</span> Hai Completato la Lezione!
          </h2>
          <p className="text-gray-700 mb-4">
            Ora non conta più quanto è lunga la lista: le istruzioni le scrivi una volta, e il ciclo fa il resto. 🔁
          </p>
          <div className="bg-white rounded p-4 border border-green-200">
            <p className="font-bold text-gray-900 mb-2">Cosa hai imparato:</p>
            <ul className="space-y-1 text-gray-700">
              <li>✅ Ripetere le istruzioni con <strong>for</strong> e le sue tre parti: partenza, condizione, passo</li>
              <li>✅ Usare il contatore <strong>i</strong> dentro il ciclo</li>
              <li>✅ Scorrere una lista con <strong>i &lt; lista.length</strong> e <strong>lista[i]</strong></li>
              <li>✅ Costruire un testo con un cestino che parte vuoto e cresce a ogni giro</li>
              <li>✅ Mettere un <strong>if dentro il for</strong> per decidere elemento per elemento</li>
              <li>✅ <strong>Sommare</strong> e <strong>contare</strong> con un cestino che parte da 0</li>
              <li>✅ Scrivere in pagina una volta sola, dopo il ciclo</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Sfida Opzionale */}
      <Challenge
        title="Il Registro di Classe"
        description="Il registro di una materia: per ogni allievo il nome e il voto, con la media della classe e il conto di chi deve recuperare."
        requirements={[
          'Due array che vanno insieme: nomi (almeno cinque) e voti (un voto per ogni nome, nello stesso ordine)',
          'Una funzione mostraRegistro che con un ciclo for scrive una riga per allievo: il nome, il voto e ✅ se il voto è almeno 6, altrimenti ❌',
          'Sotto la lista, la media della classe: la somma dei voti divisa per quanti sono',
          'Sotto la media, quanti allievi devono recuperare',
          'Un form con due caselle (nome e voto) per aggiungere un allievo: un push per ogni lista, poi si ridisegna tutto',
          'Bonus: in fondo, il nome dell\'allievo con il voto più alto'
        ]}
        hint="Parti dallo Scontrino: anche lì ci sono due liste scorse con lo stesso i. Ti servono tre cestini creati prima del ciclo: il testo (vuoto), la somma (0) e i recuperi (0). Per il bonus tieni due variabili, votoMigliore che parte da 0 e nomeMigliore che parte vuota: dentro il ciclo, se voti[i] è più grande di votoMigliore, cambiale tutte e due."
      />

      {/* Riepilogo Finale */}
      <section className="mt-12 bg-gradient-to-r from-teal-500 to-cyan-600 text-white p-8 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">🎉 Ottimo Lavoro!</h2>
        <p className="text-xl mb-4">
          Una riga scritta una volta, eseguita per ogni elemento: il ciclo for è nel tuo zaino! 🔁
        </p>
        <div className="bg-black/20 p-4 rounded border-2 border-white/30">
          <p className="font-bold mb-2 text-yellow-200">🚀 Comandi JavaScript Totali Imparati: 28</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>console.log() - Stampa nella console (Lezione 1)</li>
            <li>function - Blocco di istruzioni (Lezione 2)</li>
            <li>document.getElementById() - Trova un elemento tramite il suo id (Lezione 2)</li>
            <li>addEventListener() - Esegue una funzione quando succede qualcosa (Lezione 2)</li>
            <li>alert() - Mostra messaggi popup (Lezione 3)</li>
            <li>prompt() - Chiede input all&apos;utente (Lezione 3)</li>
            <li>confirm() - Chiede conferma OK/Annulla (Lezione 3)</li>
            <li>let / const - Dichiara variabili (Lezione 3)</li>
            <li>.innerHTML - Cambia contenuto HTML (Lezione 4)</li>
            <li>.textContent - Cambia solo testo (Lezione 4)</li>
            <li>.style - Cambia l&apos;aspetto di un elemento (Lezione 5)</li>
            <li>if / else / else if - Fa scegliere a JavaScript cosa fare (Lezione 6)</li>
            <li>Number() - Trasforma un testo in numero (Lezione 6)</li>
            <li>+ - * / % - Operatori matematici (Lezione 7)</li>
            <li>++ / -- - Aumenta o diminuisce di 1 (Lezione 7)</li>
            <li>.value - Legge cosa c&apos;è scritto in una casella (Lezione 7)</li>
            <li>&amp;&amp; / || / ! - Operatori logici: E, O, NON (Lezione 8)</li>
            <li>return - Restituisce un risultato; i parametri ricevono i valori (Lezione 9)</li>
            <li>input / change / keydown / submit - Altri eventi da ascoltare con addEventListener (Lezione 10)</li>
            <li>event.key / event.preventDefault() - Il tasto premuto e lo stop al ricaricamento del form (Lezione 10)</li>
            <li>classList.add / remove / toggle / contains - Mette, toglie, alterna e cerca le classi CSS (Lezione 11)</li>
            <li>document.body - Il body di tutta la pagina, senza bisogno di id (Lezione 11)</li>
            <li>[ ] e [indice] - Crea una lista e prende o cambia un elemento, contando da 0 (Lezione 12)</li>
            <li>.length - Dice quanti elementi ha la lista (Lezione 12)</li>
            <li>.push() - Aggiunge un elemento in fondo alla lista (Lezione 12)</li>
            <li>.join() - Unisce gli elementi in un testo, con il separatore che scegli (Lezione 12)</li>
            <li>for - Ripete le istruzioni fra le graffe, anche una volta per ogni elemento di una lista (Lezione 13) ✨ NUOVO</li>
          </ul>
          <p className="font-bold mt-4 mb-2 text-yellow-200">💡 Concetti Chiave:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Il for ha tre parti separate da punti e virgola: partenza, condizione, passo</li>
            <li>Per scorrere una lista: i parte da 0 e continua finché i &lt; lista.length</li>
            <li>Dentro il ciclo l&apos;elemento del giro è lista[i]</li>
            <li>Il cestino (testo vuoto, oppure 0) si crea prima del ciclo e cresce a ogni giro</li>
            <li>In pagina si scrive una volta sola, dopo il ciclo</li>
          </ul>
        </div>
        <p className="text-lg font-semibold mt-4">
          Prossima lezione: <strong>il Ciclo while</strong>! Ripetere finché serve, senza sapere prima quante volte ⏳
        </p>
      </section>

      {/* Allenati nell'Officina */}
      <AllenatiOfficina lezioneSlug="lezione-13-ciclo-for" />

      {/* Prossimi Passi */}
      <section className="mb-12 mt-12">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🚀 Prossimi Passi
          </h2>
          <p className="text-gray-700 mb-4">
            Con il for sai sempre <strong>quanti giri</strong> farai: cinque, oppure uno per ogni elemento della lista. Ma certe volte non lo puoi
            sapere prima: quante volte devi tirare il dado prima che esca un 6? Quante domande servono prima che l&apos;utente indovini il numero
            segreto?
          </p>
          <p className="text-gray-700">
            Nella prossima lezione imparerai il <strong>ciclo while</strong>: ripete le istruzioni <strong>finché una condizione resta vera</strong>,
            e si ferma appena diventa falsa. ⏳
          </p>
        </div>
      </section>

    </LessonLayout>
  );
}
