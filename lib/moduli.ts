export interface Lezione {
  id: string;
  titolo: string;
  slug: string;
  durata: string; // es. "45 min"
  difficolta: "facile" | "media" | "difficile";
}

export interface Modulo {
  id: number;
  titolo: string;
  slug: string;
  descrizione: string;
  ore: number;
  icona: string; // emoji
  colore: string; // classe Tailwind
  lezioni: Lezione[];
}

// Helper per ottenere le lezioni di un modulo
export function getLezioniByModuloSlug(moduloSlug: string): Lezione[] {
  const modulo = moduli.find((m) => m.slug === moduloSlug);
  return modulo?.lezioni || [];
}

export const moduli: Modulo[] = [
  {
    id: 1,
    titolo: "HTML - Le Basi",
    slug: "modulo-1-html",
    descrizione: "Impara a creare la struttura delle pagine web",
    ore: 15,
    icona: "📄",
    colore: "bg-blue-500",
    lezioni: [
      {
        id: "1",
        titolo: "Il Primo Giorno",
        slug: "lezione-1-primo-giorno",
        durata: "2 ore",
        difficolta: "facile",
      },
      {
        id: "2",
        titolo: "Titoli e Gerarchia",
        slug: "lezione-2-titoli-gerarchia",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "3",
        titolo: "Paragrafi e Testo",
        slug: "lezione-3-paragrafi-testo",
        durata: "1 ora",
        difficolta: "facile",
      },
      {
        id: "4",
        titolo: "Formattare il Testo",
        slug: "lezione-4-formattare-testo",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "5",
        titolo: "Link e Navigazione",
        slug: "lezione-5-link-navigazione",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "6",
        titolo: "Immagini",
        slug: "lezione-6-immagini",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "7",
        titolo: "Liste",
        slug: "lezione-7-liste",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "8",
        titolo: "Tabelle",
        slug: "lezione-8-tabelle",
        durata: "1.5 ore",
        difficolta: "media",
      },
      {
        id: "9",
        titolo: "Form - Input Base",
        slug: "lezione-9-form-input-base",
        durata: "1.5 ore",
        difficolta: "media",
      },
      {
        id: "10",
        titolo: "Form - Input Avanzati",
        slug: "lezione-10-form-input-avanzati",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "11",
        titolo: "Form - Validazione",
        slug: "lezione-11-form-validazione",
        durata: "1 ora",
        difficolta: "media",
      },
      {
        id: "12",
        titolo: "Audio e Video",
        slug: "lezione-12-audio-video",
        durata: "1 ora",
        difficolta: "facile",
      },
      {
        id: "13",
        titolo: "Contenitori e Divisioni",
        slug: "lezione-13-contenitori-divisioni",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "14",
        titolo: "HTML Semantico",
        slug: "lezione-14-html-semantico",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "15",
        titolo: "Consolidamento e Pratica",
        slug: "lezione-15-consolidamento",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "16",
        titolo: "Mini-Progetto Parte 1",
        slug: "lezione-16-mini-progetto-parte-1",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "17",
        titolo: "Mini-Progetto Parte 2",
        slug: "lezione-17-mini-progetto-parte-2",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "18",
        titolo: "Mini-Progetto Parte 3",
        slug: "lezione-18-mini-progetto-parte-3",
        durata: "2 ore",
        difficolta: "media",
      },
    ],
  },
  {
    id: 2,
    titolo: "CSS - Stile e Design",
    slug: "modulo-2-css",
    descrizione: "Dai vita e colore alle tue pagine",
    ore: 22,
    icona: "🎨",
    colore: "bg-purple-500",
    lezioni: [
      {
        id: "1",
        titolo: "Il Primo Stile",
        slug: "lezione-1-primo-stile",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "2",
        titolo: "Selettore Elemento + Colori",
        slug: "lezione-2-selettori-elemento-colori",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "3",
        titolo: "Classi + Dimensioni Testo",
        slug: "lezione-3-classi-dimensioni-testo",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "4",
        titolo: "ID + Spaziatura Base",
        slug: "lezione-4-id-spaziatura",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "5",
        titolo: "Font e Decorazioni Testo",
        slug: "lezione-5-font-decorazioni",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "6",
        titolo: "Link Interattivi e :hover + Unità",
        slug: "lezione-6-hover-unita",
        durata: "1.5 ore",
        difficolta: "media",
      },
      {
        id: "7",
        titolo: "Box Model",
        slug: "lezione-7-box-model",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "8",
        titolo: "Bordi e Sfondi",
        slug: "lezione-8-bordi-sfondi",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "9",
        titolo: "Display e Layout Base",
        slug: "lezione-9-display-layout",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "10",
        titolo: "Position - Posizionamento Avanzato",
        slug: "lezione-10-position",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "11",
        titolo: "Flexbox - Layout Moderno",
        slug: "lezione-11-flexbox",
        durata: "2.5 ore",
        difficolta: "media",
      },
      {
        id: "12",
        titolo: "Grid - Layout Bidimensionale",
        slug: "lezione-12-grid",
        durata: "2.5 ore",
        difficolta: "media",
      },
      {
        id: "13",
        titolo: "Contenitori e Figli - Relazioni CSS",
        slug: "lezione-13-contenitori-figli",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "14",
        titolo: "Transitions e Transform 2D",
        slug: "lezione-14-transitions-transform",
        durata: "2 ore",
        difficolta: "media",
      },
    ],
  },
  {
    id: 3,
    titolo: "Progetto Intermedio",
    slug: "modulo-3-progetto-intermedio",
    descrizione: "Crea il tuo primo sito completo",
    ore: 5,
    icona: "🚀",
    colore: "bg-green-500",
    lezioni: [
      {
        id: "1",
        titolo: "Planning & Setup",
        slug: "lezione-1-planning-setup",
        durata: "1 ora",
        difficolta: "facile",
      },
      {
        id: "2",
        titolo: "Hero + Navbar",
        slug: "lezione-2-hero-navbar",
        durata: "1.5 ore",
        difficolta: "media",
      },
      {
        id: "3",
        titolo: "Features + How It Works",
        slug: "lezione-3-features-how-it-works",
        durata: "1.5 ore",
        difficolta: "media",
      },
      {
        id: "4",
        titolo: "Form + Footer + Polish",
        slug: "lezione-4-form-footer-polish",
        durata: "1 ora",
        difficolta: "media",
      },
    ],
  },
  {
    id: 4,
    titolo: "JavaScript - Interattività",
    slug: "modulo-4-javascript",
    descrizione: "Rendi le tue pagine dinamiche e interattive",
    ore: 28,
    icona: "⚡",
    colore: "bg-yellow-500",
    lezioni: [
      {
        id: "1",
        titolo: "Il Primo JavaScript",
        slug: "lezione-1-primo-javascript",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "2",
        titolo: "Pulsanti e Funzioni",
        slug: "lezione-2-pulsanti-funzioni",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "3",
        titolo: "Dialoghi e Variabili",
        slug: "lezione-3-dialoghi-utente",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "4",
        titolo: "Cambiare la Pagina HTML",
        slug: "lezione-4-cambiare-pagina",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "5",
        titolo: "Cambiare Stili e Colori",
        slug: "lezione-5-cambiare-stili",
        durata: "1.5 ore",
        difficolta: "facile",
      },
      {
        id: "6",
        titolo: "Decisioni e Quiz",
        slug: "lezione-6-decisioni-quiz",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "7",
        titolo: "Operatori e Calcolatrice",
        slug: "lezione-7-operatori-calcolatrice",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "8",
        titolo: "Operatori Logici e Validazione",
        slug: "lezione-8-operatori-logici",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "9",
        titolo: "Funzioni con Parametri e Return",
        slug: "lezione-9-funzioni-parametri-return",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "10",
        titolo: "Altri Eventi",
        slug: "lezione-10-altri-eventi",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "11",
        titolo: "Manipolare le Classi CSS",
        slug: "lezione-11-classi-css",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "12",
        titolo: "Array - Le Liste",
        slug: "lezione-12-array-liste",
        durata: "2 ore",
        difficolta: "media",
      },
      {
        id: "13",
        titolo: "Il Ciclo for",
        slug: "lezione-13-ciclo-for",
        durata: "2 ore",
        difficolta: "media",
      },
    ],
  },
  {
    id: 5,
    titolo: "Progetto Finale",
    slug: "modulo-5-progetto-finale",
    descrizione: "Realizza la tua web app completa",
    ore: 8,
    icona: "🏆",
    colore: "bg-red-500",
    lezioni: [],
  },
  {
    id: 6,
    titolo: "Strumenti Moderni",
    slug: "modulo-6-strumenti-moderni",
    descrizione: "Git, GitHub e pubblicazione online",
    ore: 2,
    icona: "🛠️",
    colore: "bg-gray-500",
    lezioni: [],
  },
];
