'use client';
/* Una classe dell'Officina, in tempo reale, solo per guardare: la tabella allievi × compiti
 * del percorso con fasi, domande e voto, la media, il lavoro di ciascuno (codice fase per
 * fase, bozza, conversazione col tutor), il CSV. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, doc, onSnapshot, type Timestamp } from 'firebase/firestore';
import { Accesso } from '@/components/officina/Accesso';
import { InterruttoreOfficina } from '@/components/officina/InterruttoreOfficina';
import { useDocente } from '@/components/officina/useDocente';
import { getClientDb } from '@/lib/firebaseClient';
import { chiamaDocente, messaggioErrore } from '@/lib/officina/client';
import { ALLIEVI, CLASSI } from '@/lib/officina/nomiCollezioni';
import { fasiDi, LEZIONI_PERCORSO } from '@/lib/officina/compiti/elenco';
import type { VoceCompito } from '@/lib/officina/regole';
import {
  chiamaIlProf,
  csvClasse,
  daAiutare,
  OBBLIGATORI_TOTALI,
  riepilogoClasse,
  SEZIONI_PERCORSO,
  SFIDE_TOTALI,
  BUG_TOTALI,
  tabellaClasse,
  TITOLI_PERCORSO,
  type AllievoVisto,
  type LavoroVisto,
  type RigaRiepilogo,
} from '@/lib/officina/tabella';

type ClasseDati = { nome: string; chiusa: boolean; lezioniSbloccate: string[] };

/** Le due viste della classe: il riepilogo per allievo o la tabella con tutti i compiti. */
type Vista = 'riepilogo' | 'compiti';
const CHIAVE_VISTA = 'officina-docente-vista';

/** La colonna del nome resta ferma quando la tabella scorre in orizzontale: fondo pieno e una riga a destra. */
const COLONNA_FISSA = 'sticky left-0 z-10 bg-(--color-fondo-card) shadow-[inset_-1px_0_0_var(--color-bordo)]';

const data = (t: unknown): Date | null => (t && typeof (t as Timestamp).toDate === 'function' ? (t as Timestamp).toDate() : null);

function lavoroDa(grezzo: Record<string, unknown>): LavoroVisto {
  return {
    fasi: (grezzo.fasi as number) ?? 0,
    consigli: (grezzo.consigli as number) ?? 0,
    errori: (grezzo.errori as number) ?? 0,
    finitoAt: data(grezzo.finitoAt),
    ultimoAt: data(grezzo.ultimoAt),
    codice: (grezzo.codice as Record<string, string>) ?? {},
    bozza: (grezzo.bozza as string) ?? '',
    tutor: ((grezzo.tutor ?? []) as Array<Record<string, unknown>>).map((s) => ({
      fase: ((s.fase as number) ?? 0) + 1,
      domanda: (s.domanda as string) ?? '',
      risposta: (s.risposta as string) ?? '',
      at: data(s.at),
    })),
    giudice: ((grezzo.giudice ?? []) as Array<Record<string, unknown>>).map((s) => ({
      fase: ((s.fase as number) ?? 0) + 1,
      esito: (s.esito as string) ?? '',
      motivo: (s.motivo as string) ?? '',
      at: data(s.at),
    })),
    ripasso: ripassoDa(grezzo.ripasso),
    anticipato: grezzo.anticipato === true,
  };
}

function ripassoDa(grezzo: unknown): LavoroVisto['ripasso'] {
  if (!grezzo || typeof grezzo !== 'object') return null;
  const r = grezzo as Record<string, unknown>;
  return {
    giro: (r.giro as number) ?? 1,
    fasi: (r.fasi as number) ?? 0,
    errori: (r.errori as number) ?? 0,
    consigli: (r.consigli as number) ?? 0,
    ultimoAt: data(r.ultimoAt),
  };
}

const ESITI_GIUDICE: Record<string, { etichetta: string; colore: string }> = {
  OK: { etichetta: '✅ giudice: OK', colore: 'text-green-300' },
  NO: { etichetta: '⛔ giudice: NO', colore: 'text-red-300' },
  CONTROLLO: { etichetta: '⛔ controllo sul codice', colore: 'text-red-300' },
  GUASTO: { etichetta: '⚠️ giudice non disponibile, promossa senza giudizio', colore: 'text-orange-300' },
};

/** I giudizi di una fase, dal più vecchio: un NO seguito da un OK racconta la correzione. */
function GiudiziFase({ giudizi }: { giudizi: LavoroVisto['giudice'] }) {
  if (giudizi.length === 0) return null;
  return (
    <ul aria-label="giudizi sul codice" className="mt-1 flex flex-col gap-0.5 text-xs">
      {giudizi.map((g, i) => {
        const e = ESITI_GIUDICE[g.esito] ?? { etichetta: g.esito, colore: '' };
        return (
          <li key={i} className={e.colore}>
            {e.etichetta}
            {g.at && <span className="text-(--color-testo-tenue)"> · {g.at.toLocaleString('it-IT')}</span>}
            {g.motivo && <span className="block text-(--color-testo)">{g.motivo}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function scarica(nome: string, contenuto: string) {
  const url = URL.createObjectURL(new Blob(['﻿' + contenuto], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

export function Classe({ classeId }: { classeId: string }) {
  const { stato, messaggio, accediGoogle, accediProva, esci } = useDocente();
  const [classe, setClasse] = useState<ClasseDati | null>(null);
  const [allievi, setAllievi] = useState<AllievoVisto[]>([]);
  const [errore, setErrore] = useState('');
  const [aperta, setAperta] = useState<{ uid: string; compitoId: string } | null>(null);
  const [vista, setVista] = useState<Vista>('compiti');
  /** A chi si sbloccano le lezioni: '' è tutta la classe, altrimenti l'uid di un allievo. */
  const [perChi, setPerChi] = useState('');

  // La vista scelta resta per la prossima volta, su questo browser.
  useEffect(() => {
    try {
      if (localStorage.getItem(CHIAVE_VISTA) === 'riepilogo') setVista('riepilogo');
    } catch {}
  }, []);
  const scegliVista = (v: Vista) => {
    setVista(v);
    try {
      localStorage.setItem(CHIAVE_VISTA, v);
    } catch {}
  };

  useEffect(() => {
    if (stato !== 'ok') return;
    return onSnapshot(
      doc(getClientDb(), CLASSI, classeId),
      (snap) => {
        const d = snap.data();
        if (!d) {
          setErrore('Classe inesistente');
          return;
        }
        setClasse({ nome: d.nome, chiusa: Boolean(d.chiusa), lezioniSbloccate: Array.isArray(d.lezioniSbloccate) ? d.lezioniSbloccate : [] });
      },
      (e) => setErrore(`Lettura della classe non riuscita: ${e.message}`),
    );
  }, [stato, classeId]);

  useEffect(() => {
    if (stato !== 'ok') return;
    return onSnapshot(
      collection(getClientDb(), CLASSI, classeId, ALLIEVI),
      (snap) =>
        setAllievi(
          snap.docs.map((d) => {
            const a = d.data();
            return {
              uid: d.id,
              nome: a.nome ?? '?',
              email: a.email ?? '',
              lezioniSbloccate: Array.isArray(a.lezioniSbloccate) ? (a.lezioniSbloccate as string[]) : [],
              lavori: Object.fromEntries(Object.entries((a.lavori ?? {}) as Record<string, Record<string, unknown>>).map(([k, v]) => [k, lavoroDa(v)])),
            };
          }),
        ),
      (e) => setErrore(`Lettura degli allievi non riuscita: ${e.message}`),
    );
  }, [stato, classeId]);

  const azione = useCallback(
    async (nome: string, corpo: Record<string, unknown> = {}) => {
      setErrore('');
      try {
        await chiamaDocente(nome, { classeId, ...corpo });
      } catch (e) {
        setErrore(messaggioErrore(e));
      }
    },
    [classeId],
  );

  const sbloccate = classe?.lezioniSbloccate;
  const righe = useMemo(() => tabellaClasse(allievi, sbloccate), [allievi, sbloccate]);
  const riepilogo = useMemo(() => riepilogoClasse(allievi, sbloccate), [allievi, sbloccate]);
  const fermi = useMemo(() => daAiutare(righe), [righe]);

  if (stato !== 'ok') return <Accesso ruolo="docente" stato={stato} messaggio={messaggio} accediGoogle={accediGoogle} accediProva={accediProva} esci={esci} />;
  if (!classe) return <main className="p-8 text-(--color-testo-tenue)">{errore || 'Un attimo…'}</main>;

  const allievoScelto = perChi ? allievi.find((a) => a.uid === perChi) : undefined;
  const conSblocchi = allievi.filter((a) => a.lezioniSbloccate?.length).length;
  const dettaglio = aperta ? allievi.find((a) => a.uid === aperta.uid) : undefined;
  const compitoAperto = aperta ? TITOLI_PERCORSO.find((c) => c.id === aperta.compitoId) : undefined;

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-5 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/officina/docente" className="text-sm text-(--color-testo-tenue) underline">
            ← tutte le classi
          </Link>
          <h1 className="text-2xl font-black">
            Classe {classe.nome}
            <span className={`ml-2 text-base font-normal ${classe.chiusa ? 'text-(--color-testo-tenue)' : 'text-(--color-verde)'}`}>{classe.chiusa ? '🔒 Officina chiusa' : '● Officina aperta'}</span>
          </h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => scarica(`officina-${classe.nome}.csv`, csvClasse(righe))} className="rounded-lg border border-(--color-bordo) px-3 py-1.5 text-sm hover:border-(--color-giallo)">
            Scarica CSV
          </button>
          <InterruttoreOfficina chiusa={classe.chiusa} onCambia={(chiusa) => void azione(chiusa ? 'chiudiClasse' : 'apriClasse')} />
        </div>
      </header>

      <p className="text-sm text-(--color-testo-tenue)">
        {classe.chiusa
          ? 'A Officina chiusa gli allievi vedono i compiti e il loro codice ma non consegnano e non parlano col tutor: niente compiti fatti dall’IA a casa. Riaprila all’inizio della lezione.'
          : 'A fine lezione chiudi l’Officina: gli allievi non potranno consegnare né chiedere al tutor fino alla prossima volta. Il lavoro resta salvato.'}
      </p>

      <details className="rounded-xl border border-(--color-bordo) bg-(--color-fondo-card) p-3">
        <summary className="cursor-pointer font-bold">
          🔓 Lezioni sbloccate
          <span className="ml-2 text-sm font-normal text-(--color-testo-tenue)">
            {classe.lezioniSbloccate.length} alla classe · {conSblocchi} {conSblocchi === 1 ? 'allievo' : 'allievi'} con sblocchi suoi
          </span>
        </summary>
        <p className="mt-2 text-sm text-(--color-testo-tenue)">
          Con la spunta, quella lezione si apre anche a chi non ci è ancora arrivato: prima il compito facile, finito quello il normale, poi la sfida e la caccia al bug. Il resto del percorso non cambia: i compiti delle lezioni prima restano da fare in ordine. Se togli la spunta, chi ha già cominciato un compito lo tiene aperto.
        </p>
        <label className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          Sblocca a
          <select aria-label="a chi sbloccare" value={allievoScelto ? perChi : ''} onChange={(e) => setPerChi(e.target.value)} className="rounded border border-(--color-bordo) bg-(--color-fondo) px-2 py-1 text-(--color-testo)">
            <option value="">tutta la classe</option>
            {righe.map((r) => (
              <option key={r.uid} value={r.uid}>
                {r.nome}
                {allievi.find((a) => a.uid === r.uid)?.lezioniSbloccate?.length ? ' 🔓' : ''}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {LEZIONI_PERCORSO.map((lezione) => {
            const dellaClasse = classe.lezioniSbloccate.includes(lezione);
            // Per il singolo allievo, la lezione già sbloccata alla classe è aperta comunque.
            const ferma = Boolean(allievoScelto) && dellaClasse;
            return (
              <label key={lezione} className={`flex items-center gap-2 text-sm ${ferma ? 'text-(--color-testo-tenue)' : ''}`} title={ferma ? 'Già sbloccata a tutta la classe' : undefined}>
                <input
                  type="checkbox"
                  disabled={ferma}
                  checked={dellaClasse || Boolean(allievoScelto?.lezioniSbloccate?.includes(lezione))}
                  onChange={(e) => void azione('sbloccaLezione', { lezione, sbloccata: e.target.checked, ...(allievoScelto ? { uid: allievoScelto.uid } : {}) })}
                />
                {lezione}
              </label>
            );
          })}
        </div>
      </details>

      {errore && (
        <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-red-200">
          {errore}
        </p>
      )}

      {fermi.length > 0 && (
        <section aria-label="allievi senza più aiuti" className="rounded-xl border border-(--color-giallo)/40 bg-(--color-giallo)/10 p-3">
          <p className="font-bold">🙋 Senza più aiuti del tutor: ti stanno cercando</p>
          <ul className="mt-1 text-sm">
            {fermi.map((f) => (
              <li key={`${f.uid}-${f.compito}`}>
                {f.nome} · {f.compito}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div role="tablist" aria-label="vista della classe" className="flex gap-2">
        {(
          [
            ['riepilogo', '📊 Riepilogo per allievo'],
            ['compiti', '🗂️ Tutti i compiti'],
          ] as const
        ).map(([v, etichetta]) => (
          <button
            key={v}
            role="tab"
            aria-selected={vista === v}
            onClick={() => scegliVista(v)}
            className={`rounded-lg border px-3 py-1.5 text-sm ${vista === v ? 'border-(--color-giallo) font-bold text-(--color-giallo)' : 'border-(--color-bordo) text-(--color-testo-tenue) hover:border-(--color-giallo)'}`}
          >
            {etichetta}
          </button>
        ))}
      </div>

      {vista === 'riepilogo' ? (
        <Riepilogo righe={riepilogo} nomeClasse={classe.nome} aperta={aperta} onApri={(uid, compitoId) => setAperta(aperta?.uid === uid && aperta.compitoId === compitoId ? null : { uid, compitoId })} />
      ) : (
        <section className="overflow-x-auto rounded-xl border border-(--color-bordo) bg-(--color-fondo-card)">
          <table className="w-full text-left" aria-label="tabella della classe">
            <thead className="text-sm text-(--color-testo-tenue)">
              <tr className="text-xs uppercase tracking-wide">
                <th className={COLONNA_FISSA} />
                {SEZIONI_PERCORSO.map((s) => (
                  <th key={s.id} colSpan={s.compiti} className="border-b border-(--color-bordo) px-3 py-1 text-center font-normal">
                    {s.titolo}
                  </th>
                ))}
                <th colSpan={2} />
              </tr>
              <tr>
                <th className={`${COLONNA_FISSA} px-3 py-2`}>Allievo</th>
                {TITOLI_PERCORSO.map((c, i) => (
                  <th key={c.id} className="px-3 py-2">
                    {i + 1}. {c.titolo}
                    {c.sfida && (
                      <span className="ml-1 text-xs font-normal text-(--color-giallo)" title="Sfida facoltativa: fuori dalla media, se finita aggiunge mezzo punto di bonus">
                        ⭐ sfida
                      </span>
                    )}
                    {c.bug && (
                      <span className="ml-1 text-xs font-normal text-red-300" title="Caccia al bug facoltativa: codice già scritto con tre errori. Fuori dalla media, se finita aggiunge due decimi di bonus">
                        🐞 bug
                      </span>
                    )}
                  </th>
                ))}
                <th className="px-3 py-2">Media</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {righe.length === 0 && (
                <tr>
                  <td colSpan={TITOLI_PERCORSO.length + 3} className="px-3 py-4 text-(--color-testo-tenue)">
                    Nessun allievo è ancora entrato: quando accedono scelgono la classe «{classe.nome}».
                  </td>
                </tr>
              )}
              {righe.map((r) => (
                <tr key={r.uid} className="border-t border-(--color-bordo)">
                  <td className={`${COLONNA_FISSA} max-w-36 px-3 py-2 sm:max-w-56`}>
                    <p className="font-bold">{r.nome}</p>
                    <p className="truncate text-xs text-(--color-testo-tenue)" title={r.email}>
                      {r.email}
                    </p>
                  </td>
                  {r.voci.map((v) => (
                    <td key={v.id} className="px-3 py-2">
                      <button
                        onClick={() => setAperta(aperta?.uid === r.uid && aperta.compitoId === v.id ? null : { uid: r.uid, compitoId: v.id })}
                        disabled={v.stato === 'bloccato'}
                        className={`rounded-lg border px-2 py-1 text-left hover:border-(--color-giallo) disabled:cursor-default disabled:hover:border-transparent ${
                          aperta?.uid === r.uid && aperta.compitoId === v.id ? 'border-(--color-giallo)' : 'border-transparent'
                        }`}
                        aria-label={`${r.nome}: ${v.id}`}
                      >
                        <Cella v={v} />
                      </button>
                    </td>
                  ))}
                  <td className="px-3 py-2 font-mono text-lg font-black text-(--color-giallo)">
                    {r.media ?? '–'}
                    {r.bonus > 0 && <span className="ml-1 text-xs font-normal text-(--color-verde)" title="bonus delle sfide e delle cacce al bug finite, già nella media">+{r.bonus}</span>}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => {
                        if (confirm(`Togliere ${r.nome} dalla classe? I suoi lavori vanno persi.`)) void azione('rimuoviAllievo', { uid: r.uid });
                      }}
                      className="text-xs text-(--color-testo-tenue) hover:text-red-300"
                    >
                      togli
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {dettaglio && compitoAperto && <Lavoro allievo={dettaglio} titolo={compitoAperto.titolo} fasiTotali={fasiDi(compitoAperto.id)} lavoro={dettaglio.lavori[compitoAperto.id] ?? null} onChiudi={() => setAperta(null)} />}
    </main>
  );
}

/** Il riepilogo per allievo: quanti compiti ha finito, le sfide, i ripassi, dove sta lavorando. Un clic su un compito in corso apre il suo lavoro. */
function Riepilogo({
  righe,
  nomeClasse,
  aperta,
  onApri,
}: {
  righe: RigaRiepilogo[];
  nomeClasse: string;
  aperta: { uid: string; compitoId: string } | null;
  onApri: (uid: string, compitoId: string) => void;
}) {
  const [ordine, setOrdine] = useState<'nome' | 'finiti'>('nome');
  const ordinate = ordine === 'nome' ? righe : [...righe].sort((a, b) => b.obbligatoriFiniti - a.obbligatoriFiniti || b.sfideFinite - a.sfideFinite || a.nome.localeCompare(b.nome, 'it'));
  const mediaFiniti = righe.length ? Math.round((righe.reduce((s, r) => s + r.obbligatoriFiniti, 0) / righe.length) * 10) / 10 : 0;

  return (
    <section aria-label="riepilogo della classe" className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-(--color-testo-tenue)">
        <p>
          {righe.length} {righe.length === 1 ? 'allievo' : 'allievi'} · in media <strong className="text-(--color-testo)">{String(mediaFiniti).replace('.', ',')}</strong> compiti finiti su{' '}
          {OBBLIGATORI_TOTALI}
        </p>
        <label className="flex items-center gap-2">
          Ordina per
          <select value={ordine} onChange={(e) => setOrdine(e.target.value as 'nome' | 'finiti')} className="rounded border border-(--color-bordo) bg-(--color-fondo) px-2 py-1 text-(--color-testo)">
            <option value="nome">nome</option>
            <option value="finiti">compiti finiti</option>
          </select>
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-(--color-bordo) bg-(--color-fondo-card)">
        <table className="w-full text-left" aria-label="riepilogo per allievo">
          <thead className="text-sm text-(--color-testo-tenue)">
            <tr>
              <th className={`${COLONNA_FISSA} px-3 py-2`}>Allievo</th>
              <th className="px-3 py-2" title="Compiti facili e normali finiti: sono quelli che contano per la media">
                Compiti finiti
              </th>
              <th className="px-3 py-2" title="Sfide facoltative finite: mezzo punto di bonus ciascuna">
                ⭐ Sfide
              </th>
              <th className="px-3 py-2" title="Cacce al bug facoltative finite: due decimi di bonus ciascuna">
                🐞 Bug
              </th>
              <th className="px-3 py-2" title="Compiti finiti e poi rifatti per esercizio">
                🔁 Rifatti
              </th>
              <th className="px-3 py-2">In corso</th>
              <th className="px-3 py-2" title="Domande al tutor in tutti i compiti, senza quelle dei ripassi">
                🧑‍🏫 Domande
              </th>
              <th className="px-3 py-2">Ultima consegna</th>
              <th className="px-3 py-2">Media</th>
            </tr>
          </thead>
          <tbody>
            {ordinate.length === 0 && (
              <tr>
                <td colSpan={9} className="px-3 py-4 text-(--color-testo-tenue)">
                  Nessun allievo è ancora entrato: quando accedono scelgono la classe «{nomeClasse}».
                </td>
              </tr>
            )}
            {ordinate.map((r) => (
              <tr key={r.uid} className="border-t border-(--color-bordo)">
                <td className={`${COLONNA_FISSA} max-w-36 px-3 py-2 sm:max-w-56`}>
                  <p className="font-bold">{r.nome}</p>
                  <p className="truncate text-xs text-(--color-testo-tenue)" title={r.email}>
                    {r.email}
                  </p>
                </td>
                <td className="px-3 py-2">
                  <span className="font-mono text-lg font-black">{r.obbligatoriFiniti}</span>
                  <span className="font-mono text-sm text-(--color-testo-tenue)">/{OBBLIGATORI_TOTALI}</span>
                  <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-(--color-bordo)" aria-hidden>
                    <span className="block h-full rounded-full bg-(--color-verde)" style={{ width: `${(r.obbligatoriFiniti / OBBLIGATORI_TOTALI) * 100}%` }} />
                  </span>
                </td>
                <td className="px-3 py-2 font-mono">
                  {r.sfideFinite}
                  <span className="text-sm text-(--color-testo-tenue)">/{SFIDE_TOTALI}</span>
                </td>
                <td className="px-3 py-2 font-mono">
                  {r.bugFiniti}
                  <span className="text-sm text-(--color-testo-tenue)">/{BUG_TOTALI}</span>
                </td>
                <td className="px-3 py-2 font-mono">{r.rifatti || <span className="text-(--color-testo-tenue)">–</span>}</td>
                <td className="px-3 py-2 text-sm">
                  {r.inCorso.length === 0 ? (
                    <span className="text-(--color-testo-tenue)">–</span>
                  ) : (
                    <span className="flex flex-wrap gap-1">
                      {r.inCorso.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => onApri(r.uid, c.id)}
                          className={`rounded border px-1.5 py-0.5 text-left hover:border-(--color-giallo) ${aperta?.uid === r.uid && aperta.compitoId === c.id ? 'border-(--color-giallo)' : 'border-(--color-bordo)'}`}
                        >
                          {c.titolo}
                        </button>
                      ))}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 font-mono">{r.domande}</td>
                <td className="px-3 py-2 text-sm whitespace-nowrap text-(--color-testo-tenue)">
                  {r.ultimaConsegna ? r.ultimaConsegna.toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–'}
                </td>
                <td className="px-3 py-2 font-mono text-lg font-black text-(--color-giallo)">{r.media ?? '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Cella({ v }: { v: VoceCompito }) {
  if (v.stato === 'bloccato') return <span className="text-(--color-testo-tenue)">🔒</span>;
  // Fermo sulla prima fase con il tutor già usato: si vede anche se nessuna fase è finita.
  if (v.stato === 'da-cominciare' && v.consigli === 0) return <span className="text-(--color-testo-tenue)">{v.anticipato ? <span title="Aperto per lo sblocco della lezione">🔓</span> : '—'}</span>;
  return (
    <span className="flex items-baseline gap-2">
      {v.anticipato && <span title="Cominciato per lo sblocco della lezione, prima di arrivarci">🔓</span>}
      <span className="font-mono text-sm text-(--color-testo-tenue)">
        {v.fasi}/{fasiDi(v.id)}
      </span>
      {v.consigli > 0 && <span className="text-sm text-(--color-giallo)">🧑‍🏫 {v.consigli}</span>}
      {chiamaIlProf(v) && <span title="Ha finito gli aiuti del tutor su questo compito">🙋</span>}
      {v.voto !== null && <span className="font-mono text-lg font-black text-(--color-giallo)">{v.voto}</span>}
    </span>
  );
}

/** Il lavoro di un allievo su un compito: codice fase per fase con i giudizi, bozza, conversazione. */
function Lavoro({ allievo, titolo, fasiTotali, lavoro, onChiudi }: { allievo: AllievoVisto; titolo: string; fasiTotali: number; lavoro: LavoroVisto | null; onChiudi: () => void }) {
  const fasi = lavoro ? Object.entries(lavoro.codice).sort((a, b) => Number(a[0]) - Number(b[0])) : [];
  return (
    <section aria-label="lavoro dell'allievo" className="flex flex-col gap-3 rounded-xl border border-(--color-giallo)/40 bg-(--color-giallo)/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">
          {allievo.nome} · {titolo}
        </h2>
        <button onClick={onChiudi} className="text-sm text-(--color-testo-tenue) underline">
          chiudi
        </button>
      </div>
      {!lavoro ? (
        <p className="text-(--color-testo-tenue)">Non ha ancora aperto il compito.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <p className="mb-1 text-sm font-bold text-(--color-testo-tenue)">
              {lavoro.fasi}/{fasiTotali} fasi · {lavoro.errori} {lavoro.errori === 1 ? 'errore' : 'errori'}
              {lavoro.ultimoAt && ` · ultima consegna ${lavoro.ultimoAt.toLocaleString('it-IT')}`}
            </p>
            {fasi.map(([k, codice]) => (
              <details key={k} open={Number(k) === fasi.length - 1} className="mb-1">
                <summary className="cursor-pointer text-sm">Fase {Number(k) + 1}</summary>
                <pre className="overflow-x-auto rounded bg-black/40 p-2 font-mono text-sm text-(--color-giallo)">{codice}</pre>
                <GiudiziFase giudizi={lavoro.giudice.filter((g) => g.fase === Number(k) + 1)} />
              </details>
            ))}
            {lavoro.bozza && (
              <details className="mb-1">
                <summary className="cursor-pointer text-sm">Bozza in corso (fase {lavoro.fasi + 1})</summary>
                <pre className="overflow-x-auto rounded bg-black/40 p-2 font-mono text-sm">{lavoro.bozza}</pre>
              </details>
            )}
            {/* I giudizi della fase in corso, che non ha ancora un codice promosso. */}
            {lavoro.fasi < fasiTotali && <GiudiziFase giudizi={lavoro.giudice.filter((g) => g.fase === lavoro.fasi + 1)} />}
            {lavoro.ripasso && (
              <p className="mt-2 rounded bg-(--color-verde)/10 p-2 text-sm">
                🔁 Rifatto per esercizio{lavoro.ripasso.giro > 1 && ` ${lavoro.ripasso.giro} volte`} (non cambia il voto): {lavoro.ripasso.fasi < fasiTotali ? 'giro in corso' : 'ultimo giro finito'},{' '}
                {lavoro.ripasso.fasi}/{fasiTotali} fasi · {lavoro.ripasso.errori} {lavoro.ripasso.errori === 1 ? 'errore' : 'errori'} · {lavoro.ripasso.consigli}{' '}
                {lavoro.ripasso.consigli === 1 ? 'domanda' : 'domande'} al tutor
                {lavoro.ripasso.ultimoAt && ` · ultima consegna ${lavoro.ripasso.ultimoAt.toLocaleString('it-IT')}`}
              </p>
            )}
          </div>
          <div>
            <p className="mb-1 text-sm font-bold text-(--color-testo-tenue)">
              {lavoro.tutor.length} {lavoro.tutor.length === 1 ? 'domanda' : 'domande'} al tutor
            </p>
            <ol aria-label="conversazione" className="flex flex-col gap-2">
              {/* Dalla domanda più recente alla più vecchia. */}
              {[...lavoro.tutor].reverse().map((s, i) => (
                <li key={lavoro.tutor.length - i} className="rounded bg-black/30 p-2 text-sm">
                  <p className="text-(--color-testo-tenue)">
                    fase {s.fase}
                    {s.at && ` · ${s.at.toLocaleString('it-IT')}`}
                  </p>
                  <p className="font-bold">{s.domanda || '(non so andare avanti)'}</p>
                  <p className="whitespace-pre-line">{s.risposta}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
