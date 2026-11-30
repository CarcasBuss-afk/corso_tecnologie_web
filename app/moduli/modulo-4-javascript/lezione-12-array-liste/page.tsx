import { getLezioniByModuloSlug } from '@/lib/moduli';
import LessonLayout from '@/components/layout/LessonLayout';
import LessonHeader from '@/components/layout/LessonHeader';
import CodeExample from '@/components/didattica/CodeExample';
import Exercise from '@/components/didattica/Exercise';
import JavaScriptDemo from '@/components/didattica/JavaScriptDemo';
import Challenge from '@/components/didattica/Challenge';
import AllenatiOfficina from '@/components/didattica/AllenatiOfficina';

export default function Lezione12ArrayListe() {
  const lezioni = getLezioniByModuloSlug('modulo-4-javascript');

  return (
    <LessonLayout
      moduloSlug="modulo-4-javascript"
      moduloTitolo="Modulo 4: JavaScript - Interattività"
      lezioni={lezioni}
      lezioneSlug="lezione-12-array-liste"
      lezioneTitolo="Array - Le Liste"
    >
      <LessonHeader
        numero={12}
        titolo="Array - Le Liste"
        durata="2 ore"
        difficolta="media"
        obiettivi={[
          'Mettere tanti valori in una variabile sola con un array, scritto fra parentesi quadre',
          'Leggere e cambiare un elemento con il suo indice, che parte da 0',
          'Sapere quanti elementi ci sono con length e aggiungerne uno in fondo con push',
          'Mostrare la lista in pagina con join e costruire una lista di cose da fare'
        ]}
      />

      {/* Introduzione */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">La Fila di Armadietti</h2>

        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-8 rounded-lg mb-6">
          <p className="text-xl mb-4">
            Finora ogni variabile era una <strong>scatola con un solo valore</strong>. Per i cinque giocatori della squadra di calcetto servono
            cinque variabili: giocatore1, giocatore2, giocatore3...
          </p>
          <p className="text-2xl font-bold">
            E se domani arriva il sesto? E per i venticinque nomi della classe? 😵
          </p>
        </div>

        <p className="text-lg mb-6">
          Pensa agli <strong>armadietti</strong> della palestra: una fila sola, tanti sportelli, ognuno con il suo <strong>numero</strong>. In JavaScript
          la fila si chiama <strong>array</strong>: <strong>una variabile sola</strong> che tiene <strong>tanti valori in ordine</strong>. La lista della
          spesa, la classifica di un gioco, le canzoni di una playlist: sono tutte array.
        </p>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 my-8">
          <div className="bg-orange-50 p-5 rounded-lg border-2 border-orange-200">
            <div className="text-4xl mb-3">📋</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">[ ]</h3>
            <p className="text-gray-600 text-sm">
              Le parentesi quadre <strong>creano</strong> la lista
            </p>
          </div>

          <div className="bg-amber-50 p-5 rounded-lg border-2 border-amber-200">
            <div className="text-4xl mb-3">🔢</div>
            <h3 className="font-bold text-gray-900 mb-2 font-mono">[0]</h3>
            <p className="text-gray-600 text-sm">
              L&apos;<strong>indice</strong> apre un armadietto preciso
            </p>
          </div>

          <div className="bg-red-50 p-5 rounded-lg border-2 border-red-200">
            <div className="text-4xl mb-3">📏</div>
            <h3 className="font-bold text-gray-900 mb-2">length</h3>
            <p className="text-gray-600 text-sm">
              Dice <strong>quanti</strong> elementi ci sono
            </p>
          </div>

          <div className="bg-rose-50 p-5 rounded-lg border-2 border-rose-200">
            <div className="text-4xl mb-3">➕</div>
            <h3 className="font-bold text-gray-900 mb-2">push</h3>
            <p className="text-gray-600 text-sm">
              <strong>Aggiunge</strong> un elemento in fondo
            </p>
          </div>
        </div>
      </section>

      {/* Creare un array */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">📋 Da Tante Variabili a Una Lista</h2>

        <p className="text-lg mb-4">
          Ecco gli stessi tre amici, scritti in due modi.
        </p>

        <div className="grid md:grid-cols-2 gap-4 mb-6 items-start">
          <CodeExample
            title="Prima: una variabile per ogni amico"
            code={`let amico1 = "Luca";
let amico2 = "Sara";
let amico3 = "Omar";`}
            language="javascript"
          />
          <CodeExample
            title="Ora: una variabile sola, una lista"
            code={`let amici = ["Luca", "Sara", "Omar"];`}
            language="javascript"
          />
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 rounded-lg mb-6">
          <h3 className="text-xl font-bold mb-3 text-white">📘 Come Funziona</h3>
          <div className="bg-black/30 p-4 rounded border-2 border-white/30">
            <p className="font-mono text-yellow-200">let nomeLista = [valore1, valore2, valore3];</p>
          </div>
          <ul className="text-sm mt-3 text-white/90 space-y-1">
            <li>• La lista si apre con <strong>[</strong> e si chiude con <strong>]</strong>: le parentesi <strong>quadre</strong>.</li>
            <li>• I valori si chiamano <strong>elementi</strong> e sono separati da una <strong>virgola</strong>.</li>
            <li>• I testi vanno fra virgolette, i numeri no: proprio come nelle variabili.</li>
          </ul>
        </div>

        <CodeExample
          title="Liste di testi e liste di numeri"
          code={`let canzoni = ["Estate", "Notte fonda", "Via col vento"];
let voti = [7, 8, 6, 9];
let carrello = [];   // una lista vuota: si riempirà dopo`}
          language="javascript"
          showLineNumbers
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
            <h3 className="font-bold text-blue-800 mb-2">⌨️ Dove sono le quadre sulla tastiera?</h3>
            <p className="text-gray-700">
              Tieni premuto <strong>AltGr</strong> (a destra della barra spaziatrice) e premi <strong>è</strong> per
              {' '}<code className="bg-blue-100 px-1 rounded">[</code>, oppure <strong>+</strong> per
              {' '}<code className="bg-blue-100 px-1 rounded">]</code>. Sono gli stessi tasti delle graffe, senza il Maiusc.
            </p>
          </div>
          <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded">
            <h3 className="font-bold text-green-800 mb-2">🏷️ Un nome al plurale</h3>
            <p className="text-gray-700">
              Dentro ci sono tante cose, quindi il nome sta bene al plurale: <code className="bg-green-100 px-1 rounded">amici</code>,
              {' '}<code className="bg-green-100 px-1 rounded">voti</code>, <code className="bg-green-100 px-1 rounded">canzoni</code>. Quando rileggi il
              codice capisci subito che è una lista.
            </p>
          </div>
        </div>
      </section>

      {/* L'indice */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🔢 L&apos;Indice: si Conta da Zero</h2>

        <p className="text-lg mb-4">
          Ogni elemento ha un numero che dice la sua posizione: l&apos;<strong>indice</strong>. Attenzione, perché è la cosa più strana degli array:
          JavaScript <strong>comincia a contare da 0</strong>, non da 1.
        </p>

        <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
          <p className="font-mono text-sm text-gray-600 mb-4 text-center">let amici = [&quot;Luca&quot;, &quot;Sara&quot;, &quot;Omar&quot;];</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <div className="text-center">
              <div className="font-mono font-bold text-orange-600 mb-1">0</div>
              <div className="bg-white border-4 border-orange-400 rounded-lg px-5 py-4 font-bold text-gray-900">Luca</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[0]</div>
            </div>
            <div className="text-center">
              <div className="font-mono font-bold text-orange-600 mb-1">1</div>
              <div className="bg-white border-4 border-orange-400 rounded-lg px-5 py-4 font-bold text-gray-900">Sara</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[1]</div>
            </div>
            <div className="text-center">
              <div className="font-mono font-bold text-orange-600 mb-1">2</div>
              <div className="bg-white border-4 border-orange-400 rounded-lg px-5 py-4 font-bold text-gray-900">Omar</div>
              <div className="font-mono text-xs text-gray-500 mt-1">amici[2]</div>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-4 text-center">
            Tre elementi, con gli indici 0, 1 e 2. Il <strong>primo</strong> è all&apos;indice <strong>0</strong>.
          </p>
        </div>

        <p className="text-gray-700 mb-4">
          Per prendere un elemento scrivi il nome della lista e, fra parentesi quadre, il suo indice. Quello che ottieni è un valore normale: lo puoi
          scrivere in pagina, unire a un testo, confrontare in un <code className="bg-gray-100 px-2 py-1 rounded">if</code>.
        </p>

        <CodeExample
          title="Leggere un elemento"
          code={`let amici = ["Luca", "Sara", "Omar"];

console.log(amici[0]);                 // Luca
console.log(amici[2]);                 // Omar
console.log("Ciao " + amici[1] + "!"); // Ciao Sara!`}
          language="javascript"
          showLineNumbers
        />

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="Il Podio"
          description="Premi i tre pulsanti: chi c'è in ogni posizione della lista?"
          height="260px"
          code={`<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      text-align: center;
      background-color: #fff3e0;
    }
    button {
      padding: 10px 15px;
      margin: 4px;
      font-size: 16px;
      cursor: pointer;
    }
    p {
      font-size: 22px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h2>🏁 La gara di corsa</h2>

  <button id="btnPrimo">🥇 Primo</button>
  <button id="btnSecondo">🥈 Secondo</button>
  <button id="btnTerzo">🥉 Terzo</button>

  <p id="risultato">Chi è salito sul podio?</p>

  <script>
    let podio = ["Giulia", "Marco", "Aisha"];

    function mostraPrimo() {
      document.getElementById("risultato").innerHTML = "podio[0] è " + podio[0];
    }

    function mostraSecondo() {
      document.getElementById("risultato").innerHTML = "podio[1] è " + podio[1];
    }

    function mostraTerzo() {
      document.getElementById("risultato").innerHTML = "podio[2] è " + podio[2];
    }

    document.getElementById("btnPrimo").addEventListener("click", mostraPrimo);
    document.getElementById("btnSecondo").addEventListener("click", mostraSecondo);
    document.getElementById("btnTerzo").addEventListener("click", mostraTerzo);
  </script>
</body>
</html>`}
        />

        <h3 className="text-xl font-bold mb-3 mt-8">✏️ Cambiare un elemento</h3>

        <p className="text-gray-700 mb-4">
          Ogni armadietto si comporta come una variabile: con <code className="bg-gray-100 px-2 py-1 rounded">=</code> ci metti dentro un valore nuovo, e
          quello vecchio sparisce. Gli altri elementi restano dove sono.
        </p>

        <CodeExample
          title="Sara lascia il posto a Giada"
          code={`let amici = ["Luca", "Sara", "Omar"];

amici[1] = "Giada";

// ora la lista è: Luca, Giada, Omar`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded mt-6">
          <h3 className="font-bold text-yellow-800 mb-2">⚠️ L&apos;armadietto che non esiste</h3>
          <p className="text-gray-700">
            La lista ha tre elementi e tu chiedi <code className="bg-yellow-100 px-1 rounded">amici[5]</code>? Nessun errore in console: ricevi
            {' '}<strong>undefined</strong>, la parola che hai già incontrato nella Lezione 9 e che vuol dire &quot;qui non c&apos;è nessun valore&quot;.
            Se in pagina leggi &quot;Ciao undefined!&quot;, controlla l&apos;indice.
          </p>
        </div>
      </section>

      {/* length */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">📏 length: Quanti Sono?</h2>

        <p className="text-lg mb-4">
          <code className="bg-gray-100 px-2 py-1 rounded text-blue-600">length</code> (in inglese &quot;lunghezza&quot;) ti dice quanti elementi ha la
          lista. Si scrive dopo il nome, con un punto e <strong>senza parentesi</strong>.
        </p>

        <CodeExample
          title="Contare gli elementi"
          code={`let amici = ["Luca", "Sara", "Omar"];

console.log(amici.length);                         // 3
console.log("Ho invitato " + amici.length + " amici");`}
          language="javascript"
          showLineNumbers
        />

        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded mt-6 mb-6">
          <p className="font-bold text-blue-800 mb-2">🧮 L&apos;ultimo è sempre a length - 1</p>
          <p className="text-gray-700">
            Tre elementi, ma gli indici sono 0, 1 e 2: l&apos;ultimo indice è <strong>uno in meno</strong> di length, perché si parte da 0. Per prendere
            l&apos;ultimo elemento, qualunque sia la lunghezza della lista, scrivi
            {' '}<code className="bg-blue-100 px-1 rounded">amici[amici.length - 1]</code>.
          </p>
        </div>

        <p className="text-gray-700 mb-4">
          Con length puoi <strong>sfogliare</strong> una lista. Una variabile <code className="bg-gray-100 px-2 py-1 rounded">indice</code> ricorda a
          che punto sei: a ogni clic aumenta di 1 con <code className="bg-gray-100 px-2 py-1 rounded">++</code>, come il contatore della Lezione 7.
          Quando diventa uguale a length la lista è finita, e si ricomincia da 0.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="L'Album delle Vacanze"
          description="Premi Avanti più volte: dopo l'ultima foto si riparte dalla prima"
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
      background-color: #e3f2fd;
    }
    .foto {
      max-width: 300px;
      margin: 0 auto 10px;
      padding: 30px 10px;
      font-size: 28px;
      background-color: white;
      border-radius: 15px;
    }
    button {
      padding: 10px 25px;
      font-size: 18px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="foto" id="foto">🏖️ La spiaggia</div>
  <p id="numero">Foto 1 di 4</p>

  <button id="btnAvanti">Avanti ➡️</button>

  <script>
    let foto = ["🏖️ La spiaggia", "🍦 Il gelato", "🏰 Il castello", "🌅 Il tramonto"];
    let indice = 0;

    function avanti() {
      indice++;

      if (indice === foto.length) {
        indice = 0;
      }

      document.getElementById("foto").innerHTML = foto[indice];
      document.getElementById("numero").innerHTML = "Foto " + (indice + 1) + " di " + foto.length;
    }

    document.getElementById("btnAvanti").addEventListener("click", avanti);
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-orange-50 border-2 border-orange-200 rounded-lg p-5">
            <p className="font-bold text-orange-800 mb-2">🔁 Perché foto.length e non 4?</p>
            <p className="text-gray-700 text-sm">
              Se domani aggiungi una quinta foto alla lista, il codice funziona lo stesso: <code className="bg-orange-100 px-1 rounded">foto.length</code>
              {' '}diventa 5 da solo. Con il numero 4 scritto a mano dovresti ricordarti di correggerlo in due punti.
            </p>
          </div>
          <div className="bg-amber-50 border-2 border-amber-200 rounded-lg p-5">
            <p className="font-bold text-amber-800 mb-2">👤 Perché indice + 1?</p>
            <p className="text-gray-700 text-sm">
              JavaScript conta da 0, le persone da 1. La prima foto ha indice 0, ma a chi guarda la pagina scrivi &quot;Foto 1&quot;. Le parentesi
              servono a fare prima la somma e poi l&apos;unione con il testo.
            </p>
          </div>
        </div>
      </section>

      {/* join */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🖨️ join: Mostrare la Lista in Pagina</h2>

        <p className="text-lg mb-4">
          Se scrivi in pagina la lista così com&apos;è, JavaScript mette gli elementi uno dopo l&apos;altro separati da virgole, tutti attaccati:
          {' '}<code className="bg-gray-100 px-2 py-1 rounded">Luca,Sara,Omar</code>. Con
          {' '}<code className="bg-gray-100 px-2 py-1 rounded text-blue-600">join</code> (in inglese &quot;unire&quot;) decidi tu
          {' '}<strong>che cosa mettere fra un elemento e l&apos;altro</strong>.
        </p>

        <CodeExample
          title="Lo stesso array, tre separatori"
          code={`let amici = ["Luca", "Sara", "Omar"];

amici.join(", ");     // Luca, Sara, Omar
amici.join(" - ");    // Luca - Sara - Omar
amici.join("<br>");   // uno per riga, se lo scrivi con innerHTML`}
          language="javascript"
          showLineNumbers
        />

        <p className="text-gray-700 mt-4 mb-4">
          join <strong>non cambia la lista</strong>: prepara un testo unico con tutti gli elementi, pronto per
          {' '}<code className="bg-gray-100 px-2 py-1 rounded">innerHTML</code>. Il separatore va solo <strong>in mezzo</strong>: niente prima del primo
          elemento, niente dopo l&apos;ultimo.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="I Gusti del Gelato"
          description="La lista è sempre la stessa: cambia solo il separatore scelto con join"
          height="320px"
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
    button {
      padding: 8px 12px;
      margin: 3px;
      font-size: 15px;
      cursor: pointer;
    }
    p {
      padding: 15px;
      font-size: 20px;
      background-color: white;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h2>🍦 I gusti di oggi</h2>

  <button id="btnSenza">Senza join</button>
  <button id="btnVirgola">Con la virgola</button>
  <button id="btnTrattino">Con il trattino</button>
  <button id="btnRighe">Uno per riga</button>

  <p id="gusti">Scegli come scrivere la lista</p>

  <script>
    let gusti = ["fragola", "limone", "cioccolato", "pistacchio"];

    function senzaJoin() {
      document.getElementById("gusti").innerHTML = gusti;
    }

    function conVirgola() {
      document.getElementById("gusti").innerHTML = gusti.join(", ");
    }

    function conTrattino() {
      document.getElementById("gusti").innerHTML = gusti.join(" - ");
    }

    function unoPerRiga() {
      document.getElementById("gusti").innerHTML = gusti.join("<br>");
    }

    document.getElementById("btnSenza").addEventListener("click", senzaJoin);
    document.getElementById("btnVirgola").addEventListener("click", conVirgola);
    document.getElementById("btnTrattino").addEventListener("click", conTrattino);
    document.getElementById("btnRighe").addEventListener("click", unoPerRiga);
  </script>
</body>
</html>`}
        />
      </section>

      {/* push */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">➕ push: Aggiungere in Fondo</h2>

        <p className="text-lg mb-4">
          Una lista non resta ferma: arriva un amico nuovo, serve un altro prodotto.
          {' '}<code className="bg-gray-100 px-2 py-1 rounded text-blue-600">push</code> (in inglese &quot;spingere&quot;) aggiunge un elemento
          {' '}<strong>in fondo</strong> alla lista. Fra le parentesi tonde scrivi il valore da aggiungere.
        </p>

        <CodeExample
          title="Arriva Elena"
          code={`let amici = ["Luca", "Sara", "Omar"];

amici.push("Elena");

// ora la lista è: Luca, Sara, Omar, Elena
// amici.length è diventato 4
// Elena è all'indice 3`}
          language="javascript"
          showLineNumbers
        />

        <p className="text-gray-700 mt-4 mb-4">
          Tu non devi contare niente: l&apos;indice del nuovo elemento lo sceglie push, e length si aggiorna da solo. Nella demo qui sotto il valore
          da aggiungere arriva da una casella, con <code className="bg-gray-100 px-2 py-1 rounded">.value</code>.
        </p>

        <h3 className="text-xl font-bold mb-3 mt-6">Vedi in Azione!</h3>
        <JavaScriptDemo
          title="La Lista della Spesa"
          description="Scrivi un prodotto e premi Aggiungi: la lista si allunga e il conto sale"
          height="300px"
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
    input {
      width: 55%;
      padding: 8px;
      font-size: 16px;
    }
    button {
      padding: 8px 15px;
      font-size: 16px;
      cursor: pointer;
    }
    .lista {
      padding: 15px;
      font-size: 18px;
      background-color: white;
      border-radius: 10px;
    }
  </style>
</head>
<body>
  <h2>🛒 La spesa</h2>

  <input type="text" id="prodotto" placeholder="Che cosa manca?">
  <button id="btnAggiungi">Aggiungi</button>

  <p class="lista" id="lista"></p>
  <p id="quanti"></p>

  <script>
    let spesa = ["pane", "latte"];

    function mostraLista() {
      document.getElementById("lista").innerHTML = spesa.join(", ");
      document.getElementById("quanti").innerHTML = "Prodotti da comprare: " + spesa.length;
    }

    function aggiungi() {
      let prodotto = document.getElementById("prodotto").value;

      spesa.push(prodotto);
      mostraLista();
      document.getElementById("prodotto").value = "";
    }

    document.getElementById("btnAggiungi").addEventListener("click", aggiungi);
    mostraLista();
  </script>
</body>
</html>`}
        />

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
            <h3 className="font-bold text-blue-800 mb-2">🧠 La lista sta fuori dalle funzioni</h3>
            <p className="text-gray-700">
              <code className="bg-blue-100 px-1 rounded">let spesa = [...]</code> è scritto <strong>prima</strong> delle funzioni, non dentro. Così la
              lista viene creata una volta sola, all&apos;apertura della pagina, e <strong>ricorda</strong> tutto quello che aggiungi. È la stessa
              regola del contatore.
            </p>
          </div>
          <div className="bg-green-50 border-l-4 border-green-500 p-6 rounded">
            <h3 className="font-bold text-green-800 mb-2">🔄 Una funzione che ridisegna</h3>
            <p className="text-gray-700">
              <code className="bg-green-100 px-1 rounded">mostraLista</code> riscrive la lista e il conto. La chiami <strong>ogni volta che la lista
              cambia</strong>, e anche una volta in fondo allo script, per far vedere la lista appena si apre la pagina.
            </p>
          </div>
        </div>
      </section>

      {/* Errori Tipici */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold mb-4">🐛 Errori Tipici</h2>

        <div className="space-y-6">
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 1: Contare da 1</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`// voglio il primo amico
amici[1]`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`// voglio il primo amico
amici[0]`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Nessun errore in console, ma ricevi il <strong>secondo</strong> elemento al posto del primo. Il primo è sempre all&apos;indice 0.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 2: Cercare l&apos;ultimo a length</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`amici[amici.length]`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`amici[amici.length - 1]`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              Con tre elementi length vale 3, ma gli indici arrivano solo fino a 2: all&apos;indice 3 non c&apos;è niente e ricevi
              {' '}<strong>undefined</strong>. L&apos;ultimo è sempre uno prima di length.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 3: Le parentesi sbagliate</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`amici(0)
amici.length()
amici.push["Elena"];`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`amici[0]
amici.length
amici.push("Elena");`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              <strong>Quadre</strong> per l&apos;indice, <strong>tonde</strong> per push e join, <strong>niente</strong> per length. Con le tonde al
              posto sbagliato la console dice <code className="bg-white px-1 rounded">amici is not a function</code> oppure
              {' '}<code className="bg-white px-1 rounded">amici.length is not a function</code>. Con le quadre dopo push, invece, nessun messaggio: la
              lista non cambia e basta.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 4: L&apos;uguale insieme a push</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`amici = amici.push("Elena");`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`amici.push("Elena");`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              push lavora <strong>direttamente sulla lista</strong>: non serve l&apos;uguale. Se lo metti, dentro <code className="bg-white px-1 rounded">amici</code>
              {' '}finisce un numero (la nuova lunghezza) al posto della lista, e al clic dopo la console dice
              {' '}<code className="bg-white px-1 rounded">amici.push is not a function</code>.
            </p>
          </div>

          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
            <h3 className="font-bold text-red-800 mb-3">❌ Errore 5: La lista creata dentro la funzione</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-bold text-red-700 mb-1">Sbagliato</p>
                <code className="block bg-white p-3 rounded border border-red-200 text-sm whitespace-pre-wrap">{`function aggiungi() {
  let spesa = [];
  spesa.push(prodotto);
}`}</code>
              </div>
              <div>
                <p className="text-sm font-bold text-green-700 mb-1">Giusto</p>
                <code className="block bg-white p-3 rounded border border-green-200 text-sm whitespace-pre-wrap">{`let spesa = [];

function aggiungi() {
  spesa.push(prodotto);
}`}</code>
              </div>
            </div>
            <p className="text-gray-700 mt-3 text-sm">
              A ogni clic la funzione riparte da capo e crea una lista <strong>nuova e vuota</strong>: dentro c&apos;è sempre e solo l&apos;ultimo
              prodotto. La lista va creata fuori, una volta sola.
            </p>
          </div>
        </div>
      </section>

      {/* Esercizio Guidato */}
      <Exercise
        title="🎯 Esercizio Guidato: Le Cose da Fare"
        steps={[
          'Crea una cartella "cose-da-fare" in VS Code',
          'Dentro la cartella, crea un file "index.html"',
          {
            text: 'Scrivi la struttura HTML: un titolo, un form con una casella e il pulsante Aggiungi, e tre paragrafi vuoti che riempirà JavaScript (quante cose, la lista, l\'ultima aggiunta)',
            code: `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Cose da Fare</title>
</head>
<body>

  <div class="foglio">
    <h1>📝 Le mie cose da fare</h1>

    <form id="modulo">
      <input type="text" id="cosa" placeholder="Che cosa devi fare?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="quante" id="quante"></p>
    <p class="lista" id="lista"></p>
    <p class="ultima" id="ultima"></p>
  </div>

</body>
</html>`,
            language: 'html',
          },
          {
            text: 'Aggiungi il CSS: un foglio bianco al centro, con una striscia arancione in alto',
            code: `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Cose da Fare</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fff8e1;
    }

    .foglio {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #fb8c00;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    input {
      width: 55%;
      padding: 10px;
      font-size: 16px;
    }

    button {
      padding: 10px 15px;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      background-color: #fb8c00;
      color: white;
      cursor: pointer;
    }

    .quante {
      font-weight: bold;
      color: #e65100;
    }

    .lista {
      font-size: 18px;
      line-height: 1.8;
    }

    .ultima {
      font-size: 14px;
      color: #757575;
    }
  </style>
</head>
<body>

  <div class="foglio">
    <h1>📝 Le mie cose da fare</h1>

    <form id="modulo">
      <input type="text" id="cosa" placeholder="Che cosa devi fare?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="quante" id="quante"></p>
    <p class="lista" id="lista"></p>
    <p class="ultima" id="ultima"></p>
  </div>

</body>
</html>`,
            language: 'html',
          },
          {
            text: 'La lista: crea l\'array cose con due elementi, fuori dalle funzioni. Poi scrivi mostraLista, che mette in pagina la lista con join (una cosa per riga) e il conto con length. In fondo allo script chiamala, così la lista si vede subito. Prova: compaiono le due cose',
            code: `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Cose da Fare</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fff8e1;
    }

    .foglio {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #fb8c00;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    input {
      width: 55%;
      padding: 10px;
      font-size: 16px;
    }

    button {
      padding: 10px 15px;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      background-color: #fb8c00;
      color: white;
      cursor: pointer;
    }

    .quante {
      font-weight: bold;
      color: #e65100;
    }

    .lista {
      font-size: 18px;
      line-height: 1.8;
    }

    .ultima {
      font-size: 14px;
      color: #757575;
    }
  </style>
</head>
<body>

  <div class="foglio">
    <h1>📝 Le mie cose da fare</h1>

    <form id="modulo">
      <input type="text" id="cosa" placeholder="Che cosa devi fare?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="quante" id="quante"></p>
    <p class="lista" id="lista"></p>
    <p class="ultima" id="ultima"></p>
  </div>

  <script>
    let cose = ["Fare i compiti di matematica", "Portare fuori il cane"];

    function mostraLista() {
      document.getElementById("lista").innerHTML = cose.join("<br>");
      document.getElementById("quante").innerHTML = "Hai " + cose.length + " cose da fare";
    }

    mostraLista();
  </script>

</body>
</html>`,
            language: 'html',
            highlightLines: [74, 75, 77, 78, 79, 80, 82, 83],
          },
          {
            text: 'Aggiungere: la funzione aggiungi parte con il submit del form, come nella Lezione 10 (per questo riceve event e ferma il ricaricamento). Legge la casella, mette il valore in fondo alla lista con push, ridisegna con mostraLista e svuota la casella. Prova con il pulsante e con Invio',
            code: `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Cose da Fare</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fff8e1;
    }

    .foglio {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #fb8c00;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    input {
      width: 55%;
      padding: 10px;
      font-size: 16px;
    }

    button {
      padding: 10px 15px;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      background-color: #fb8c00;
      color: white;
      cursor: pointer;
    }

    .quante {
      font-weight: bold;
      color: #e65100;
    }

    .lista {
      font-size: 18px;
      line-height: 1.8;
    }

    .ultima {
      font-size: 14px;
      color: #757575;
    }
  </style>
</head>
<body>

  <div class="foglio">
    <h1>📝 Le mie cose da fare</h1>

    <form id="modulo">
      <input type="text" id="cosa" placeholder="Che cosa devi fare?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="quante" id="quante"></p>
    <p class="lista" id="lista"></p>
    <p class="ultima" id="ultima"></p>
  </div>

  <script>
    let cose = ["Fare i compiti di matematica", "Portare fuori il cane"];

    function mostraLista() {
      document.getElementById("lista").innerHTML = cose.join("<br>");
      document.getElementById("quante").innerHTML = "Hai " + cose.length + " cose da fare";
    }

    function aggiungi(event) {
      event.preventDefault();
      let cosa = document.getElementById("cosa").value;

      cose.push(cosa);
      mostraLista();
      document.getElementById("cosa").value = "";
    }

    document.getElementById("modulo").addEventListener("submit", aggiungi);
    mostraLista();
  </script>

</body>
</html>`,
            language: 'html',
            highlightLines: [82, 83, 84, 86, 87, 88, 89, 91],
          },
          {
            text: 'Due ritocchi. In mostraLista scrivi anche l\'ultima cosa aggiunta: è l\'elemento all\'indice length - 1. In aggiungi controlla la casella con if: se è vuota avvisa e non aggiungere niente, altrimenti fai il push',
            code: `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <title>Cose da Fare</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      padding: 20px;
      background-color: #fff8e1;
    }

    .foglio {
      max-width: 420px;
      margin: 0 auto;
      padding: 25px;
      background-color: white;
      border-radius: 15px;
      border-top: 10px solid #fb8c00;
    }

    h1 {
      margin-top: 0;
      font-size: 26px;
    }

    input {
      width: 55%;
      padding: 10px;
      font-size: 16px;
    }

    button {
      padding: 10px 15px;
      font-size: 16px;
      border: none;
      border-radius: 8px;
      background-color: #fb8c00;
      color: white;
      cursor: pointer;
    }

    .quante {
      font-weight: bold;
      color: #e65100;
    }

    .lista {
      font-size: 18px;
      line-height: 1.8;
    }

    .ultima {
      font-size: 14px;
      color: #757575;
    }
  </style>
</head>
<body>

  <div class="foglio">
    <h1>📝 Le mie cose da fare</h1>

    <form id="modulo">
      <input type="text" id="cosa" placeholder="Che cosa devi fare?">
      <button type="submit">Aggiungi</button>
    </form>

    <p class="quante" id="quante"></p>
    <p class="lista" id="lista"></p>
    <p class="ultima" id="ultima"></p>
  </div>

  <script>
    let cose = ["Fare i compiti di matematica", "Portare fuori il cane"];

    function mostraLista() {
      document.getElementById("lista").innerHTML = cose.join("<br>");
      document.getElementById("quante").innerHTML = "Hai " + cose.length + " cose da fare";
      document.getElementById("ultima").innerHTML = "Ultima aggiunta: " + cose[cose.length - 1];
    }

    function aggiungi(event) {
      event.preventDefault();
      let cosa = document.getElementById("cosa").value;

      if (cosa === "") {
        document.getElementById("ultima").innerHTML = "⚠️ Scrivi qualcosa prima di aggiungere!";
      } else {
        cose.push(cosa);
        mostraLista();
        document.getElementById("cosa").value = "";
      }
    }

    document.getElementById("modulo").addEventListener("submit", aggiungi);
    mostraLista();
  </script>

</body>
</html>`,
            language: 'html',
            highlightLines: [80, 87, 88, 89, 90, 91, 92, 93],
          },
          'Apri la pagina e prova tutto: aggiungi tre o quattro cose, guarda il conto che sale e l\'ultima aggiunta che cambia, poi premi Aggiungi con la casella vuota. Hai costruito la tua prima lista che cresce! 🎉'
        ]}
        experiments={[
          'In mostraLista cambia il separatore di join da "<br>" a ", " e guarda come cambia la lista. Poi rimetti "<br>"',
          'Metti un pallino davanti a ogni cosa: "• " + cose.join("<br>• "). Perché il primo pallino lo devi scrivere a parte?',
          'Aggiungi un pulsante btnPrima "Da dove comincio?" (fuori dal form) che scrive nel paragrafo ultima la prima cosa della lista: cose[0]',
          'Aggiungi un pulsante btnFatto "Fatta la prima!" che cambia il primo elemento con cose[0] = "✅ " + cose[0] e poi chiama mostraLista',
          'Metti un limite: in aggiungi, con un else if, se cose.length è arrivato a 6 scrivi "Lista piena! Prima fai qualcosa 😅" e non aggiungere',
        ]}
      />

      {/* Checklist Finale */}
      <section className="mb-12 mt-12">
        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span>✅</span> Hai Completato la Lezione!
          </h2>
          <p className="text-gray-700 mb-4">
            Ora una variabile sola può tenere tutta la squadra, tutta la spesa, tutta la playlist. E la lista può crescere! 📋
          </p>
          <div className="bg-white rounded p-4 border border-green-200">
            <p className="font-bold text-gray-900 mb-2">Cosa hai imparato:</p>
            <ul className="space-y-1 text-gray-700">
              <li>✅ Creare una lista con le <strong>parentesi quadre</strong> e le virgole</li>
              <li>✅ Leggere e cambiare un elemento con il suo <strong>indice</strong>, contando da 0</li>
              <li>✅ Contare gli elementi con <strong>length</strong> e trovare l&apos;ultimo a length - 1</li>
              <li>✅ Sfogliare una lista con una variabile indice e <strong>++</strong></li>
              <li>✅ Mostrare la lista in pagina con <strong>join</strong>, scegliendo il separatore</li>
              <li>✅ Aggiungere un elemento in fondo con <strong>push</strong></li>
              <li>✅ Tenere la lista fuori dalle funzioni e ridisegnarla a ogni cambiamento</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Sfida Opzionale */}
      <Challenge
        title="La Playlist"
        description="Un lettore musicale con una lista di canzoni: si va avanti e indietro, e si possono aggiungere canzoni nuove in fondo."
        requirements={[
          'Un array canzoni con almeno quattro titoli e una variabile indice che parte da 0',
          'Un paragrafo con la canzone in ascolto ("▶️ " e il titolo) e uno con la posizione: "Canzone 1 di 4"',
          'Un pulsante btnAvanti: passa alla canzone dopo e, finita la lista, riparte dalla prima',
          'Un pulsante btnIndietro: torna alla canzone prima e, dalla prima, salta all\'ultima',
          'Un form con una casella per aggiungere una canzone in fondo con push: "Canzone 1 di 4" deve diventare "Canzone 1 di 5"',
          'Bonus: sotto il lettore, tutta la playlist scritta con join, una canzone per riga'
        ]}
        hint="Scrivi una funzione mostraCanzone che riscrive tutto (titolo, posizione, playlist) e chiamala alla fine di ogni altra funzione e in fondo allo script. Per Avanti guarda l'Album delle Vacanze. Per Indietro usa indice-- e poi controlla: se indice è sceso sotto 0, mettilo all'ultimo indice, che è canzoni.length - 1."
      />

      {/* Riepilogo Finale */}
      <section className="mt-12 bg-gradient-to-r from-orange-500 to-red-500 text-white p-8 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">🎉 Ottimo Lavoro!</h2>
        <p className="text-xl mb-4">
          Tanti valori in fila, ognuno con il suo numero: gli array sono nel tuo zaino! 📋
        </p>
        <div className="bg-black/20 p-4 rounded border-2 border-white/30">
          <p className="font-bold mb-2 text-yellow-200">🚀 Comandi JavaScript Totali Imparati: 27</p>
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
            <li>[ ] e [indice] - Crea una lista e prende o cambia un elemento, contando da 0 (Lezione 12) ✨ NUOVO</li>
            <li>.length - Dice quanti elementi ha la lista (Lezione 12) ✨ NUOVO</li>
            <li>.push() - Aggiunge un elemento in fondo alla lista (Lezione 12) ✨ NUOVO</li>
            <li>.join() - Unisce gli elementi in un testo, con il separatore che scegli (Lezione 12) ✨ NUOVO</li>
          </ul>
          <p className="font-bold mt-4 mb-2 text-yellow-200">💡 Concetti Chiave:</p>
          <ul className="list-disc list-inside space-y-1 text-sm">
            <li>Un array è una lista ordinata dentro una variabile sola</li>
            <li>Gli indici partono da 0: l&apos;ultimo elemento è a length - 1</li>
            <li>Quadre per l&apos;indice, tonde per push e join, niente per length</li>
            <li>push lavora sulla lista: non serve l&apos;uguale</li>
            <li>La lista sta fuori dalle funzioni, così ricorda quello che aggiungi</li>
          </ul>
        </div>
        <p className="text-lg font-semibold mt-4">
          Prossima lezione: <strong>il Ciclo for</strong>! Fare la stessa cosa per ogni elemento della lista 🔁
        </p>
      </section>

      {/* Allenati nell'Officina */}
      <AllenatiOfficina lezioneSlug="lezione-12-array-liste" />

      {/* Prossimi Passi */}
      <section className="mb-12 mt-12">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            🚀 Prossimi Passi
          </h2>
          <p className="text-gray-700 mb-4">
            Con <code className="bg-blue-100 px-1 rounded">join</code> scrivi tutta la lista in un colpo, ma gli elementi escono tutti uguali. E se
            volessi colorare di rosso solo i voti sotto il 6, o sommare tutti i prezzi del carrello? Dovresti scrivere una riga per ogni elemento:
            {' '}<code className="bg-blue-100 px-1 rounded">voti[0]</code>, <code className="bg-blue-100 px-1 rounded">voti[1]</code>,
            {' '}<code className="bg-blue-100 px-1 rounded">voti[2]</code>...
          </p>
          <p className="text-gray-700">
            Nella prossima lezione imparerai il <strong>ciclo for</strong>: scrivi le istruzioni una volta sola, e JavaScript le ripete
            {' '}<strong>per ogni elemento della lista</strong>, che siano tre o trecento. 🔁
          </p>
        </div>
      </section>

    </LessonLayout>
  );
}
