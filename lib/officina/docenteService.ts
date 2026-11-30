/* Le azioni del docente: creare le classi, aprirle e chiuderle, togliere un allievo. Tutto il
 * resto è monitoraggio, e lo fa la dashboard con onSnapshot. Aprire e chiudere è un
 * interruttore, non una fine: il docente chiude l'Officina a fine lezione (così da casa
 * nessuno si fa fare i compiti dal tutor) e la riapre la volta dopo. */
import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { getDb } from '@/lib/firebaseAdmin';
import { LEZIONI_PERCORSO } from './compiti/elenco';
import type { Docente } from './docenteAuth';
import { ApiError, testo } from './http';
import { allieviRef, appartenenzeRef, classiRef } from './store';

function idClasse(body: Record<string, unknown>): string {
  const id = testo(body.classeId, 64);
  if (!id) throw new ApiError(400, 'INVALID_BODY', 'Manca la classe');
  return id;
}

export async function creaClasse(body: Record<string, unknown>, docente: Docente) {
  const nome = testo(body.nome, 40);
  if (!nome) throw new ApiError(400, 'INVALID_BODY', 'Manca il nome della classe');
  const ref = await classiRef().add({ nome, docenteUid: docente.uid, docenteEmail: docente.email, createdAt: FieldValue.serverTimestamp(), chiusa: false });
  return { classeId: ref.id };
}

async function impostaChiusa(body: Record<string, unknown>, chiusa: boolean) {
  const ref = classiRef().doc(idClasse(body));
  if (!(await ref.get()).exists) throw new ApiError(404, 'CLASSE_NON_TROVATA', 'Classe inesistente');
  await ref.update({ chiusa });
  return { ok: true, chiusa };
}

/** Fine lezione: niente consegne né tutor finché il docente non riapre. */
export const chiudiClasse = (body: Record<string, unknown>) => impostaChiusa(body, true);
/** Si ricomincia: tutto riprende da dove era. */
export const apriClasse = (body: Record<string, unknown>) => impostaChiusa(body, false);

/**
 * Sbloccare una lezione a tutta la classe, o a un solo allievo (con `uid`): si apre anche a chi
 * non ci è ancora arrivato (regole.ts, percorsoDi). Togliere lo sblocco non chiude i compiti già
 * cominciati.
 */
export async function sbloccaLezione(body: Record<string, unknown>) {
  const classeId = idClasse(body);
  const uid = testo(body.uid, 128);
  const ref = uid ? allieviRef(classeId).doc(uid) : classiRef().doc(classeId);
  const lezione = testo(body.lezione, 80);
  if (!LEZIONI_PERCORSO.includes(lezione)) throw new ApiError(400, 'INVALID_BODY', 'Lezione inesistente');
  if (typeof body.sbloccata !== 'boolean') throw new ApiError(400, 'INVALID_BODY', 'Manca se la lezione va sbloccata o no');
  if (!(await ref.get()).exists) throw new ApiError(404, 'CLASSE_NON_TROVATA', uid ? 'Allievo inesistente in questa classe' : 'Classe inesistente');
  await ref.update({ lezioniSbloccate: body.sbloccata ? FieldValue.arrayUnion(lezione) : FieldValue.arrayRemove(lezione) });
  return { ok: true, lezione, sbloccata: body.sbloccata };
}

export async function rimuoviAllievo(body: Record<string, unknown>) {
  const classeId = idClasse(body);
  const uid = testo(body.uid, 128);
  if (!uid) throw new ApiError(400, 'INVALID_BODY', "Manca l'allievo");
  const batch = getDb().batch();
  batch.delete(allieviRef(classeId).doc(uid));
  batch.set(appartenenzeRef().doc(uid), { classi: FieldValue.arrayRemove(classeId) }, { merge: true });
  await batch.commit();
  return { ok: true };
}
