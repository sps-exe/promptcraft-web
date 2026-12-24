import { useEffect, useRef, useState } from 'react';
import BreakIt from './components/BreakIt';
import Correction from './components/Correction';
import Dialog from './components/Dialog';
import Extension from './components/Extension';
import KeyDialog from './components/KeyDialog';
import NextStep from './components/NextStep';
import Reply from './components/Reply';
import SavedPrompts from './components/SavedPrompts';
import StyleMemory from './components/StyleMemory';
import Working from './components/Working';
import { MODES, detectMode, enhance } from './enhancer';
import { EXAMPLES } from './examples';
import { addBlanks, nextGap } from './notes';
import { keepDraft, readDraft } from './services/draft';
import {
  getSavedPrompts, savePrompt, deletePrompt,
  getAllStyleMemories, setStyleMemoryForMode,
  isStyleMemoryEnabled, setStyleMemoryEnabled,
  getApiKey, setApiKey as saveApiKey,
} from './services/storageService';

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const fromExample = ({ original, enhanced, mode }) => ({ original, enhanced, mode, source: 'example' });
const exampleFor = (text) => EXAMPLES.find(({ original }) => original === text);
const firstPage = () => {
  const draft = readDraft();
  if (!draft) return { input: EXAMPLES[0].original, mode: 'auto', result: fromExample(EXAMPLES[0]) };
  if (draft.result?.source !== 'example') return draft;
  // The examples may have been rewritten since this tab was opened.
  const example = exampleFor(draft.result.original);
  return { ...draft, result: example ? fromExample(example) : null };
};

export default function App() {
  const [start] = useState(firstPage);
  const [input, setInput] = useState(start.input);
  const [mode, setMode] = useState(start.mode);
  const [result, setResult] = useState(start.result);   // { original, enhanced, mode, source: example | checklist | ai }
  const [rubbedOut, setRubbedOut] = useState([]);
  const [round, setRound] = useState(0);                // a new number writes the green lines again
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [open, setOpen] = useState('');                 // '' | 'key' | 'library'
  const [savedPrompts, setSavedPrompts] = useState(getSavedPrompts);
  const [recent, setRecent] = useState([]);
  const [styles, setStyles] = useState(getAllStyleMemories);
  const [styleEnabled, setStyleEnabled] = useState(isStyleMemoryEnabled);
  const [apiKey, setApiKey] = useState(getApiKey);
  const editor = useRef(null);
  const corrected = useRef(null);

  useEffect(() => {
    if (!isLoading) keepDraft({ input, mode, result });
  }, [input, mode, result, isLoading]);

  const example = result?.source === 'example' && exampleFor(result.original);
  const styleFor = (kind) => (styleEnabled ? styles[kind] || styles.auto || '' : '');

  const show = (next) => {
    setError('');
    setMessage('');
    setRubbedOut([]);
    setRound((number) => number + 1);
    setResult(next);
  };

  const showExample = (next) => {
    setMode('auto');
    setInput(next.original);
    show(fromExample(next));
    setOpen('');
  };

  const changeInput = (text) => {
    setInput(text);
    setMessage('');
    // A paid-for AI result stays until it is replaced. The others cost nothing to make again.
    if (result && result.source !== 'ai') setResult(null);
  };

  const startOwn = () => {
    if (!exampleFor(input)) { editor.current.focus(); return; }   // never wipe the visitor's own words
    changeInput('');
    setMode('auto');
    if (result?.source === 'ai') setResult(null);
    editor.current.focus();
  };

  const correctIt = async () => {
    const original = input.trim();
    if (!original) { editor.current.focus(); return; }
    if (isLoading) return;
    const usedMode = mode === 'auto' ? detectMode(original) : mode;
    if (!apiKey) {
      const known = exampleFor(original);
      show(known ? fromExample(known) : { original, enhanced: addBlanks(original, usedMode), mode: usedMode, source: 'checklist' });
      requestAnimationFrame(() => corrected.current?.scrollIntoView({ block: 'nearest' }));
      return;
    }
    const previous = result;
    const part = { original, mode: usedMode, source: 'ai' };
    show({ ...part, enhanced: '' });
    setIsLoading(true);
    try {
      const { text } = await enhance(original, {
        apiKey, mode: usedMode, style: styleFor(usedMode),
        onText: (enhanced) => setResult({ ...part, enhanced }),
      });
      const finished = { ...part, enhanced: text };
      setResult(finished);
      setRecent((list) => [{ ...finished, id: crypto.randomUUID(), timestamp: new Date().toISOString() }, ...list].slice(0, 10));
    } catch (problem) {
      setResult(previous);
      setError(problem.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fillGaps = () => {
    const text = result.enhanced;
    const gap = nextGap(text);
    changeInput(text);
    setMode(result.mode);   // the added lines must not change what kind of prompt it is
    requestAnimationFrame(() => {
      editor.current.focus();
      editor.current.setSelectionRange(text.indexOf(gap), text.indexOf(gap) + gap.length);
    });
  };

  const copy = async () => {
    const done = await navigator.clipboard.writeText(result.enhanced).then(() => true, () => false);
    const next = nextGap(result.enhanced) ? 'Fill in the [gaps] before you send it.' : 'Paste it into your chat.';
    setMessage(done ? `Copied. ${next}` : 'The browser would not copy it. Select the text instead.');
  };
  const save = () => {
    const saved = savePrompt(result);
    if (saved.success) { setSavedPrompts(getSavedPrompts()); setMessage('Saved. Find it under "Saved" at the top.'); }
    else setError(saved.error);
  };
  const toggleStyle = (on) => { setStyleMemoryEnabled(on); setStyleEnabled(on); };
  const changeStyle = (kind, style) => {
    setStyleMemoryForMode(kind, style);
    setStyles(getAllStyleMemories());
    if (style) toggleStyle(true);
  };
  const changeKey = (key) => {
    saveApiKey(key);
    setApiKey(key);
    setError('');
    setOpen('');
    setMessage(key ? 'Key saved. Press "Correct it" and the AI writes the missing parts in.' : 'Key removed.');
  };

  const stale = result?.source === 'ai' && !isLoading && result.original !== input.trim();

  return (
    <>
      <header className="top">
        <a className="label" href="#top" aria-label="PromptCraft, to the top"><span>Name:</span> PromptCraft</a>
        <nav aria-label="Main">
          <button className="link" onClick={() => setOpen('library')}>Saved{savedPrompts.length > 0 && ` (${savedPrompts.length})`}</button>
          <button className="link" onClick={() => setOpen('key')}>{apiKey ? 'Your key' : 'Add a key'}</button>
          <a className="wide" href="#how">How it works</a>
          <a className="wide" href="#extension">Extension</a>
        </nav>
      </header>

      <main id="top">
        <section className="page">
          <div className="line"><div className="margin" /><h1 className="title">Your prompt left things out. The AI will guess them.</h1></div>
          <div className="line"><div className="margin" /><p className="intro">PromptCraft corrects a prompt before you send it to ChatGPT or any other AI. <b className="blue">Blue</b> is what you wrote. <b className="green">Green</b> is what was missing, and the margin says why it matters.</p></div>

          <div className="book">
            <div className="work">
              <div className="line">
                <div className="margin"><p className="ask blue">the rough prompt</p></div>
                <div>
                  <div className="choices" role="group" aria-label="Pick an example or try your own">
                    {EXAMPLES.map((item) => <button key={item.label} className="chip" aria-pressed={input === item.original} disabled={isLoading} onClick={() => showExample(item)}>{item.label}</button>)}
                    <button className="chip own" aria-pressed={!exampleFor(input)} disabled={isLoading} onClick={startOwn}>Try your own</button>
                  </div>
                  <textarea
                    ref={editor} id="prompt-input" className="hand blue" dir="auto" rows="2"
                    aria-label="Your prompt" placeholder="Write a rough prompt here, for example: plan a trip to Goa"
                    value={input} readOnly={isLoading} onChange={(event) => changeInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); correctIt(); }
                    }}
                  />
                  <div className="controls">
                    <button className="pen" id="correct-button" aria-disabled={isLoading || !input.trim()} title={`${isMac ? 'Cmd' : 'Ctrl'} + Enter`} onClick={correctIt}>{isLoading ? 'Correcting...' : 'Correct it'}</button>
                    <label>Kind <select value={mode} disabled={isLoading} onChange={(event) => { setMode(event.target.value); if (result?.source !== 'ai') setResult(null); }}>
                      {MODES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                    </select></label>
                  </div>
                </div>
              </div>

              {error && <div className="line" role="alert"><div className="margin"><p className="ask red">a problem</p></div><p className="warning">{error}</p></div>}
              {stale && <div className="line"><div className="margin" /><p>This belongs to your earlier text. Press "Correct it" to do it again.</p></div>}

              <div ref={corrected} key={round} className="corrected" aria-busy={isLoading}>
                {result
                  ? <Correction result={result} example={example} isLoading={isLoading} rubbedOut={rubbedOut} onRub={(id) => setRubbedOut((list) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]))} />
                  : <div className="line"><div className="margin" /><p className="empty">Press "Correct it" to see what is missing.</p></div>}
              </div>
              {result && !isLoading && (
                <div className="line">
                  <div className="margin" />
                  <div className="controls">
                    <button className="outline" onClick={copy}>Copy</button>
                    <button className="outline" onClick={save}>Save</button>
                  </div>
                </div>
              )}
              <div className="line"><div className="margin" /><p role="status" className="message">{message}</p></div>
            </div>
            {result && !isLoading && (example
              ? <Reply example={example} rubbedOut={rubbedOut} onAll={(all) => setRubbedOut(all ? example.answer.map(({ note }) => note) : [])} />
              : <NextStep result={result} onFill={fillGaps} onKey={() => setOpen('key')} />)}
          </div>
        </section>

        <Working result={result?.enhanced ? result : fromExample(EXAMPLES[0])} chosen={result && !example && mode !== 'auto'} style={result ? styleFor(result.mode) : ''} />
        <BreakIt />
        <Extension />
      </main>

      <footer className="page">
        <div className="line"><div className="margin" /><p>Built by <a href="https://github.com/sps-exe">Shaurya Pratap Singh</a>. Read the <a href="https://github.com/sps-exe/promptcraft-web">source code</a>.</p></div>
      </footer>

      <Dialog open={open === 'key'} onClose={() => setOpen('')} title="Let an AI write it in">
        <KeyDialog apiKey={apiKey} onSave={changeKey} onExample={showExample} />
      </Dialog>
      <Dialog open={open === 'library'} onClose={() => setOpen('')} title="Saved prompts">
        <SavedPrompts prompts={savedPrompts} recent={recent} onDelete={(id) => setSavedPrompts(deletePrompt(id))} />
        <StyleMemory activeMode={mode} styles={styles} onChange={changeStyle} enabled={styleEnabled} onToggle={toggleStyle} />
      </Dialog>
    </>
  );
}
