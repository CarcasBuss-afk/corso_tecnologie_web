import { describe, expect, it } from 'vitest';
import { PERCORSO } from './regole';
import { eCacciaAlBug, eFacoltativo, fasiDi } from './compiti/elenco';
import { bonusSfide, dominiAmmessi, emailAmmessa, mediaConBonus, mediaVoti, percorsoDi, semeDa, semeDelGiro, votoSeFinisce } from './regole';

describe('il percorso', () => {
  it('sblocca un compito alla volta', () => {
    const voci = percorsoDi({});
    expect(voci[0].stato).toBe('da-cominciare');
    expect(voci.slice(1).every((v) => v.stato === 'bloccato')).toBe(true);
    const dopo = percorsoDi({ [PERCORSO[0]]: { fasi: 5, consigli: 2 } });
    expect(dopo[0]).toMatchObject({ stato: 'finito', voto: 8 });
    expect(dopo[1].stato).toBe('da-cominciare');
    expect(percorsoDi({ [PERCORSO[0]]: { fasi: 2, consigli: 0 } })[0].stato).toBe('in-corso');
  });

  it('un compito già aperto non si blocca, anche se prima ne arriva uno nuovo', () => {
    // Chi lavorava al secondo compito prima che il primo esistesse: il secondo resta aperto, il terzo no.
    const voci = percorsoDi({ [PERCORSO[1]]: { fasi: 2, consigli: 0 } });
    expect(voci[0].stato).toBe('da-cominciare');
    expect(voci[1].stato).toBe('in-corso');
    expect(voci[2].stato).toBe('bloccato');
  });

  it('la sfida si apre con il normale finito, ma non blocca il compito dopo', () => {
    const iSfida = PERCORSO.findIndex((id) => eFacoltativo(id));
    const normale = PERCORSO[iSfida - 1];
    const prima = percorsoDi({ [PERCORSO[0]]: { fasi: 5, consigli: 0 }, [normale]: { fasi: 2, consigli: 0 } });
    expect(prima[iSfida].stato).toBe('bloccato');
    const finiti = Object.fromEntries(PERCORSO.slice(0, iSfida).map((id) => [id, { fasi: fasiDi(id), consigli: 0 }]));
    const dopo = percorsoDi(finiti);
    expect(dopo[iSfida].stato).toBe('da-cominciare');
    expect(dopo[iSfida + 1].stato).toBe('da-cominciare');
  });

  it('chi è già più avanti trova aperti anche i compiti nuovi entrati prima', () => {
    const voci = percorsoDi({ [PERCORSO[5]]: { fasi: 1, consigli: 0 } });
    expect(voci.slice(0, 6).every((v) => v.stato !== 'bloccato')).toBe(true);
  });

  it('chi è già più avanti non va oltre finché non finisce gli obbligatori entrati prima', () => {
    const iCampanello = PERCORSO.indexOf('campanello');
    const finito = (id: (typeof PERCORSO)[number]) => [id, { fasi: fasiDi(id), consigli: 0 }];
    const soloCampanello = percorsoDi(Object.fromEntries([finito('campanello')]));
    expect(soloCampanello[iCampanello].stato).toBe('finito');
    expect(soloCampanello.slice(iCampanello + 1).every((v) => v.stato === 'bloccato')).toBe(true);
    // Finiti tutti gli obbligatori prima, le sfide saltate non fermano: si apre quello dopo.
    const obbligatori = PERCORSO.slice(0, iCampanello + 1).filter((id) => !eFacoltativo(id));
    const dopo = percorsoDi(Object.fromEntries(obbligatori.map(finito)));
    expect(dopo[iCampanello + 1].stato).toBe('da-cominciare');
    expect(dopo[iCampanello + 2].stato).toBe('da-cominciare');
    expect(dopo[iCampanello + 3].stato).toBe('bloccato');
  });

  it('la lezione sbloccata dal docente apre il suo facile, poi il normale, poi la sfida', () => {
    const L9 = 'Modulo 4 · Lezione 9';
    const della9 = ['raddoppiatore', 'magliette', 'pagella', 'noleggio'];
    const aperti = (lavori: Parameters<typeof percorsoDi>[0]) => percorsoDi(lavori, [L9]).filter((v) => v.stato !== 'bloccato').map((v) => v.id);
    const fatto = (id: (typeof PERCORSO)[number]) => ({ fasi: fasiDi(id), consigli: 0, anticipato: true });
    expect(percorsoDi({}, [L9]).find((v) => v.id === 'raddoppiatore')).toMatchObject({ stato: 'da-cominciare', anticipato: true });
    expect(aperti({})).toEqual([PERCORSO[0], 'raddoppiatore']);
    expect(aperti({ raddoppiatore: { fasi: 1, consigli: 0, anticipato: true } })).toEqual([PERCORSO[0], 'raddoppiatore']);
    expect(aperti({ raddoppiatore: fatto('raddoppiatore') })).toEqual([PERCORSO[0], 'raddoppiatore', 'magliette']);
    expect(aperti({ raddoppiatore: fatto('raddoppiatore'), magliette: fatto('magliette') })).toEqual([PERCORSO[0], ...della9]);
    // Chi ci è arrivato per la sua strada non è un anticipato.
    const tutti = Object.fromEntries(PERCORSO.filter((id) => !della9.includes(id)).map((id) => [id, { fasi: fasiDi(id), consigli: 0 }]));
    expect(percorsoDi(tutti, [L9]).find((v) => v.id === 'raddoppiatore')).toMatchObject({ stato: 'da-cominciare', anticipato: false });
  });

  it('per il docente tutto il percorso è aperto, e niente è anticipato', () => {
    const voci = percorsoDi({}, [], true);
    expect(voci.every((v) => v.stato === 'da-cominciare' && !v.anticipato)).toBe(true);
    expect(percorsoDi({ [PERCORSO[3]]: { fasi: 1, consigli: 0 } }, [], true)[3].stato).toBe('in-corso');
  });

  it('il lavoro anticipato non apre i compiti prima, e resta aperto se il docente toglie lo sblocco', () => {
    const lavori = { magliette: { fasi: 2, consigli: 0, anticipato: true } };
    const senza = percorsoDi(lavori);
    expect(senza.find((v) => v.id === 'magliette')).toMatchObject({ stato: 'in-corso', anticipato: true });
    expect(senza.filter((v) => v.stato !== 'bloccato').map((v) => v.id)).toEqual([PERCORSO[0], 'magliette']);
    // Finito in anticipo: il voto c'è, ma il compito dopo non si apre.
    const finito = percorsoDi({ raddoppiatore: { fasi: fasiDi('raddoppiatore'), consigli: 1, anticipato: true } });
    expect(finito.find((v) => v.id === 'raddoppiatore')).toMatchObject({ stato: 'finito', voto: 9 });
    expect(finito.find((v) => v.id === 'magliette')?.stato).toBe('bloccato');
  });

  it('le sfide non entrano nella media: ognuna finita dà mezzo punto di bonus, fino a 10', () => {
    const [s1, s2] = PERCORSO.filter((id) => eFacoltativo(id) && !eCacciaAlBug(id));
    expect(mediaVoti([{ id: PERCORSO[0], voto: 10 }, { id: s1, voto: 5 }])).toBe(10);
    expect(mediaConBonus([{ id: PERCORSO[0], voto: 7 }, { id: s1, voto: 5 }, { id: s2, voto: null }])).toBe(7.5);
    expect(mediaConBonus([{ id: PERCORSO[0], voto: 7 }, { id: s1, voto: 6 }, { id: s2, voto: 9 }])).toBe(8);
    expect(mediaConBonus([{ id: PERCORSO[0], voto: 10 }, { id: s1, voto: 10 }])).toBe(10);
    expect(mediaConBonus([{ id: s1, voto: 10 }])).toBeNull();
    // La caccia al bug vale meno della sfida: due decimi.
    const [b1, b2] = PERCORSO.filter((id) => eCacciaAlBug(id));
    expect(bonusSfide([{ id: b1, voto: 10 }, { id: b2, voto: 6 }, { id: s1, voto: 8 }])).toBe(0.9);
    expect(mediaConBonus([{ id: PERCORSO[0], voto: 7 }, { id: b1, voto: 5 }])).toBe(7.2);
    expect(mediaVoti([{ id: PERCORSO[0], voto: 8 }, { id: b1, voto: 5 }])).toBe(8);
  });

  it('il voto non scende sotto 5 e la media ha un decimale', () => {
    expect(votoSeFinisce(0)).toBe(10);
    expect(votoSeFinisce(7)).toBe(5);
    expect(mediaVoti([{ voto: 10 }, { voto: 7 }, { voto: null }])).toBe(8.5);
    expect(mediaVoti([{ voto: null }])).toBeNull();
  });

  it('il seme è stabile e diverso fra allievi', () => {
    expect(semeDa('a|campanello')).toBe(semeDa('a|campanello'));
    expect(semeDa('a|campanello')).not.toBe(semeDa('b|campanello'));
  });

  it('ammette solo il dominio della scuola, se configurato', () => {
    const d = dominiAmmessi(' @Scuola.it, altra.edu ');
    expect(d).toEqual(['scuola.it', 'altra.edu']);
    expect(emailAmmessa('luca@scuola.it', d)).toBe(true);
    expect(emailAmmessa('luca@gmail.com', d)).toBe(false);
    expect(emailAmmessa('luca@gmail.com', [])).toBe(true);
  });
});

describe('i giri del compito', () => {
  it('il primo giro ha il seme di sempre, i ripassi semi loro', () => {
    expect(semeDelGiro('u1', 'pizzeria', 0)).toBe(semeDa('u1|pizzeria'));
    const semi = [0, 1, 2, 3].map((g) => semeDelGiro('u1', 'pizzeria', g));
    expect(new Set(semi).size).toBe(4);
    expect(semeDelGiro('u1', 'pizzeria', 1, 1)).not.toBe(semeDelGiro('u1', 'pizzeria', 1));
  });
});
