import { describe, expect, it } from 'vitest';
import { generaCompito, type CompitoId } from '../compiti/index';
import { eseguiProveServer } from './esecutoreServer';
import { controlloStruttura } from './struttura';
import { valuta } from './valuta';

/* Gli errori visti simulando gli allievi sui tre compiti della Lezione 8 (giostra, iscrizione,
 * campo). Il seme 42 dà: giostra 130 cm e 10 anni, gratis sotto i 13 o dai 65; iscrizione da 14
 * a 19 anni, classi 2A e 3A; campo aperto da 10 a 22. */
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

describe('Lezione 8: gli errori di scrittura di &&, || e !', () => {
  const G1 = soluzione('giostra', 0);
  const G3 = soluzione('giostra', 2);

  it('la variabile non ripetuta dopo && e dopo ||', () => {
    expect(esito('giostra', 0, cambia(G1, '&& eta >= 10', '&& >= 10'))).toMatch(/^Riga \d+: dopo && manca la variabile\. Ogni confronto va scritto per intero/);
    const I2 = cambia(soluzione('iscrizione', 1), '|| eta > 19', '|| > 19');
    expect(esito('iscrizione', 1, I2)).toMatch(/^Riga \d+: dopo \|\| manca la variabile/);
  });

  it('le tonde chiuse prima di &&', () => {
    const js = cambia(G1, 'if (altezza >= 130 && eta >= 10)', 'if (altezza >= 130) && (eta >= 10)');
    expect(esito('giostra', 0, js)).toMatch(/^Riga \d+: la condizione dell'if sta tutta dentro una sola coppia di tonde: if \(… && …\) \{/);
  });

  it('le parole al posto dei simboli', () => {
    expect(esito('giostra', 0, cambia(G1, '130 && eta', '130 e eta'))).toMatch(/^Riga \d+: «e» in JavaScript si scrive &&\./);
    expect(esito('giostra', 0, cambia(G1, '130 && eta', '130 and eta'))).toMatch(/^Riga \d+: «and» in JavaScript si scrive &&\./);
    expect(esito('giostra', 1, cambia(soluzione('giostra', 1), '13 || eta', '13 oppure eta'))).toMatch(/^Riga \d+: «oppure» in JavaScript si scrive \|\|\./);
    expect(esito('giostra', 2, cambia(G3, '(!cintura)', '(not cintura)'))).toMatch(/^Riga \d+: «not» in JavaScript si scrive !, attaccato davanti alla variabile\./);
  });

  it('| | staccato, il ! dietro, i tre puntini', () => {
    expect(esito('giostra', 1, cambia(soluzione('giostra', 1), '13 || eta', '13 | | eta'))).toMatch(/^Riga \d+: \|\| si scrive con i due simboli attaccati/);
    expect(esito('giostra', 2, cambia(G3, '(!cintura)', '(cintura!)'))).toMatch(/^Riga \d+: il ! si scrive davanti a quello che capovolge/);
    expect(esito('giostra', 2, cambia(G3, /esito\.innerHTML = "[^"]*";/, '...'))).toMatch(/^Riga \d+: i tre puntini della consegna stanno al posto del codice/);
  });

  it('else if senza tonde; => in un else if', () => {
    const I2 = soluzione('iscrizione', 1);
    expect(esito('iscrizione', 1, cambia(I2, 'else if (eta < 14 || eta > 19) {', 'else if eta < 14 || eta > 19 {'))).toMatch(/^Riga \d+: dopo if la condizione va scritta tutta fra tonde/);
    expect(esito('giostra', 0, cambia(G1, 'altezza >= 130', 'altezza => 130'))).toMatch(/Riga \d+: nell'if hai scritto =>/);
  });
});

describe('Lezione 8: gli errori che non danno errore', () => {
  it('due confronti in fila', () => {
    const js = cambia(soluzione('campo', 0), 'ora >= 10 && ora <= 22', '10 <= ora <= 22');
    expect(esito('campo', 0, js)).toMatch(/Riga \d+: due confronti in fila sulla stessa variabile non funzionano\./);
  });

  it('il confronto a metà', () => {
    expect(esito('giostra', 1, cambia(soluzione('giostra', 1), '|| eta >= 65', '|| 65'))).toMatch(/Riga \d+: accanto a \|\| c'è un valore da solo, senza confronto\./);
    const I3 = cambia(soluzione('iscrizione', 2), '&& classe !== "3A"', '&& "3A"');
    expect(esito('iscrizione', 2, I3)).toMatch(/Riga \d+: accanto a && c'è un valore da solo/);
  });

  it('il ! davanti alla variabile invece che al confronto', () => {
    const js = cambia(soluzione('iscrizione', 2), 'classe !== "2A" && classe !== "3A"', '!classe === "2A" && !classe === "3A"');
    expect(esito('iscrizione', 2, js)).toMatch(/Riga \d+: il ! capovolge solo «classe», non tutto il confronto\. Metti il confronto fra tonde, !\(classe === …\)/);
  });

  it('false fra virgolette; il testo del pulsante', () => {
    const G3 = soluzione('giostra', 2);
    expect(esito('giostra', 2, cambia(G3, '(!cintura)', '(cintura === "false")'))).toMatch(/Riga \d+: «false» fra virgolette è un testo, non il valore vero\/falso\./);
    expect(esito('giostra', 2, cambia(G3, '(!cintura)', '(cintura === "Annulla")'))).toMatch(/Riga \d+: confirm non dà il testo del pulsante\./);
  });

  it('il .value dimenticato su un testo', () => {
    const js = cambia(soluzione('iscrizione', 0), 'getElementById("nome").value', 'getElementById("nome")');
    expect(esito('iscrizione', 0, js)).toMatch(/\[object HTMLInputElement\].* per avere quello che c'è scritto in una casella serve \.value\.$/);
  });

  it('la frase sui valori scritti nel codice c\'è solo quando c\'entra', () => {
    const limite = cambia(soluzione('iscrizione', 1), 'eta > 19', 'eta >= 19');
    expect(esito('iscrizione', 1, limite)).not.toMatch(/non va scritto nel codice/);
    const fisso = cambia(soluzione('iscrizione', 0), '"Iscrizione ricevuta, " + nome + "!"', '"Iscrizione ricevuta, Luca!"');
    expect(esito('iscrizione', 0, fisso)).toMatch(/con Sara, 15 anni\. .* «Sara» non va scritto nel codice: deve arrivare dalla casella\.$/);
  });
});

describe("Lezione 8: i buchi dell'iscrizione", () => {
  it("l'età minima: 14 anni entrano, 13 no", () => {
    const I2 = soluzione('iscrizione', 1);
    expect(esito('iscrizione', 1, cambia(I2, 'eta < 14', 'eta <= 14'))).toMatch(/con Paolo, 14 anni\./);
    expect(esito('iscrizione', 1, cambia(I2, 'eta < 14', 'eta < 13'))).toMatch(/con Gaia, 13 anni\./);
  });

  it("la classe controllata prima dell'età", () => {
    const js = `function iscrivi() {
  let nome = document.getElementById("nome").value;
  let testoEta = document.getElementById("eta").value;
  let eta = Number(testoEta);
  let classe = document.getElementById("classe").value;
  let esito = document.getElementById("esito");
  if (nome === "" || testoEta === "") {
    esito.innerHTML = "Compila tutti i campi";
  } else if (classe !== "2A" && classe !== "3A") {
    esito.innerHTML = "Il corso è solo per la 2A e la 3A";
  } else if (eta < 14 || eta > 19) {
    esito.innerHTML = "Il corso è per chi ha fra 14 e 19 anni";
  } else {
    esito.innerHTML = "Iscrizione ricevuta, " + nome + "!";
  }
}
document.getElementById("btnIscrivi").addEventListener("click", iscrivi);`;
    expect(esito('iscrizione', 2, js)).toMatch(/con Anna, 11 anni, \w+\. .* deve dire «Il corso è per chi ha fra 14 e 19 anni»/);
  });

  it('il regolamento chiesto in cima e controllato per primo', () => {
    const I4 = soluzione('iscrizione', 3);
    const js = cambia(
      cambia(I4, /  \} else \{\n    let letto = confirm\("Hai letto il regolamento\?"\);\n    if \(!letto\) \{\n      esito\.innerHTML = "Devi leggere il regolamento";\n    \} else \{\n      (esito\.innerHTML = [^\n]*)\n    \}\n  \}/, '  } else {\n    $1\n  }'),
      '  if (nome === "" || testoEta === "") {',
      '  let letto = confirm("Hai letto il regolamento?");\n  if (!letto) {\n    esito.innerHTML = "Devi leggere il regolamento";\n  } else if (nome === "" || testoEta === "") {',
    );
    expect(esito('iscrizione', 3, js)).toMatch(/senza il nome, e Annulla .* dice «Devi leggere il regolamento», invece deve dire «Compila tutti i campi»/);
  });

  it("il rosso solo sull'errore dell'età", () => {
    let js = soluzione('iscrizione', 4);
    js = cambia(js, 'esito.innerHTML = "Compila tutti i campi";\n    esito.style.color = "red";', 'esito.innerHTML = "Compila tutti i campi";');
    expect(esito('iscrizione', 4, js)).toMatch(/senza l'età\./);
    js = cambia(soluzione('iscrizione', 4), 'esito.innerHTML = "Devi leggere il regolamento";\n      esito.style.color = "red";', 'esito.innerHTML = "Devi leggere il regolamento";');
    expect(esito('iscrizione', 4, js)).toMatch(/con Luca che preme Annulla\./);
  });
});
