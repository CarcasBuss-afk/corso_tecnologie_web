'use client';
/* Il compito di realtà, fase per fase: la scheda, la consegna della fase, l'anteprima vera e
 * la checklist che si accende mentre si scrive (affiancate, sotto la consegna), l'editor a
 * tutta larghezza con i tre pannelli (HTML e CSS dati, JavaScript da scrivere), la consegna
 * al server con la festa a fase superata, il tutor. Da soli e senza fretta. A compito finito
 * si può rifarlo per esercizio («Rifallo»): dati nuovi, il voto resta quello della prima volta. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Accesso } from '@/components/officina/Accesso';
import Anteprima from '@/components/officina/Anteprima';
import Checklist from '@/components/officina/Checklist';
import EditorCodice from '@/components/officina/EditorCodice';
import FestaFase, { fraseFesta, type Festa } from '@/components/officina/FestaFase';
import SchedaCompito from '@/components/officina/SchedaCompito';
import Testo from '@/components/officina/Testo';
import TracciaIniziale from '@/components/officina/TracciaIniziale';
import TutorChat from '@/components/officina/TutorChat';
import { useAllievo } from '@/components/officina/useAllievo';
import { useCorrezione } from '@/components/officina/useCorrezione';
import { chiamaOfficina, ErroreOfficina, messaggioErrore, type CompitoAperto, type RispostaConsegna, type RispostaTutor } from '@/lib/officina/client';
import type { Sorgente } from '@/lib/officina/motore/tipi';

type Pannello = 'js' | 'html' | 'css';

/** Sotto ogni consegna: come si leggono i segnaposto, le domande libere e i testi da copiare. */
const COME_LEGGERE =
  'ℹ️ Le parole in MAIUSCOLO (NOME, N, ETÀ…) non vanno scritte: al loro posto va il valore vero, come nell\'esempio. ' +
  'Le domande di `prompt` e `confirm` le scegli tu, se la consegna non le dà. ' +
  'Il testo da mostrare, nei riquadri come `questo`, va scritto identico: maiuscole, spazi e punteggiatura compresi. ' +
  'Nei pezzi di codice d\'esempio i puntini `...` sono la parte che completi tu. ' +
  'Uno spazio all\'inizio o alla fine di un riquadro è evidenziato, come in `Ciao `: va scritto anche lui.';

export function Compito({ classeId, compitoId }: { classeId: string; compitoId: string }) {
  const { stato, messaggio, accediGoogle, accediProva, esci } = useAllievo();
  const [c, setC] = useState<CompitoAperto | null>(null);
  const [codice, setCodice] = useState('');
  const [pannello, setPannello] = useState<Pannello>('js');
  const [errore, setErrore] = useState('');
  const [hint, setHint] = useState<string | null>(null);
  const [invio, setInvio] = useState(false);
  const [festa, setFesta] = useState<Festa | null>(null);
  /** Consegne sbagliate nella fase in corso, per la festa («al primo colpo»). */
  const [sbagliateFase, setSbagliateFase] = useState(0);
  const ultimaFrase = useRef<string | undefined>(undefined);
  /** All'apertura si legge solo la traccia; il resto compare dopo «Ho letto». */
  const [iniziato, setIniziato] = useState(false);
  const [scossa, setScossa] = useState(false);
  const [rifacendo, setRifacendo] = useState(false);
  /** L'avviso prima di ricominciare la fase o di tornare a quella prima, e la richiesta in corso. */
  const [conferma, setConferma] = useState<Passo | null>(null);
  const [ricominciando, setRicominciando] = useState(false);

  const carica = useCallback(async () => {
    try {
      const r = await chiamaOfficina<CompitoAperto>('compito', { classeId, compitoId });
      setC(r);
      setCodice(r.codice);
      setErrore('');
    } catch (e) {
      setErrore(messaggioErrore(e));
    }
  }, [classeId, compitoId]);

  useEffect(() => {
    if (stato === 'ok') void carica();
  }, [stato, carica]);

  const sorgente = useMemo<Sorgente | null>(() => (c ? { html: c.pagina.html, css: c.pagina.css, js: codice } : null), [c, codice]);
  const prova = c?.fase?.prova ?? null;
  const { esito, inCorso } = useCorrezione(c && !c.finito ? sorgente : null, prova);

  const consegna = useCallback(async () => {
    if (!c || !c.fase || invio || c.classeChiusa) return;
    setInvio(true);
    try {
      const r = await chiamaOfficina<RispostaConsegna>('consegna', { classeId, compitoId, ripasso: c.ripasso, fase: c.fasi, codice });
      setErrore('');
      if (!r.promosso) {
        setHint(r.hint);
        setC((p) => (p ? { ...p, errori: r.errori } : p));
        setSbagliateFase((n) => n + 1);
        setScossa(true);
        setTimeout(() => setScossa(false), 520);
        return;
      }
      setHint(null);
      const frase = fraseFesta(ultimaFrase.current);
      ultimaFrase.current = frase;
      setFesta({
        fase: c.fasi + 1,
        fasiTotali: c.fasiTotali,
        finito: r.finito,
        voto: r.voto,
        tentativiSbagliati: sbagliateFase,
        frase,
        prossima: r.fase?.consegna ?? null,
      });
      setSbagliateFase(0);
      setC((p) =>
        p
          ? {
              ...p,
              fasi: r.fasi,
              finito: r.finito,
              voto: r.voto,
              votoSeFinisci: r.votoSeFinisci,
              fase: r.fase,
              codicePromosso: { ...p.codicePromosso, [String(c.fasi)]: codice },
            }
          : p,
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setErrore(messaggioErrore(e));
      void carica();
    } finally {
      setInvio(false);
    }
  }, [c, invio, classeId, compitoId, codice, carica, sbagliateFase]);

  const chiedi = useCallback(
    async (domanda: string) => {
      if (!c) return;
      let r: RispostaTutor;
      try {
        r = await chiamaOfficina<RispostaTutor>('tutor', { classeId, compitoId, ripasso: c.ripasso, domanda, codice, hintVisto: hint ?? '' });
      } catch (e) {
        if (e instanceof ErroreOfficina && e.code === 'CLASSE_CHIUSA') setC((p) => (p ? { ...p, classeChiusa: true } : p));
        throw e;
      }
      setC((p) =>
        p
          ? { ...p, consigli: r.consigli, domandeRimaste: r.domandeRimaste, votoSeFinisci: r.votoSeFinisci, tutor: [...p.tutor, { fase: r.fase, domanda: domanda.trim(), risposta: r.risposta, gratis: r.gratis }] }
          : p,
      );
    },
    [c, classeId, compitoId, codice, hint],
  );

  /** Rifare il compito finito, per esercizio: il server prepara un giro con dati nuovi e si riparte dalla traccia. */
  const rifai = useCallback(async () => {
    if (rifacendo) return;
    setRifacendo(true);
    try {
      await chiamaOfficina('rifai', { classeId, compitoId });
      setHint(null);
      setFesta(null);
      setSbagliateFase(0);
      setIniziato(false);
      await carica();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setErrore(messaggioErrore(e));
    } finally {
      setRifacendo(false);
    }
  }, [rifacendo, classeId, compitoId, carica]);

  /**
   * Dopo l'avviso. «ricomincia»: si resta alla fase in corso e l'editor riparte dal codice che funzionava.
   * «indietro»: si torna alla fase prima, con il codice che l'aveva superata, da riconsegnare.
   * In tutti e due i casi quello scritto nella fase in corso si perde.
   */
  const ricominciaFase = useCallback(
    async (passo: Passo) => {
      if (!c || ricominciando || invio) return;
      setRicominciando(true);
      try {
        await chiamaOfficina(passo, { classeId, compitoId, ripasso: c.ripasso, fase: c.fasi });
        setConferma(null);
        setHint(null);
        if (passo === 'indietro') {
          setFesta(null);
          setSbagliateFase(0);
        }
        await carica();
        if (passo === 'indietro') window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        // Si ricarica il compito com'è adesso, poi si dice perché: carica() pulirebbe il messaggio.
        setConferma(null);
        await carica();
        setErrore(messaggioErrore(e));
      } finally {
        setRicominciando(false);
      }
    },
    [c, ricominciando, invio, classeId, compitoId, carica],
  );

  if (stato !== 'ok') {
    return <Accesso ruolo="allievo" stato={stato} messaggio={messaggio} accediGoogle={accediGoogle} accediProva={accediProva ? (email) => accediProva(email, email.split('@')[0]) : null} esci={esci} />;
  }
  if (!c || !sorgente) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-(--color-testo-tenue)">{errore || 'Un attimo…'}</p>
        {errore && (
          <Link href="/officina" className="underline">
            torna ai compiti
          </Link>
        )}
      </main>
    );
  }

  const numeroFase = c.fasi + 1;
  const attivo = !invio && !ricominciando && !c.classeChiusa && !c.finito;

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Link href="/officina" className="text-sm text-(--color-testo-tenue) underline">
            ← i miei compiti
          </Link>
          <h1 className="text-2xl font-black">
            {c.scheda.titolo}
            {c.ripasso !== null && <span className="ml-3 rounded bg-(--color-verde)/15 px-2 py-0.5 align-middle text-sm font-bold text-(--color-verde)">🔁 per esercizio</span>}
          </h1>
        </div>
        <p className="text-2xl font-black">
          {c.finito ? 'Finito' : `Fase ${numeroFase}`}
          {!c.finito && <span className="text-base font-normal text-(--color-testo-tenue)"> di {c.fasiTotali}</span>}
        </p>
      </header>

      <Fasi fatte={c.fasi} totale={c.fasiTotali} />

      {c.classeChiusa && !c.finito && (
        <section role="status" aria-label="officina chiusa" className="rounded-2xl border border-(--color-bordo) bg-black/30 p-4 text-center">
          <p className="text-lg font-bold">🔒 L&apos;Officina è chiusa</p>
          <p className="text-(--color-testo-tenue)">Il prof la riapre alla prossima lezione. Il tuo lavoro è salvato: puoi rileggere la scheda e il tuo codice, ma non consegnare né chiedere al tutor.</p>
        </section>
      )}

      {c.ripasso !== null && !c.finito && (
        <section role="status" aria-label="ripasso" className="rounded-2xl border border-(--color-verde)/50 bg-(--color-verde)/10 p-4 text-center">
          <p className="text-lg font-bold">🔁 Stai rifacendo il compito per esercizio, con dati nuovi</p>
          <p className="text-(--color-testo-tenue)">
            Il tuo voto resta <b className="font-mono text-(--color-giallo)">{c.voto}</b>: qui errori e domande al tutor non costano niente.
          </p>
        </section>
      )}

      {c.finito && (
        <section className="flex flex-col items-center gap-1 rounded-2xl border border-(--color-giallo)/50 bg-(--color-giallo)/10 p-5 text-center">
          <p className="text-sm text-(--color-testo-tenue)">
            {c.ripasso !== null ? 'Esercizio finito! Il tuo voto resta' : c.esame ? '🪪 Patentino preso! Il tuo voto' : 'Pagina finita! Il tuo voto'}
          </p>
          <p className="font-mono text-6xl font-black text-(--color-giallo)">{c.voto}</p>
          <p className="text-(--color-testo-tenue)">
            {c.fasi} fasi su {c.fasiTotali}
            {!c.esame && ` · ${c.consigli} ${c.consigli === 1 ? 'domanda' : 'domande'} al tutor`}
            {c.ripasso !== null && ' in questo giro'}
          </p>
          <button
            onClick={() => void rifai()}
            disabled={rifacendo || c.classeChiusa}
            className="mt-3 rounded-lg border-2 border-(--color-verde) px-5 py-2 text-lg font-bold text-(--color-verde) hover:bg-(--color-verde)/10 disabled:opacity-40"
          >
            {rifacendo ? 'Preparo il compito…' : c.ripasso !== null ? '🔁 Rifallo ancora' : '🔁 Rifallo per esercitarti'}
          </button>
          <p className="max-w-md text-sm text-(--color-testo-tenue)">
            {c.classeChiusa
              ? 'Potrai rifarlo quando il prof riapre l’Officina.'
              : 'Stessi passi, dati nuovi. Il voto resta questo e le domande al tutor non tolgono punti.'}
          </p>
        </section>
      )}

      {!iniziato && !c.finito ? (
        <TracciaIniziale scheda={c.scheda} fase={Math.min(numeroFase, c.fasiTotali)} fasi={c.fasiTotali} onInizia={() => setIniziato(true)} />
      ) : (
        <>
          {festa && <FestaFase festa={festa} onAvanti={() => setFesta(null)} />}

          <SchedaCompito key={compitoId} scheda={c.scheda} fase={Math.min(numeroFase, c.fasiTotali)} fasi={c.fasiTotali} />

          {c.fase && (
            <section className={`rounded-2xl border border-(--color-bordo) bg-(--color-fondo-card) p-4 sm:p-5 ${scossa ? 'scuoti' : ''}`}>
              <p className="mb-1 text-sm font-bold uppercase tracking-wide text-(--color-giallo)">Fase {numeroFase}: la consegna</p>
              {/* pre-line: una consegna lunga può andare a capo in punti numerati («\n1. …»). */}
              <h2 className="whitespace-pre-line text-lg leading-snug">
                <Testo>{c.fase.consegna}</Testo>
              </h2>
              <p className="mt-3 border-t border-(--color-bordo) pt-2 text-sm text-(--color-testo-tenue)">
                <Testo>{COME_LEGGERE}</Testo>
              </p>
            </section>
          )}

          {/* La pagina e i controlli affiancati, sotto la consegna: l'editor sotto prende tutta la larghezza. */}
          <div className={`grid items-start gap-4 ${prova && !c.finito ? 'lg:grid-cols-2' : ''}`}>
            <Anteprima sorgente={sorgente} altezza="300px" />
            {prova && !c.finito && <Checklist prova={prova} esito={esito} inCorso={inCorso} />}
          </div>

          <section aria-label="editor" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="pannelli">
              {(['js', 'html', 'css'] as Pannello[]).map((p) => (
                <button
                  key={p}
                  role="tab"
                  aria-selected={pannello === p}
                  onClick={() => setPannello(p)}
                  className={`rounded-t-lg px-4 py-2 text-sm font-bold ${pannello === p ? 'bg-(--color-fondo-card) text-(--color-giallo)' : 'text-(--color-testo-tenue) hover:text-(--color-testo)'}`}
                >
                  {p === 'js' ? '⚡ JavaScript' : p === 'html' ? '📄 HTML' : '🎨 CSS'}
                  {p !== 'js' && <span className="ml-1 text-xs font-normal">(dato)</span>}
                </button>
              ))}
              <span className="ml-auto text-xs text-(--color-testo-tenue)">{pannello === 'js' ? 'il tuo codice va in fondo alla pagina, dentro <script>' : 'in sola lettura: leggi gli id che ti servono'}</span>
            </div>
            {pannello === 'js' && <EditorCodice linguaggio="javascript" valore={codice} onChange={setCodice} onConsegna={() => void consegna()} attivo={attivo} altezza="460px" />}
            {pannello === 'html' && <EditorCodice linguaggio="html" valore={c.pagina.html} soloLettura altezza="460px" />}
            {pannello === 'css' && <EditorCodice linguaggio="css" valore={c.pagina.css} soloLettura altezza="460px" />}
            {!c.finito && (
              <div className="flex flex-wrap items-center gap-3">
                <button onClick={() => void consegna()} disabled={!attivo} className="rounded-lg bg-(--color-rosa) px-5 py-2.5 text-lg font-bold text-white hover:brightness-110 disabled:opacity-40">
                  {invio ? 'Controllo…' : 'Consegna la fase ▶'}
                </button>
                <span className="text-sm text-(--color-testo-tenue)">
                  oppure <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono">Ctrl</kbd>+<kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono">Invio</kbd> nell&apos;editor
                </span>
                <div className="ml-auto flex flex-wrap gap-3">
                  <button
                    onClick={() => setConferma('ricomincia')}
                    disabled={!attivo || conferma !== null}
                    className="rounded-lg border border-(--color-bordo) px-4 py-2 text-sm font-bold text-(--color-testo-tenue) hover:border-(--color-testo-tenue) hover:text-(--color-testo) disabled:opacity-40"
                  >
                    ↺ Ricomincia questa fase
                  </button>
                  {c.fasi > 0 && (
                    <button
                      onClick={() => setConferma('indietro')}
                      disabled={!attivo || conferma !== null}
                      className="rounded-lg border border-(--color-bordo) px-4 py-2 text-sm font-bold text-(--color-testo-tenue) hover:border-(--color-testo-tenue) hover:text-(--color-testo) disabled:opacity-40"
                    >
                      ↩ Torna alla fase {numeroFase - 1}
                    </button>
                  )}
                </div>
              </div>
            )}
            {conferma && !c.finito && (
              <AvvisoCancella passo={conferma} fase={numeroFase} ricominciando={ricominciando} onConferma={() => void ricominciaFase(conferma)} onAnnulla={() => setConferma(null)} />
            )}
            {hint && (
              <section role="status" className="rounded-xl border border-(--color-giallo)/40 bg-(--color-giallo)/10 p-4 text-[1.05rem]">
                <span aria-hidden>💡 </span>
                <Testo>{hint}</Testo>
              </section>
            )}
          </section>

          {!c.esame && <TutorChat scambi={c.tutor} fase={numeroFase} votoSeFinisci={c.votoSeFinisci} domandeRimaste={c.domandeRimaste} onChiedi={chiedi} attivo={!c.finito && !c.classeChiusa} />}
        </>
      )}

      {errore && (
        <section role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-red-200">
          {errore}
        </section>
      )}

      <footer className="mt-auto pt-4 text-center text-sm text-(--color-testo-tenue)">
        Gli errori non costano niente e il lavoro resta salvato a ogni consegna: puoi chiudere e riprendere quando vuoi.
        {!c.esame && c.ripasso === null && ' Solo le domande al tutor costano un punto.'}
      </footer>
    </main>
  );
}

/** I due modi di buttare via il lavoro della fase in corso: ricominciarla, o tornare a quella prima. Sono anche i nomi delle azioni dell'API. */
type Passo = 'ricomincia' | 'indietro';

/** L'avviso prima di ricominciare la fase o di tornare a quella prima: quello che si è scritto in questa fase si cancella. */
function AvvisoCancella({ passo, fase, ricominciando, onConferma, onAnnulla }: { passo: Passo; fase: number; ricominciando: boolean; onConferma: () => void; onAnnulla: () => void }) {
  const indietro = passo === 'indietro';
  const ritrovi = indietro
    ? `Nell'editor ritroverai il codice con cui avevi superato la fase ${fase - 1}: lo modifichi e lo consegni di nuovo.`
    : fase > 1
      ? `Nell'editor ritroverai il codice con cui avevi superato la fase ${fase - 1}, quello che funzionava: resti alla fase ${fase} e riparti da lì.`
      : "Nell'editor ritroverai il codice com'era all'inizio del compito.";
  const no = useRef<HTMLButtonElement>(null);
  // Il fuoco va su «No»: un Invio di troppo non cancella niente. Esc chiude l'avviso.
  useEffect(() => {
    no.current?.focus();
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAnnulla();
    };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onAnnulla]);

  return (
    <section role="alertdialog" aria-labelledby="avviso-ricomincia-titolo" aria-describedby="avviso-ricomincia-testo" className="rounded-xl border-2 border-red-500/60 bg-red-500/10 p-4 sm:p-5">
      <p id="avviso-ricomincia-titolo" className="text-lg font-bold">
        ⚠️ {indietro ? `Vuoi tornare alla fase ${fase - 1}?` : `Vuoi ricominciare la fase ${fase}?`}
      </p>
      <div id="avviso-ricomincia-testo" className="mt-2 flex flex-col gap-1 text-(--color-testo-tenue)">
        <p>
          <b className="text-(--color-testo)">Quello che hai scritto in questa fase verrà cancellato</b> e non potrai più recuperarlo.
        </p>
        <p>{ritrovi}</p>
        <p>Gli errori e le domande al tutor fatti finora restano come sono.</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button ref={no} onClick={onAnnulla} disabled={ricominciando} className="rounded-lg bg-(--color-giallo) px-4 py-2 font-bold text-black hover:brightness-110 disabled:opacity-40">
          {indietro ? `No, resto alla fase ${fase}` : 'No, tengo il mio codice'}
        </button>
        <button onClick={onConferma} disabled={ricominciando} className="rounded-lg border-2 border-red-500 px-4 py-2 font-bold text-red-300 hover:bg-red-500/20 disabled:opacity-40">
          {indietro ? (ricominciando ? 'Torno indietro…' : `Sì, cancella e torna alla fase ${fase - 1}`) : ricominciando ? 'Ricomincio…' : `Sì, cancella e ricomincia la fase ${fase}`}
        </button>
      </div>
    </section>
  );
}

function Fasi({ fatte, totale }: { fatte: number; totale: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${fatte} fasi su ${totale}`}>
      {Array.from({ length: totale }, (_, i) => (
        <div key={i} className={`h-2.5 flex-1 rounded-full ${i < fatte ? 'bg-(--color-giallo)' : i === fatte ? 'bg-(--color-giallo)/40' : 'bg-(--color-bordo)'}`} />
      ))}
    </div>
  );
}
