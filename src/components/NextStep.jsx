import { nextGap } from '../notes';

const CHATS = [['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/new'], ['Gemini', 'https://gemini.google.com/app']];

/** Beside the visitor's own prompt: what to do with it now. */
export default function NextStep({ result, onFill, onKey }) {
  const gaps = result.source === 'checklist' && nextGap(result.enhanced);
  return (
    <aside className="slip" aria-label="What to do now">
      <h2>{gaps ? 'Fill in the gaps' : 'What to do now'}</h2>
      {gaps ? (
        <>
          <p>The green lines are questions your prompt does not answer yet. A simple checklist in this page added them, no AI was used.</p>
          <button className="pen" onClick={onFill}>Fill them in above</button>
          <p>Or let an AI write them in. That needs a free key from Groq and takes about a minute.</p>
          <button className="outline" onClick={onKey}>Add a free key</button>
        </>
      ) : (
        <>
          <p>{result.source === 'checklist'
            ? 'The checklist finds nothing missing.'
            : 'Read the green parts. The AI may have guessed something wrong, and only you can tell.'}</p>
          <p>Then copy it and paste it into your chat:</p>
          <p className="chats">{CHATS.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}</p>
          {result.source === 'checklist' && <button className="outline" onClick={onKey}>Let an AI improve it further</button>}
        </>
      )}
    </aside>
  );
}
