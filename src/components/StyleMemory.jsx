import { useState } from 'react';
import { MODES } from '../enhancer';

export default function StyleMemory({ activeMode, styles, onChange, enabled, onToggle }) {
  const [kind, setKind] = useState(activeMode);
  const [draft, setDraft] = useState(styles[activeMode] || '');
  const saved = styles[kind] || '';

  return (
    <form className="style-memory" onSubmit={(event) => { event.preventDefault(); onChange(kind, draft.trim()); setDraft(draft.trim()); }}>
      <h3>Your style</h3>
      <p>Something you always want, for example "dark and cinematic" for pictures. The AI adds it to every prompt of that kind.</p>
      <label htmlFor="style-kind">For which kind?</label>
      <select id="style-kind" value={kind} onChange={(event) => { setKind(event.target.value); setDraft(styles[event.target.value] || ''); }}>
        {MODES.map(({ id, label }) => <option key={id} value={id}>{id === 'auto' ? 'Every kind' : label}{styles[id] ? ' (set)' : ''}</option>)}
      </select>
      <label htmlFor="style-text">Style</label>
      <textarea id="style-text" rows="2" value={draft} onChange={(event) => setDraft(event.target.value)} />
      <div className="choices">
        <button className="outline" disabled={draft.trim() === saved}>{draft.trim() || !saved ? 'Save the style' : 'Remove the style'}</button>
        {Object.keys(styles).length > 0 && <label className="check"><input type="checkbox" checked={enabled} onChange={(event) => onToggle(event.target.checked)} /> Use my styles</label>}
      </div>
    </form>
  );
}
