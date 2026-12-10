import { getLezioniByModuloSlug } from '@/lib/moduli';
import LessonLayout from '@/components/layout/LessonLayout';
import LessonHeader from '@/components/layout/LessonHeader';
import CodeExample from '@/components/didattica/CodeExample';
import Exercise from '@/components/didattica/Exercise';
import JavaScriptDemo from '@/components/didattica/JavaScriptDemo';
import Challenge from '@/components/didattica/Challenge';
import AllenatiOfficina from '@/components/didattica/AllenatiOfficina';

/* La pagina dell'esercizio guidato, uguale a ogni passo tranne il CSS e lo script: così i numeri
 * delle righe evidenziate restano gli stessi. Con il CSS lo script comincia alla riga 63. */
const STILE_ESERCIZIO = `  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #ede7f6;
    }

    .gioco {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      text-align: center;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #5e35b1;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    button {
      padding: 12px 25px;
      font-size: 18px;
      border: none;
      border-radius: 8px;
      background-color: #5e35b1;
      color: white;
      cursor: pointer;
    }

    .esito {
      font-size: 20px;
      font-weight: bold;
      color: #4527a0;
    }

    .storia {
      font-size: 16px;
      line-height: 1.7;
      color: #616161;
    }
  </style>
`;

function paginaEsercizio(stile: string, script: string): string {
  return `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Indovina il Numero</title>
${stile}</head>
<body>

  <div class="gioco">
    <h1>🔮 Indovina il numero</h1>
    <p>Ho pensato un numero da 1 a 20. Riesci a trovarlo?</p>

    <button id="btnGioca">Gioca</button>

    <p class="esito" id="esito"></p>
    <p class="storia" id="storia"></p>
  </div>
${script}
</body>
</html>`;
}

const NUMERO_A_CASO = `    function numeroACaso() {
      return Math.floor(Math.random() * 20) + 1;
    }
`;

const SCRIPT_SEGRETO = `
  <script>
${NUMERO_A_CASO}
    function gioca() {
      let segreto = numeroACaso();

      document.getElementById("esito").innerHTML = "Il numero segreto è " + segreto;
    }

    document.getElementById("btnGioca").addEventListener("click", gioca);
  </script>
`;

const SCRIPT_UNA_DOMANDA = `
  <script>
${NUMERO_A_CASO}
    function gioca() {
      let segreto = numeroACaso();
      let tentativo = Number(prompt("Che numero ho pensato? (da 1 a 20)"));

      if (tentativo === segreto) {
        document.getElementById("esito").innerHTML = "🎉 Indovinato!";
      } else {
        document.getElementById("esito").innerHTML = "No! Il numero era " + segreto;
      }
    }

    document.getElementById("btnGioca").addEventListener("click", gioca);
  </script>
`;

const SCRIPT_FINCHE = `
  <script>
${NUMERO_A_CASO}
    function gioca() {
      let segreto = numeroACaso();
      let domanda = "Che numero ho pensato? (da 1 a 20)";
      let tentativo;

      do {
        tentativo = Number(prompt(domanda));

        if (tentativo < segreto) {
          domanda = tentativo + " è troppo basso. Riprova:";
        } else {
          domanda = tentativo + " è troppo alto. Riprova:";
        }
      } while (tentativo !== segreto);

      document.getElementById("esito").innerHTML = "🎉 Indovinato! Era proprio " + segreto;
    }

    document.getElementById("btnGioca").addEventListener("click", gioca);
  </script>
`;

const SCRIPT_TENTATIVI = `
  <script>
${NUMERO_A_CASO}
    function gioca() {
      let segreto = numeroACaso();
      let domanda = "Che numero ho pensato? (da 1 a 20)";
      let tentativo;
      let tentativi = 0;

      do {
        tentativo = Number(prompt(domanda));
        tentativi++;

        if (tentativo < segreto) {
          domanda = tentativo + " è troppo basso. Riprova:";
        } else {
          domanda = tentativo + " è troppo alto. Riprova:";
        }
      } while (tentativo !== segreto && tentativi < 5);

      if (tentativo === segreto) {
        document.getElementById("esito").innerHTML = "🎉 Indovinato in " + tentativi + " tentativi!";
      } else {
        document.getElementById("esito").innerHTML = "😢 Tentativi finiti! Il numero era " + segreto;
      }
    }

    document.getElementById("btnGioca").addEventListener("click", gioca);
  </script>
`;

const SCRIPT_STORIA = `
  <script>
${NUMERO_A_CASO}
    function gioca() {
      let segreto = numeroACaso();
      let domanda = "Che numero ho pensato? (da 1 a 20)";
      let tentativo;
      let tentativi = 0;
      let righe = "";

      do {
        tentativo = Number(prompt(domanda));
        tentativi++;
        righe = righe + "Tentativo " + tentativi + ": " + tentativo;

        if (tentativo < segreto) {
          domanda = tentativo + " è troppo basso. Riprova:";
          righe = righe + " ⬆️ più su<br>";
        } else if (tentativo > segreto) {
          domanda = tentativo + " è troppo alto. Riprova:";
          righe = righe + " ⬇️ più giù<br>";
        } else {
          righe = righe + " ✅<br>";
        }
      } while (tentativo !== segreto && tentativi < 5);

      if (tentativo === segreto) {
        document.getElementById("esito").innerHTML = "🎉 Indovinato in " + tentativi + " tentativi!";
      } else {
        document.getElementById("esito").innerHTML = "😢 Tentativi finiti! Il numero era " + segreto;
      }

      document.getElementById("storia").innerHTML = righe;
    }

    document.getElementById("btnGioca").addEventListener("click", gioca);
  </script>
`;

export default function Lezione14CicloWhile() {
  const lezioni = getLezioniByModuloSlug('modulo-4-javascript');

  return (
    <LessonLayout
      moduloSlug="modulo-4-javascript"
      moduloTitolo="Modulo 4: JavaScript - Interattività"
      lezioni={lezioni}
      lezioneSlug="lezione-14-ciclo-while"
      lezioneTitolo="Il Ciclo while"
    >
      <LessonHeader
        numero={14}
        titolo="Il Ciclo while"
        durata="2 ore"
        difficolta="media"
        obiettivi={[
          'Ripetere le istruzioni finché una condizione resta vera, con il ciclo while',
          'Scegliere fra for e while: quando sai quanti giri servono e quando no',
          'Creare numeri a caso con Math.random e Math.floor, per dadi e numeri segreti',
          'Usare do...while quando il primo giro va fatto in ogni caso, ed evitare il ciclo che non finisce mai'
        ]}
      />

      {/* Introduzione */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">Finché Non Esce il 6</h2>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-lg mb-6">
          <p className="text-xl mb-4">
            Devi tirare un dado <strong>finché non esce il 6</strong>. Quanti giri metti nel for? Tre? Dieci? Cinquanta?
          </p>
          <p className="text-2xl font-bold">
            Non lo sai. E non lo può sapere nessuno, prima di tirare. 🎲
          </p>
        </div>

        <p className="text-lg mb-6">
          Il <strong>for</strong> è perfetto quando i giri li conosci prima: cinque saluti, un giro per ogni elemento della lista. Ma tante
          ripetizioni della vita vera non hanno un numero: <strong>mescoli finché</strong> lo zucchero è sciolto, <strong>ripassi finché</strong> la
          poesia la sai, <strong>metti da parte</strong> la paghetta <strong>finché</strong> basta per le cuffie. Non conti i giri: guardi una
          {' '}<strong>condizione</strong>, e ti fermi quando cambia. In JavaScript questo ciclo si scrive con la parola <strong>while</strong>, che
          in inglese vuol dire proprio &quot;finché&quot;.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 my-8">
          <div className="bg-indigo-50 p-5 rounded-lg border-2 border-indigo-200">
            <div className="text-4xl mb-3">⏳</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">while</h3>
            <p className="text-gray-600 text-sm">
              Ripete <strong>finché</strong> la condizione è vera
            </p>
          </div>

          <div className="bg-purple-50 p-5 rounded-lg border-2 border-purple-200">
            <div className="text-4xl mb-3">🎲</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">Math.random()</h3>
            <p className="text-gray-600 text-sm">
              Un numero <strong>a caso</strong>, diverso ogni volta
            </p>
          </div>

          <div className="bg-violet-50 p-5 rounded-lg border-2 border-violet-200">
            <div className="text-4xl mb-3">🔂</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">do...while</h3>
            <p className="text-gray-600 text-sm">
              <strong>Prima fa</strong> un giro, <strong>poi chiede</strong> se continuare
            </p>
          </div>

          <div className="bg-amber-50 p-5 rounded-lg border-2 border-amber-200">
            <div className="text-4xl mb-3">♾️</div>
            <h3 className="font-bold text-gray-900 mb-2">Il ciclo infinito</h3>
            <p className="text-gray-600 text-sm">
              Il pericolo da <strong>riconoscere</strong> ed evitare
            </p>
          </div>
        </div>
      </section>

      {/* Il while */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">⏳ Il while: Ripetere Finché Serve</h2>

        <p className="text-lg mb-4">
          Partiamo da quello che conosci. Ecco gli stessi cinque giri, scritti con il for e con il while.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-6 items-start">
          <CodeExample
            title="Con il for: tutto in una riga"
            code={`for (let i = 0; i < 5; i++) {
  console.log("Giro numero " + i);
}`}
            language="javascript"
          />
          <CodeExample
            title="Con il while: le tre parti le metti tu"
            code={`let i = 0;

while (i < 5) {
  console.log("Giro numero " + i);
  i++;
}`}
            language="javascript"
          />
        </div>

        <p className="text-gray-700 mb-4">
          Le tre parti del for ci sono ancora, ma <strong>sparse</strong>: la partenza sta prima del ciclo, il passo sta dentro le graffe. Fra le
          tonde del while resta <strong>solo la condizione</strong>.
        </p>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-lg mb-6">
          <h3 className="text-xl font-bold mb-3 text-white">📘 Come Funziona</h3>
          <div className="bg-black/30 p-4 rounded border-2 border-white/30">
            <p className="font-mono text-yellow-200">while (condizione) {'{'}</p>
            <p className="font-mono text-yellow-200 pl-4">istruzioni da ripetere</p>
            <p className="font-mono text-yellow-200">{'}'}</p>
          </div>
          <ul className="text-sm mt-3 text-white/90 space-y-1">
            <li>• <strong>Prima di ogni giro</strong> JavaScript controlla la condizione: se è vera fa il giro, se è falsa il ciclo finisce.</li>
            <li>• Se la condizione è falsa già la prima volta, il ciclo fa <strong>zero giri</strong>.</li>
            <li>• Dentro le graffe qualcosa deve <strong>cambiare</strong>, altrimenti la condizione resta vera per sempre.</li>
          </ul>
        </div>

        <p className="text-gray-700 mb-4">
          Se le parti sono le stesse, a che cosa serve il while? Serve quando <strong>i giri non li puoi contare prima</strong>. Le cuffie costano
          30 euro e metti da parte 8 euro a settimana: quante settimane ci vogliono? Si potrebbe fare una divisione, ma guarda come ragiona il ciclo:
          {' '}<strong>finché i risparmi non bastano</strong>, passa un&apos;altra settimana.
        </p>

        <CodeExample
          title="Quante settimane per comprare le cuffie?"
          code={`let prezzo = 30;
let risparmi = 0;
let settimane = 0;

while (risparmi < prezzo) {
  risparmi = risparmi + 8;
  settimane++;
}

// dopo il ciclo: settimane vale 4, risparmi vale 32`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mt-6 mb-6 overflow-x-auto">
          <p className="font-bold text-gray-900 mb-3">🔍 Che cosa succede, un giro alla volta</p>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="py-2 pr-4">risparmi vale</th>
                <th className="py-2 pr-4">risparmi &lt; 30 ?</th>
                <th className="py-2">Che cosa fa</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">0</td><td className="py-1 pr-4">vero</td><td className="py-1">risparmi diventa 8, settimane diventa 1</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">8</td><td className="py-1 pr-4">vero</td><td className="py-1">risparmi diventa 16, settimane diventa 2</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">16</td><td className="py-1 pr-4">vero</td><td className="py-1">risparmi diventa 24, settimane diventa 3</td></tr>
              <tr className="border-b border-gray-200"><td className="py-1 pr-4">24</td><td className="py-1 pr-4">vero</td><td className="py-1">risparmi diventa 32, settimane diventa 4</td></tr>
              <tr><td className="py-1 pr-4">32</td><td className="py-1 pr-4 text-red-600 font-bold">falso</td><td className="py-1">il ciclo finisce: si passa alla riga dopo la graffa</td></tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 mt-3">
            Nel codice il numero 4 non c&apos;è scritto da nessuna parte: l&apos;ha <strong>trovato il ciclo</strong>. Cambia il prezzo o la paghetta
            e i giri cambiano da soli.
          </p>
        </div>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="Il Salvadanaio"
          description="Scrivi quanto costa quello che vuoi e quanto metti da parte: il ciclo conta le settimane"
          height="340px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fce4ec;
    }
    input {
      width: 80px;
      padding: 8px;
      font-size: 16px;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .risposta {
      font-size: 20px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h2>🐷 Il salvadanaio</h2>

  <p>Costa <input type="number" id="prezzo" value="60"> €</p>
  <p>Ogni settimana metto da parte <input type="number" id="paghetta" value="8"> €</p>

  <button id="btnCalcola">Quanto ci metto?</button>

  <p class="risposta" id="risposta"></p>

  <script>
    function calcola() {
      let prezzo = Number(document.getElementById("prezzo").value);
      let paghetta = Number(document.getElementById("paghetta").value);
      let risparmi = 0;
      let settimane = 0;

      if (paghetta < 1) {
        document.getElementById("risposta").innerHTML = "⚠️ Devi mettere da parte almeno 1 euro!";
      } else {
        while (risparmi < prezzo) {
          risparmi = risparmi + paghetta;
          settimane++;
        }

        document.getElementById("risposta").innerHTML = "Ti servono " + settimane + " settimane: avrai " + risparmi + " €";
      }
    }

    document.getElementById("btnCalcola").addEventListener("click", calcola);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-5">
            <p className="font-bold text-indigo-800 mb-2">🧺 I cestini ci sono ancora</p>
            <p className="text-gray-700 text-sm">
              <code className="bg-indigo-100 px-1 rounded">risparmi</code> e <code className="bg-indigo-100 px-1 rounded">settimane</code> nascono
              a 0 <strong>prima del ciclo</strong> e crescono a ogni giro, come la somma e il contatore della Lezione 13. La differenza è che qui uno
              dei due sta anche <strong>nella condizione</strong>.
            </p>
          </div>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-5">
            <p className="font-bold text-amber-800 mb-2">🛑 Perché l&apos;if sulla paghetta?</p>
            <p className="text-gray-700 text-sm">
              Con una paghetta di 0 euro i risparmi non salirebbero mai: la condizione resterebbe vera <strong>per sempre</strong> e la pagina si
              bloccherebbe. L&apos;if controlla i dati <strong>prima</strong> di far partire il ciclo.
            </p>
          </div>
        </div>
      </section>

      {/* Numeri a caso */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🎲 Numeri a Caso: il Dado</h2>

        <p className="text-lg mb-4">
          Per tirare un dado serve una cosa nuova: un numero che <strong>cambia ogni volta</strong>, senza che lo decida nessuno. JavaScript ha un
          comando apposta, <code className="bg-gray-100 px-2 py-1 rounded text-blue-600">Math.random()</code>: ogni volta che lo chiami restituisce
          un numero a caso <strong>fra 0 e 1</strong>, con tante cifre dopo la virgola (1 non esce mai).
        </p>

        <CodeExample
          title="Ogni chiamata, un numero diverso"
          code={`console.log(Math.random());   // 0.3745401188473625
console.log(Math.random());   // 0.9507143064099162
console.log(Math.random());   // 0.0580836121681995`}
          language="javascript"
        />

        <p className="text-gray-700 mt-4 mb-4">
          Un numero con la virgola fra 0 e 1 non è un dado. Per ottenere un numero intero da 1 a 6 servono <strong>tre mosse</strong>, e la seconda
          usa un altro comando: <code className="bg-gray-100 px-2 py-1 rounded text-blue-600">Math.floor()</code>, che <strong>taglia via</strong>
          {' '}tutto quello che c&apos;è dopo la virgola.
        </p>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-5">
            <p className="font-mono font-bold text-indigo-800 mb-2">Math.random() * 6</p>
            <p className="font-bold text-gray-900 mb-1">1. Allarga</p>
            <p className="text-gray-700 text-sm">
              Moltiplicato per 6, il numero a caso va <strong>da 0 a 5,99...</strong> Per esempio 0,37 diventa 2,24.
            </p>
          </div>
          <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-5">
            <p className="font-mono font-bold text-purple-800 mb-2">Math.floor(...)</p>
            <p className="font-bold text-gray-900 mb-1">2. Taglia la virgola</p>
            <p className="text-gray-700 text-sm">
              2,24 diventa <strong>2</strong>. Adesso i numeri possibili sono sei: 0, 1, 2, 3, 4 e 5.
            </p>
          </div>
          <div className="bg-violet-50 border-2 border-violet-200 rounded-lg p-5">
            <p className="font-mono font-bold text-violet-800 mb-2">... + 1</p>
            <p className="font-bold text-gray-900 mb-1">3. Sposta di uno</p>
            <p className="text-gray-700 text-sm">
              Un dado non ha lo 0: aggiungendo 1 i numeri diventano <strong>1, 2, 3, 4, 5 e 6</strong>.
            </p>
          </div>
        </div>

        <p className="text-gray-700 mb-4">
          La riga è lunga e serve spesso: conviene chiuderla in una <strong>funzione con il return</strong>, come quelle della Lezione 9. Da lì in
          poi, per tirare il dado basta scrivere <code className="bg-gray-100 px-2 py-1 rounded">tiraDado()</code>.
        </p>

        <CodeExample
          title="La funzione del dado"
          code={`function tiraDado() {
  return Math.floor(Math.random() * 6) + 1;
}

let dado = tiraDado();   // un numero a caso da 1 a 6`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded mt-6 mb-6">
          <h3 className="font-bold text-blue-800 mb-2">🔧 Il 6 lo decidi tu</h3>
          <p className="text-gray-700">
            Il numero dopo l&apos;asterisco dice <strong>quanti numeri diversi</strong> possono uscire. Con{' '}
            <code className="bg-blue-100 px-1 rounded">Math.floor(Math.random() * 20) + 1</code> ottieni un numero da 1 a 20, con{' '}
            <code className="bg-blue-100 px-1 rounded">* 90</code> un numero della tombola.
          </p>
        </div>

        <p className="text-gray-700 mb-4">
          Ora il problema dell&apos;inizio si risolve in poche righe. La condizione del while è{' '}
          <code className="bg-gray-100 px-2 py-1 rounded">dado !== 6</code>: <strong>finché il dado è diverso da 6</strong>, tira ancora.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="Finché Non Esce il 6"
          description="Premi più volte il pulsante: a ogni partita i tiri sono diversi, e anche il loro numero"
          height="320px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      text-align: center;
      background-color: #e8eaf6;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .tiri {
      padding: 15px;
      font-size: 26px;
      letter-spacing: 6px;
      background-color: white;
      border-radius: 10px;
    }
    .conto {
      font-size: 18px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h2>🎲 Caccia al 6</h2>

  <button id="btnTira">Tira finché esce 6</button>

  <p class="tiri" id="tiri">?</p>
  <p class="conto" id="conto"></p>

  <script>
    function tiraDado() {
      return Math.floor(Math.random() * 6) + 1;
    }

    function gioca() {
      let dado = 0;
      let tiri = 0;
      let testo = "";

      while (dado !== 6) {
        dado = tiraDado();
        tiri++;
        testo = testo + dado + " ";
      }

      document.getElementById("tiri").innerHTML = testo;
      document.getElementById("conto").innerHTML = "Il 6 è uscito al tiro numero " + tiri;
    }

    document.getElementById("btnTira").addEventListener("click", gioca);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-5">
            <p className="font-bold text-indigo-800 mb-2">0️⃣ Perché dado parte da 0?</p>
            <p className="text-gray-700 text-sm">
              La condizione viene controllata <strong>prima del primo giro</strong>, quando il dado non è ancora stato tirato. Serve un valore di
              partenza che faccia entrare nel ciclo: 0 è diverso da 6, quindi il primo tiro si fa di sicuro.
            </p>
          </div>
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-5">
            <p className="font-bold text-green-800 mb-2">✅ Qui il ciclo finisce sempre</p>
            <p className="text-gray-700 text-sm">
              A ogni giro <code className="bg-green-100 px-1 rounded">dado</code> cambia, e prima o poi il 6 esce. Può volerci un tiro o trenta: è
              proprio il caso in cui il for non basta.
            </p>
          </div>
        </div>
      </section>

      {/* do...while */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🔂 do...while: Prima Fai, Poi Chiedi</h2>

        <p className="text-lg mb-4">
          Un altro caso in cui i giri non si sanno prima: <strong>chiedere una cosa finché la risposta va bene</strong>. Qui sotto la pagina chiede
          la parola d&apos;ordine con il <code className="bg-gray-100 px-2 py-1 rounded">prompt</code> della Lezione 3, e continua a chiederla finché
          è sbagliata.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-6 items-start">
          <CodeExample
            title="Con il while: il prompt è scritto due volte"
            code={`let parola = prompt("Parola d'ordine?");

while (parola !== "sesamo") {
  parola = prompt("Parola d'ordine?");
}

console.log("Puoi entrare!");`}
            language="javascript"
          />
          <CodeExample
            title="Con do...while: una volta sola"
            code={`let parola;

do {
  parola = prompt("Parola d'ordine?");
} while (parola !== "sesamo");

console.log("Puoi entrare!");`}
            language="javascript"
          />
        </div>

        <p className="text-gray-700 mb-4">
          Con il while la domanda va fatta una volta <strong>prima</strong> del ciclo, altrimenti la condizione non avrebbe niente da controllare.
          Il <strong>do...while</strong> capovolge l&apos;ordine: <strong>prima fa un giro</strong>, e la condizione la controlla <strong>alla
          fine</strong>. &quot;Do&quot; in inglese vuol dire &quot;fai&quot;: fai questo, finché...
        </p>

        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-6 rounded-lg mb-6">
          <h3 className="text-xl font-bold mb-3 text-white">📘 Come Funziona</h3>
          <div className="bg-black/30 p-4 rounded border-2 border-white/30">
            <p className="font-mono text-yellow-200">do {'{'}</p>
            <p className="font-mono text-yellow-200 pl-4">istruzioni da ripetere</p>
            <p className="font-mono text-yellow-200">{'}'} while (condizione);</p>
          </div>
          <ul className="text-sm mt-3 text-white/90 space-y-1">
            <li>• Il primo giro si fa <strong>sempre</strong>: la condizione viene controllata solo dopo.</li>
            <li>• Dopo la tonda che chiude <strong>ci va il punto e virgola</strong>: è l&apos;unico ciclo che lo vuole.</li>
            <li>• La variabile della condizione si crea <strong>prima del do</strong>, anche vuota: <code className="bg-black/30 px-1 rounded">let parola;</code></li>
          </ul>
        </div>

        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded mb-6">
          <h3 className="font-bold text-blue-800 mb-2">📦 Una scatola vuota</h3>
          <p className="text-gray-700">
            <code className="bg-blue-100 px-1 rounded">let parola;</code> crea la variabile <strong>senza metterci niente</strong>: la riempirà il
            primo giro. Finché è vuota contiene <code className="bg-blue-100 px-1 rounded">undefined</code>, la stessa parola che hai visto quando
            una funzione dimentica il return.
          </p>
        </div>

        <p className="text-gray-700 mb-4">
          Un ciclo così ha un difetto: chi non sa la parola resta <strong>bloccato per sempre</strong>. Meglio dare un numero massimo di tentativi.
          Le condizioni per continuare diventano due, unite con <code className="bg-gray-100 px-2 py-1 rounded">&amp;&amp;</code> della Lezione 8:
          continua finché il codice è sbagliato <strong>e</strong> i tentativi non sono finiti.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="La Cassaforte"
          description="Il codice giusto è 1234. Prova a sbagliarlo tre volte, poi premi Reset e aprila al secondo tentativo"
          height="300px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      text-align: center;
      background-color: #eceff1;
    }
    button {
      padding: 10px 20px;
      font-size: 16px;
      cursor: pointer;
    }
    .stato {
      padding: 20px;
      font-size: 22px;
      font-weight: bold;
      background-color: white;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h2>🔐 La cassaforte</h2>

  <button id="btnApri">Prova ad aprire</button>

  <p class="stato" id="stato">🔒 Chiusa</p>

  <script>
    function apri() {
      let codice;
      let tentativi = 0;

      do {
        codice = prompt("Codice? (tentativo " + (tentativi + 1) + " di 3)");
        tentativi++;
      } while (codice !== "1234" && tentativi < 3);

      if (codice === "1234") {
        document.getElementById("stato").innerHTML = "🔓 Aperta al tentativo numero " + tentativi;
        document.getElementById("stato").style.color = "green";
      } else {
        document.getElementById("stato").innerHTML = "🚨 Tre codici sbagliati: scatta l'allarme!";
        document.getElementById("stato").style.color = "red";
      }
    }

    document.getElementById("btnApri").addEventListener("click", apri);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-5">
            <p className="font-bold text-indigo-800 mb-2">🚪 Due modi di uscire dal ciclo</p>
            <p className="text-gray-700 text-sm">
              Il ciclo finisce quando <strong>una delle due</strong> condizioni diventa falsa: il codice è giusto, oppure i tentativi sono arrivati
              a 3. Dopo la graffa non sai quale delle due è successa: per questo c&apos;è l&apos;<strong>if</strong> che lo controlla.
            </p>
          </div>
          <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-5">
            <p className="font-bold text-purple-800 mb-2">🔁 Ricordi la Lezione 8?</p>
            <p className="text-gray-700 text-sm">
              Nella sfida della cassaforte contavi i tentativi con una variabile <strong>fuori dalla funzione</strong>, un clic per ogni tentativo.
              Qui il conto vive dentro la funzione: un solo clic, e tutti i tentativi li gestisce il ciclo.
            </p>
          </div>
        </div>
      </section>

      {/* for o while + ciclo infinito */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🤔 for, while o do...while?</h2>

        <p className="text-lg mb-4">
          Tutti e tre ripetono. Per scegliere, fatti una domanda sola: <strong>so quanti giri servono, prima di cominciare?</strong>
        </p>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-teal-50 border-2 border-teal-200 rounded-lg p-5">
            <p className="font-mono font-bold text-teal-800 mb-2">for</p>
            <p className="font-bold text-gray-900 mb-1">So quanti giri</p>
            <p className="text-gray-700 text-sm">
              Dieci righe della tabellina, un giro per ogni elemento di una lista. È il ciclo che userai più spesso.
            </p>
          </div>
          <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-5">
            <p className="font-mono font-bold text-indigo-800 mb-2">while</p>
            <p className="font-bold text-gray-900 mb-1">Non lo so: dipende</p>
            <p className="text-gray-700 text-sm">
              Finché i risparmi non bastano, finché non esce il 6. Se la condizione è falsa da subito, non fa nemmeno un giro.
            </p>
          </div>
          <div className="bg-violet-50 border-2 border-violet-200 rounded-lg p-5">
            <p className="font-mono font-bold text-violet-800 mb-2">do...while</p>
            <p className="font-bold text-gray-900 mb-1">Non lo so, ma uno di sicuro</p>
            <p className="text-gray-700 text-sm">
              Chiedere un codice, fare una domanda: prima si fa, poi si guarda se serve rifarlo.
            </p>
          </div>
        </div>

        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded mb-6">
          <h3 className="font-bold text-yellow-800 mb-2">♾️ Il ciclo che non finisce mai</h3>
          <p className="text-gray-700 mb-3">
            Con il for il passo è scritto nella prima riga, ed è difficile dimenticarlo. Con il while <strong>tocca a te</strong>: se dentro le
            graffe niente cambia la condizione, il ciclo gira per sempre. La pagina si blocca, i pulsanti non rispondono e dopo un po&apos; il
            browser avvisa che la scheda non risponde.
          </p>
          <p className="text-gray-700">
            Niente paura: <strong>chiudi la scheda</strong>, correggi il codice e riapri. Prima di provare un while, fatti sempre questa domanda:
            {' '}<strong>&quot;quale riga, dentro le graffe, farà diventare falsa la condizione?&quot;</strong>
          </p>
        </div>

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6">
          <p className="font-bold text-gray-900 mb-3">🧩 while e pulsanti: chi aspetta chi?</p>
          <p className="text-gray-700">
            Un ciclo <strong>non può aspettare un clic</strong>: mentre gira, la pagina è ferma e nessun pulsante funziona. Per questo negli esempi
            con le domande c&apos;è il <code className="bg-gray-200 px-1 rounded">prompt</code>, che ferma tutto finché l&apos;utente risponde. Con
            caselle e pulsanti si continua come sempre: una funzione per ogni clic, e le variabili da ricordare fuori dalle funzioni.
          </p>
        </div>
      </section>

      {/* Errori Tipici */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🐛 Errori Tipici</h2>

        <div className="space-y-6">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 1: Dimenticare il passo</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`let i = 0;

while (i < 5) {
  console.log("Giro numero " + i);
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let i = 0;

while (i < 5) {
  console.log("Giro numero " + i);
  i++;
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Senza <code className="bg-white px-1 rounded">i++</code> il contatore resta 0 e <code className="bg-white px-1 rounded">0 &lt; 5</code>
              {' '}è vero per sempre: è il <strong>ciclo infinito</strong>. Nel for il passo sta fra le tonde, nel while va scritto dentro le graffe.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 2: La condizione per fermarsi al posto di quella per continuare</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`let dado = 0;

while (dado === 6) {
  dado = tiraDado();
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let dado = 0;

while (dado !== 6) {
  dado = tiraDado();
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Si pensa &quot;mi fermo quando esce 6&quot; e si scrive <code className="bg-white px-1 rounded">=== 6</code>. Ma fra le tonde va la
              condizione per <strong>continuare</strong>: così il dado non viene tirato nemmeno una volta, perché 0 non è uguale a 6. Leggi sempre il
              while come <strong>&quot;finché... continua&quot;</strong>.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 3: Il punto e virgola dopo la tonda del while</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`while (risparmi < prezzo); {
  risparmi = risparmi + 8;
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`while (risparmi < prezzo) {
  risparmi = risparmi + 8;
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Quel punto e virgola <strong>chiude il ciclo prima delle graffe</strong>: JavaScript ripete il niente, i risparmi non salgono mai e la
              pagina si blocca. Il punto e virgola va solo in fondo al <strong>do...while</strong>, dove la tonda è l&apos;ultima cosa del ciclo.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 4: La variabile creata dentro il do</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`do {
  let codice = prompt("Codice?");
} while (codice !== "1234");`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let codice;

do {
  codice = prompt("Codice?");
} while (codice !== "1234");`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Una variabile creata con let dentro le graffe <strong>fuori dalle graffe non esiste</strong>, e la condizione del do...while sta
              fuori: la console dice <code className="bg-white px-1 rounded">codice is not defined</code>. La variabile si crea prima del do, senza
              let dentro.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 5: || al posto di &amp;&amp; nelle due condizioni</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`} while (codice !== "1234" || tentativi < 3);`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`} while (codice !== "1234" && tentativi < 3);`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Con <code className="bg-white px-1 rounded">||</code> per continuare basta che <strong>una</strong> delle due sia vera: chi indovina
              subito deve rispondere lo stesso altre due volte, e chi sbaglia sempre non esce più. Per continuare devono essere vere{' '}
              <strong>tutte e due</strong>: codice sbagliato <strong>e</strong> tentativi rimasti.
            </p>
          </div>
        </div>
      </section>

      {/* Esercizio Guidato */}
      <Exercise
        title="🎯 Esercizio Guidato: Indovina il Numero"
        steps={[
          'Crea una cartella "indovina-numero" in VS Code',
          'Dentro la cartella, crea un file "index.html"',
          {
            text: 'Scrivi la struttura HTML: un titolo, una frase, il pulsante Gioca e due paragrafi vuoti che riempirà JavaScript (l\'esito della partita e la storia dei tentativi)',
            code: paginaEsercizio('', ''),
            language: 'html',
          },
          {
            text: 'Aggiungi il CSS: una scheda bianca al centro, con una striscia viola in alto',
            code: paginaEsercizio(STILE_ESERCIZIO, ''),
            language: 'html',
          },
          {
            text: 'Il numero segreto: scrivi la funzione numeroACaso, che restituisce un numero da 1 a 20, e la funzione gioca, collegata al pulsante. Per ora gioca sceglie il segreto e lo scrive in pagina: così controlli che funzioni. Prova: a ogni clic il numero cambia, e non è mai 0 né 21',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_SEGRETO),
            language: 'html',
            highlightLines: [64, 65, 66, 68, 69, 71, 72, 74],
          },
          {
            text: 'Una domanda sola: al posto della riga che svela il segreto, chiedi un numero con prompt (dentro Number, perché prompt restituisce un testo) e con un if scrivi se è quello giusto. Prova: si indovina di rado, e non c\'è una seconda possibilità',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_UNA_DOMANDA),
            language: 'html',
            highlightLines: [70, 72, 73, 74, 75, 76],
          },
          {
            text: 'Finché non indovina: la domanda entra in un do...while che continua finché tentativo è diverso da segreto. La variabile tentativo nasce vuota prima del do. Dentro il ciclo un if prepara la domanda del giro dopo, con l\'indizio: troppo basso o troppo alto. Prova: seguendo gli indizi arrivi sempre al numero. Attenzione: se premi Annulla il tentativo vale 0, e il gioco continua',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_FINCHE),
            language: 'html',
            highlightLines: [70, 71, 73, 74, 76, 77, 78, 79, 80, 81, 83],
          },
          {
            text: 'Cinque tentativi: un contatore tentativi parte da 0 e aumenta di 1 a ogni giro. La condizione del ciclo diventa doppia, con &&: continua finché il numero è sbagliato e i tentativi sono meno di 5. Dopo il ciclo un if guarda come è finita. Prova: sbaglia apposta cinque volte',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_TENTATIVI),
            language: 'html',
            highlightLines: [72, 76, 83, 85, 86, 87, 88, 89],
          },
          {
            text: 'La storia della partita: un cestino righe parte vuoto prima del ciclo. A ogni giro gli si attacca il tentativo, e poi una freccia: più su, più giù, oppure la spunta quando è giusto (per questo l\'if diventa if / else if / else). Dopo il ciclo il cestino va nel paragrafo storia',
            code: paginaEsercizio(STILE_ESERCIZIO, SCRIPT_STORIA),
            language: 'html',
            highlightLines: [73, 78, 82, 83, 85, 86, 87, 97],
          },
          'Apri la pagina e gioca qualche partita. Con cinque tentativi e gli indizi, un numero da 1 a 20 si trova sempre: comincia da 10 e ogni volta dimezza i numeri rimasti. Hai scritto un gioco in cui nessuno, nemmeno tu, sa prima quanti giri farà il ciclo! 🎉'
        ]}
        experiments={[
          'Rendi il gioco più difficile: un numero da 1 a 50 e 6 tentativi. I numeri da cambiare sono in quattro punti: la funzione numeroACaso, la domanda, la condizione del ciclo e la frase in pagina',
          'Nella domanda scrivi anche quanti tentativi restano: 5 - tentativi',
          'Colora l\'esito: verde se ha indovinato, rosso se i tentativi sono finiti, con style.color oppure con due classi e classList.add',
          'Togli tentativi++ e prova a prevedere che cosa succede prima di aprire la pagina. Poi rimettilo!',
          'Fuori dalle funzioni crea una variabile vittorie che parte da 0: aumentala a ogni partita vinta e scrivila in un paragrafo nuovo. Perché deve stare fuori dalla funzione?',
        ]}
      />

      {/* Checklist Finale */}
      <section className="mb-12 mt-12">
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>✅</span> Hai Completato la Lezione!
          </h2>
          <p className="text-gray-700 mb-4">
            Ora i tuoi programmi sanno ripetere anche quando il numero dei giri non lo conosce nessuno. ⏳
          </p>
          <div className="bg-white rounded p-4 border border-green-200">
            <p className="font-bold text-gray-900 mb-2">Cosa hai imparato:</p>
            <ul className="space-y-1 text-gray-700">
              <li>✅ Ripetere con <strong>while</strong> finché una condizione resta vera</li>
              <li>✅ Mettere tu la partenza prima del ciclo e il passo dentro le graffe</li>
              <li>✅ Creare numeri a caso con <strong>Math.random()</strong> e <strong>Math.floor()</strong></li>
              <li>✅ Usare <strong>do...while</strong> quando il primo giro si fa in ogni caso</li>
              <li>✅ Unire due condizioni con <strong>&amp;&amp;</strong> per dare un limite ai tentativi</li>
              <li>✅ Scegliere fra for, while e do...while</li>
              <li>✅ Riconoscere ed evitare il <strong>ciclo infinito</strong></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Sfida Opzionale */}
      <Challenge
        title="La Gara dei Dadi"
        description="Due giocatori tirano il dado a turno e sommano i punti: vince chi arriva per primo a 30. Un clic, e la partita si gioca tutta da sola."
        requirements={[
          'Una funzione tiraDado che restituisce un numero a caso da 1 a 6',
          'Due variabili per i punti, puntiRosso e puntiBlu, che partono da 0 dentro la funzione del pulsante',
          'Un ciclo while che continua finché tutti e due hanno meno di 30 punti: a ogni giro ognuno tira il dado e aggiunge il risultato ai suoi punti',
          'In pagina, una riga per ogni giro con i due tiri e i punti raggiunti (serve un cestino di testo)',
          'Dopo il ciclo: chi ha vinto, oppure "Pareggio!" se i punti sono uguali',
          'Bonus: scrivi anche in quanti giri è finita la partita, e fai scegliere il traguardo (30, 50, 100) con una casella'
        ]}
        hint="La condizione del ciclo è doppia, come nella cassaforte: puntiRosso < 30 && puntiBlu < 30. Appena uno dei due arriva a 30 la partita finisce, ma l'altro ha già tirato nello stesso giro: per questo può finire in pareggio, o con tutti e due sopra 30. Dopo il ciclo confronta i punti con if / else if / else. Per contare i giri ti serve un contatore che parte da 0 e fa ++ dentro il ciclo."
      />

      {/* Riepilogo Finale */}
      <section className="mt-12 bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-8 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">🎉 Ottimo Lavoro!</h2>
        <p className="text-xl mb-4">
          Finché serve, e non un giro di più: il ciclo while è nel tuo zaino, insieme ai numeri a caso! ⏳🎲
        </p>
        <div className="bg-black/20 p-4 rounded border-2 border-white/30">
          <p className="font-bold mb-2 text-yellow-200">🚀 Comandi JavaScript Totali Imparati: 31</p>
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
            <li>for - Ripete le istruzioni fra le graffe, anche una volta per ogni elemento di una lista (Lezione 13)</li>
            <li>while - Ripete le istruzioni finché la condizione resta vera (Lezione 14) ✨ NUOVO</li>
            <li>do...while - Fa un giro, poi controlla se continuare (Lezione 14) ✨ NUOVO</li>
            <li>Math.random() / Math.floor() - Un numero a caso, e il taglio della virgola (Lezione 14) ✨ NUOVO</li>
          </ul>
          <p className="font-bold mt-4 mb-2 text-yellow-200">💡 Concetti Chiave:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Il for quando sai quanti giri servono, il while quando dipende da una condizione</li>
            <li>Fra le tonde del while va la condizione per continuare, non quella per fermarsi</li>
            <li>Dentro le graffe qualcosa deve cambiare la condizione, altrimenti il ciclo non finisce mai</li>
            <li>Il do...while fa sempre almeno un giro, e vuole il punto e virgola in fondo</li>
            <li>Math.floor(Math.random() * 6) + 1 è un dado: il 6 dice quanti numeri possono uscire</li>
          </ul>
        </div>
        <p className="text-lg font-semibold mt-4">
          Prossima lezione: <strong>Creare Elementi</strong>! JavaScript che aggiunge e toglie pezzi veri di pagina ➕
        </p>
      </section>

      {/* Allenati nell'Officina */}
      <AllenatiOfficina lezioneSlug="lezione-14-ciclo-while" />

      {/* Prossimi Passi */}
      <section className="mb-12 mt-12">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🚀 Prossimi Passi
          </h2>
          <p className="text-gray-700 mb-4">
            Finora JavaScript ha sempre <strong>riempito elementi che c&apos;erano già</strong>: un paragrafo vuoto, pronto nell&apos;HTML, dove
            scrivere una lista con tanti <code className="bg-blue-100 px-1 rounded">&lt;br&gt;</code>. Ma se ogni spesa dovesse avere il suo
            pulsante per cancellarla? Se ogni nome dovesse essere una vera voce di elenco?
          </p>
          <p className="text-gray-700">
            Nella prossima lezione imparerai a <strong>creare elementi nuovi</strong> con JavaScript, ad attaccarli alla pagina e a toglierli: i
            mattoni che servono per costruire una vera lista delle cose da fare. ➕
          </p>
        </div>
      </section>

    </LessonLayout>
  );
}
