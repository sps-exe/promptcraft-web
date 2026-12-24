import CatSketch from './CatSketch';

/** What the AI would send back. Each rubbed-out line of the prompt changes one part of it. */
export default function Reply({ example, rubbedOut, onAll }) {
  const all = rubbedOut.length === example.answer.length;
  return (
    <aside className="slip" aria-label="What the AI sends back">
      <h2>{all ? 'What the rough prompt gets' : 'What the AI sends back'}</h2>
      {example.mode === 'image'
        ? <CatSketch missing={rubbedOut} />
        : (
          <p className="reply">
            {example.answer.map(({ note, text, without }) => (rubbedOut.includes(note)
              ? without && <mark key={note}>{without} </mark>
              : text && <span key={note}>{text} </span>))}
          </p>
        )}
      <p className="try">{rubbedOut.length ? 'The margin says what went wrong. Write the lines back to repair it.' : 'Now rub out a green line and watch this answer get worse.'}</p>
      <button className="eraser" onClick={() => onAll(!all)}>{all ? 'Write it all back' : 'Rub out everything green'}</button>
      <p className="small">A sample written by hand, so it works without a key. A real AI words it differently each time.</p>
    </aside>
  );
}
