'use client';
/* L'editor dell'Officina: Monaco, lo stesso motore di VS Code che gli allievi usano in
 * laboratorio, con i suggerimenti di JavaScript e un tema scuro. Monaco arriva da CDN
 * (jsdelivr) al primo uso: niente worker da impacchettare. */
import { Editor, type OnMount } from '@monaco-editor/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type * as MonacoNs from 'monaco-editor';

type Monaco = typeof MonacoNs;
type EditorIstanza = MonacoNs.editor.IStandaloneCodeEditor;

const TEMA = 'officina-scuro';

function definisciTema(monaco: Monaco) {
  monaco.editor.defineTheme(TEMA, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'keyword', foreground: 'c678dd' },
      { token: 'identifier', foreground: 'e5c07b' },
      { token: 'string', foreground: '98c379' },
      { token: 'number', foreground: 'd19a66' },
      { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
      { token: 'delimiter', foreground: 'abb2bf' },
      { token: 'tag', foreground: 'e06c75' },
      { token: 'attribute.name', foreground: 'd19a66' },
      { token: 'attribute.value', foreground: '98c379' },
    ],
    colors: {
      'editor.background': '#111419',
      'editor.foreground': '#e2e8f0',
      'editorLineNumber.foreground': '#4b5563',
      'editorLineNumber.activeForeground': '#e2e8f0',
      'editor.lineHighlightBackground': '#1a1e2a',
      'editorCursor.foreground': '#facc15',
      'editor.selectionBackground': '#334155',
      'editorIndentGuide.background1': '#1f2937',
    },
  });
}

/** L'ultimo testo copiato dentro la pagina del compito: l'unico che si può incollare nell'editor. Sta fuori dal componente perché i pannelli (JS, HTML, CSS) sono editor diversi. */
let copiato = '';
/** Per il confronto: a capo uniformi, senza spazi e righe vuote ai bordi (Monaco aggiunge un a capo quando copia la riga intera). */
const pulito = (t: string) => t.replace(/\r\n?/g, '\n').trim();

interface Props {
  linguaggio: 'javascript' | 'html' | 'css';
  valore: string;
  onChange?: (valore: string) => void;
  soloLettura?: boolean;
  /** Ctrl+Invio: consegna. */
  onConsegna?: () => void;
  altezza?: string;
  attivo?: boolean;
}

export default function EditorCodice({ linguaggio, valore, onChange, soloLettura = false, onConsegna, altezza = '380px', attivo = true }: Props) {
  const editorRef = useRef<EditorIstanza | null>(null);
  // I callback stanno in ref: Monaco registra i comandi una volta sola al mount.
  const consegna = useRef(onConsegna);
  consegna.current = onConsegna;

  const alMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    definisciTema(monaco);
    monaco.editor.setTheme(TEMA);
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => consegna.current?.());
    // L'elenco dei comandi di Monaco (F1) ha un suo «Incolla» che salterebbe il controllo qui sotto.
    editor.addCommand(monaco.KeyCode.F1, () => {});
    // Niente controlli di tipo: gli allievi scrivono JavaScript semplice, i sottolineati rossi di TypeScript confonderebbero.
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({ noSemanticValidation: true, noSyntaxValidation: false });
    if (!soloLettura) editor.focus();
  };

  useEffect(() => {
    editorRef.current?.updateOptions({ readOnly: soloLettura || !attivo });
  }, [soloLettura, attivo]);

  /* Si incolla solo quello che è stato copiato da questa pagina: un id dall'HTML, un testo dalla
   * consegna, un pezzo del proprio codice. Il testo che arriva da fuori (un'altra scheda, una
   * chat) non entra, e nemmeno quello trascinato dentro. Ogni copia fatta nella pagina si
   * ricorda (`copiato`); l'incolla passa solo se gli appunti contengono proprio quel testo.
   * Non è una cassaforte (chi sa usare gli strumenti del browser la aggira): toglie la scorciatoia. */
  const scatolaRef = useRef<HTMLDivElement | null>(null);
  const [avviso, setAvviso] = useState(false);
  const spegni = useRef<ReturnType<typeof setTimeout> | null>(null);
  const avvisa = useCallback(() => {
    setAvviso(true);
    if (spegni.current) clearTimeout(spegni.current);
    spegni.current = setTimeout(() => setAvviso(false), 3000);
  }, []);
  useEffect(() => {
    const scatola = scatolaRef.current;
    if (!scatola) return;
    const ferma = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.type !== 'dragover') avvisa();
    };
    // Una copia in qualunque punto della pagina: nell'editor il testo è la selezione di Monaco
    // (senza selezione Monaco copia la riga intera), fuori è la selezione del browser.
    const ricorda = (e: Event) => {
      const editor = editorRef.current;
      const modello = editor?.getModel();
      if (editor && modello && e.target instanceof Node && scatola.contains(e.target)) {
        const pezzi = (editor.getSelections() ?? []).map((s) => (s.isEmpty() ? modello.getLineContent(s.startLineNumber) : modello.getValueInRange(s)));
        copiato = pulito(pezzi.join('\n'));
      } else {
        copiato = pulito(document.getSelection()?.toString() ?? '');
      }
    };
    const incolla = (e: Event) => {
      const testo = pulito((e as ClipboardEvent).clipboardData?.getData('text/plain') ?? '');
      if (testo === '' || testo !== copiato) ferma(e);
    };
    for (const tipo of ['copy', 'cut']) document.addEventListener(tipo, ricorda, true);
    scatola.addEventListener('paste', incolla, true);
    for (const tipo of ['drop', 'dragover']) scatola.addEventListener(tipo, ferma, true);
    return () => {
      for (const tipo of ['copy', 'cut']) document.removeEventListener(tipo, ricorda, true);
      scatola.removeEventListener('paste', incolla, true);
      for (const tipo of ['drop', 'dragover']) scatola.removeEventListener(tipo, ferma, true);
      if (spegni.current) clearTimeout(spegni.current);
    };
  }, [avvisa]);

  return (
    <div ref={scatolaRef} className="relative overflow-hidden rounded-xl border border-(--color-bordo)" style={{ height: altezza }}>
      {avviso && (
        <p role="status" className="absolute right-3 bottom-3 z-10 rounded-lg border border-(--color-giallo)/50 bg-black/90 px-3 py-1.5 text-sm text-(--color-giallo)">
          Qui puoi incollare solo quello che copi da questa pagina: il resto si scrive a mano.
        </p>
      )}
      <Editor
        height="100%"
        language={linguaggio}
        value={valore}
        theme="vs-dark"
        onMount={alMount}
        onChange={(v) => onChange?.(v ?? '')}
        loading={<div className="flex h-full items-center justify-center text-sm text-(--color-testo-tenue)">Carico l&apos;editor…</div>}
        options={{
          readOnly: soloLettura || !attivo,
          fontSize: 16,
          fontFamily: 'Consolas, "Courier New", monospace',
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          lineNumbers: 'on',
          tabSize: 2,
          wordWrap: 'on',
          padding: { top: 10, bottom: 10 },
          scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
          fixedOverflowWidgets: true,
          quickSuggestions: { other: true, comments: false, strings: false },
          suggestOnTriggerCharacters: true,
          acceptSuggestionOnEnter: 'on',
          tabCompletion: 'on',
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          autoIndent: 'advanced',
          formatOnType: true,
          renderWhitespace: 'none',
          domReadOnly: soloLettura,
          // Il menu del tasto destro ha un «Incolla» che salterebbe il controllo; il testo non si trascina.
          contextmenu: false,
          dragAndDrop: false,
          dropIntoEditor: { enabled: false },
        }}
      />
    </div>
  );
}
