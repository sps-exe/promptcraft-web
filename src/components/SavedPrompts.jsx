import { useState } from 'react';
import { MODES } from '../enhancer';

const labelOf = (id) => MODES.find((mode) => mode.id === id)?.label ?? id;

function age(time) {
  const minutes = Math.floor((Date.now() - new Date(time)) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return `${Math.floor(minutes / 1440)} days ago`;
}

function Card({ prompt, onDelete }) {
  const [copied, setCopied] = useState('');
  const copy = async (kind, text) => {
    const done = await navigator.clipboard.writeText(text).then(() => true, () => false);
    setCopied(done ? kind : 'failed');
    setTimeout(() => setCopied(''), 2000);
  };
  return (
    <details className="card">
      <summary><span className="hand">{prompt.original}</span><small>{labelOf(prompt.mode)}, {age(prompt.timestamp)}</small></summary>
      <p className="hand green">{prompt.enhanced}</p>
      <div className="choices">
        <button className="link" onClick={() => copy('plain', prompt.enhanced)}>{copied === 'plain' ? 'Copied' : 'Copy'}</button>
        <button className="link" onClick={() => copy('both', `## Original\n${prompt.original}\n\n## Corrected\n${prompt.enhanced}`)}>{copied === 'both' ? 'Copied' : 'Copy both as Markdown'}</button>
        {onDelete && <button className="link red" onClick={() => onDelete(prompt.id)}>Delete</button>}
        {copied === 'failed' && <span role="status">Could not copy. Select the text instead.</span>}
      </div>
    </details>
  );
}

export default function SavedPrompts({ prompts, recent, onDelete }) {
  return (
    <>
      <h3>Saved ({prompts.length} of 50)</h3>
      {prompts.length ? prompts.map((prompt) => <Card key={prompt.id} prompt={prompt} onDelete={onDelete} />) : <p>Nothing here yet. Press Save under a corrected prompt.</p>}
      {recent.length > 0 && <>
        <h3>From this visit</h3>
        {recent.map((prompt) => <Card key={prompt.id} prompt={prompt} />)}
      </>}
    </>
  );
}
