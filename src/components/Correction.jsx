import { useMemo } from 'react';
import { NOTES, canCompare, correct } from '../notes';

/** The improved prompt with the visitor's words in blue, additions in green and notes in the margin. */
export default function Correction({ result, isLoading, example, rubbedOut, onRub }) {
  const { original, enhanced, mode, source } = result;
  const lines = useMemo(
    () => (isLoading || !canCompare(original, enhanced) ? null : correct(original, enhanced, mode)),
    [original, enhanced, mode, isLoading],
  );
  if (!lines) {
    return (
      <div className="line">
        <div className="margin"><p className="ask">{isLoading ? 'writing...' : 'too long to compare'}</p></div>
        <p dir="auto" className="hand added whole">{enhanced || '...'}</p>
      </div>
    );
  }
  return lines.map(({ parts, notes }, index) => {
    const canRub = source === 'example' && notes.length > 0;
    const gone = canRub && rubbedOut.includes(notes[0]);
    return (
      <div key={index} className={gone ? 'line gone' : 'line'} style={{ '--i': index }}>
        <div className="margin" aria-live="polite">
          {notes.map((id) => (
            <div key={id} className="note"><p className="ask">{NOTES[id].ask}</p><p className="why">{gone ? example.answer.find(({ note }) => note === id).lost : NOTES[id].why}</p></div>
          ))}
        </div>
        <div className="written">
          <p dir="auto" className="hand">
            {parts.map(({ type, text: raw }, i) => {
              // Each line is its own paragraph, so its closing line break would show as a blank line.
              const text = i === parts.length - 1 ? raw.replace(/\n$/, '') : raw;
              if (type === 'added') return <ins key={i}>{text}</ins>;
              if (type === 'removed') return <del key={i}>{text}</del>;
              return <span key={i}>{text}</span>;
            })}
          </p>
          {canRub && (
            <button className="eraser" onClick={() => onRub(notes[0])} aria-label={`${gone ? 'Write back' : 'Rub out'}: ${NOTES[notes[0]].ask}`}>
              {gone ? 'Write back' : 'Rub out'}
            </button>
          )}
        </div>
      </div>
    );
  });
}
