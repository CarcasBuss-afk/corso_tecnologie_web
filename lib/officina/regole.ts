/* L'Officina web: le regole pure del percorso (OFFICINA.md). Come nell'Officina del Giro:
 * non è una gara, ogni allievo percorre da solo lo stesso elenco di compiti, uno sbloccato
 * alla volta; il voto c'è solo a compito finito: 10 meno un punto a domanda al tutor, mai
 * sotto 5. Modulo puro: niente Firestore, niente Next. */
import { eCacciaAlBug, eFacoltativo, ELENCO_COMPITI, fasiDi, lezioneCompito, type CompitoId } from './compiti/elenco';

/** Il voto parte da qui e scende di uno a domanda al tutor. */
export const VOTO_MASSIMO = 10;
/** Sotto questo non si scende: le domande servono a imparare, non a bocciare. */
export const VOTO_MINIMO_FINITO = 5;

export const votoSeFinisce = (domande: number) => Math.max(VOTO_MINIMO_FINITO, VOTO_MASSIMO - domande);

/** Gli aiuti del tutor su un compito: arrivato al voto minimo, l'allievo chiama il prof. */
export const AIUTI_MASSIMI = VOTO_MASSIMO - VOTO_MINIMO_FINITO;

export const aiutiFiniti = (domande: number) => domande >= AIUTI_MASSIMI;

/** I compiti del percorso, nell'ordine in cui si sbloccano. */
export const PERCORSO: CompitoId[] = ELENCO_COMPITI;

/**
 * Il seme del compito per un allievo: dal suo uid e dal compito, così i parametri sono
 * suoi e restano gli stessi a ogni apertura. FNV-1a a 32 bit.
 */
export function semeDa(testo: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < testo.length; i++) {
    h ^= testo.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0 || 1;
}

/**
 * Il seme di un giro del compito. Il giro 0 è il primo, quello che dà il voto; a compito
 * finito l'allievo può rifarlo per esercizio (giro 1, 2, …) e ogni giro ha dati suoi, così
 * non basta ricopiare la soluzione di prima. La variante serve a scartare un seme che
 * ridarebbe gli stessi dati (compiti/index.ts, semeRipasso).
 */
export function semeDelGiro(uid: string, compito: string, giro: number, variante = 0): number {
  if (giro === 0) return semeDa(`${uid}|${compito}`);
  return semeDa(`${uid}|${compito}|ripasso${giro}${variante ? `.${variante}` : ''}`);
}

/** `anticipato`: il lavoro è cominciato su un compito aperto solo perché il docente aveva sbloccato la lezione. */
export type ProgressoCompito = { fasi: number; consigli: number; anticipato?: boolean };

export type StatoCompito = 'finito' | 'in-corso' | 'da-cominciare' | 'bloccato';

export type VoceCompito = {
  id: CompitoId;
  stato: StatoCompito;
  fasi: number;
  consigli: number;
  /** Solo a compito finito. */
  voto: number | null;
  /** Aperto solo perché il docente ha sbloccato la lezione: per la sua strada l'allievo non ci è ancora arrivato. */
  anticipato: boolean;
};

/**
 * Il percorso di un allievo: il primo compito è sempre aperto; ogni altro si sblocca quando sono
 * finiti tutti i compiti obbligatori prima di lui. La sfida e la caccia al bug sono facoltative:
 * si aprono insieme al compito dopo e non bloccano niente. Un compito già aperto non si blocca più, e nemmeno quelli
 * prima di lui: se nel percorso entra un compito nuovo prima (i facili delle lezioni), chi era
 * già più avanti non perde il lavoro, ma per andare oltre deve finire anche quelli.
 *
 * Il docente può sbloccare una lezione (`lezioniSbloccate`: quelle della classe più quelle del
 * singolo allievo): si apre anche a chi non ci è arrivato. Dentro la lezione sbloccata la regola
 * è quella di sempre: prima il facile, finito quello il normale, finito il normale la sfida e la
 * caccia al bug.
 * Sono compiti anticipati: non aprono né quelli delle lezioni prima né quelli della lezione dopo,
 * e il lavoro cominciato così porta il segno `anticipato`, perché resti aperto (e non apra
 * altro) anche quando il docente toglie lo sblocco.
 *
 * `tuttoAperto`: il percorso del docente, che entra con il suo account per provare i compiti.
 * Niente è bloccato e niente è anticipato.
 */
export function percorsoDi(lavori: Record<string, ProgressoCompito | undefined>, lezioniSbloccate: readonly string[] = [], tuttoAperto = false): VoceCompito[] {
  const ultimoAperto = PERCORSO.findLastIndex((id) => lavori[id] !== undefined && !lavori[id]?.anticipato);
  let obbligatorioFinito = true;
  /** Le lezioni sbloccate in cui c'è già un obbligatorio non finito: lì i compiti dopo aspettano. */
  const lezioniFerme = new Set<string>();
  return PERCORSO.map((id, i) => {
    const l = lavori[id] ?? { fasi: 0, consigli: 0 };
    const finito = l.fasi >= fasiDi(id);
    const lezione = lezioneCompito(id);
    const perStrada = tuttoAperto || obbligatorioFinito || i <= ultimoAperto;
    const sbloccato = lezioniSbloccate.includes(lezione) && !lezioniFerme.has(lezione);
    const anticipato = !perStrada && (l.anticipato === true || sbloccato);
    const aperto = perStrada || anticipato;
    const stato: StatoCompito = finito ? 'finito' : !aperto ? 'bloccato' : l.fasi > 0 ? 'in-corso' : 'da-cominciare';
    if (!eFacoltativo(id)) {
      obbligatorioFinito &&= finito;
      if (!finito) lezioniFerme.add(lezione);
    }
    return { id, stato, fasi: l.fasi, consigli: l.consigli, voto: finito ? votoSeFinisce(l.consigli) : null, anticipato };
  });
}

/** La media dei voti dei compiti obbligatori finiti, con un decimale; null se nessuno è finito. Sfide e cacce al bug qui non contano: danno il bonus. */
export function mediaVoti(voci: Array<{ id?: CompitoId; voto: number | null }>): number | null {
  const voti = voci
    .filter((v) => !v.id || !eFacoltativo(v.id))
    .map((v) => v.voto)
    .filter((v): v is number => v !== null);
  if (voti.length === 0) return null;
  return Math.round((voti.reduce((s, v) => s + v, 0) / voti.length) * 10) / 10;
}

/** Quanto vale ogni sfida finita: si somma alla media, con qualunque voto. */
export const BONUS_SFIDA = 0.5;
/** Quanto vale ogni caccia al bug finita: meno della sfida, perché è più corta. */
export const BONUS_BUG = 0.2;

/** Il bonus dei compiti facoltativi finiti: le sfide e le cacce al bug. */
export function bonusSfide(voci: Array<{ id?: CompitoId; voto: number | null }>): number {
  const finiti = voci.flatMap((v) => (v.id && eFacoltativo(v.id) && v.voto !== null ? [v.id] : []));
  return Math.round(finiti.reduce((s, id) => s + (eCacciaAlBug(id) ? BONUS_BUG : BONUS_SFIDA), 0) * 10) / 10;
}

/** La media che conta: quella dei compiti obbligatori più il bonus delle sfide, mai sopra 10; null finché non c'è un obbligatorio finito. */
export function mediaConBonus(voci: Array<{ id?: CompitoId; voto: number | null }>): number | null {
  const media = mediaVoti(voci);
  if (media === null) return null;
  return Math.min(VOTO_MASSIMO, Math.round((media + bonusSfide(voci)) * 10) / 10);
}

/** Dominio ammesso per gli account degli allievi (OFFICINA_DOMINIO, anche più d'uno separati da virgola). */
export function dominiAmmessi(valore: string | undefined): string[] {
  return (valore ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
}

/** Vero se l'email può entrare: nessun dominio configurato = tutti. */
export function emailAmmessa(email: string, domini: string[]): boolean {
  if (domini.length === 0) return true;
  const dominio = email.toLowerCase().split('@')[1] ?? '';
  return domini.includes(dominio);
}
