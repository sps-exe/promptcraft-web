import { useState } from 'react';
import { EXAMPLES } from '../examples';

export default function KeyDialog({ apiKey, onSave, onExample }) {
  const [key, setKey] = useState(apiKey);
  const [visible, setVisible] = useState(false);

  return (
    <>
      <p>With a key, an AI writes the missing parts into your prompt for you. Without one you still get the margin notes and gaps to fill in yourself.</p>
      <h3>What is this key?</h3>
      <p>A password for Groq, a company that runs AI models and has a free plan. PromptCraft has no server of its own, so your prompt goes from this browser straight to Groq.</p>
      <ol>
        <li>Open <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">console.groq.com/keys</a> and sign in.</li>
        <li>Press "Create API Key" and copy it.</li>
        <li>Paste it here. It stays in this browser and is sent only to Groq.</li>
      </ol>
      <form onSubmit={(event) => { event.preventDefault(); onSave(key.trim()); }}>
        <label htmlFor="api-key-input">Your Groq key</label>
        <div className="key-row">
          <input id="api-key-input" type={visible ? 'text' : 'password'} value={key} onChange={(event) => setKey(event.target.value)} placeholder="gsk_..." autoComplete="off" spellCheck="false" />
          <button type="button" className="link" onClick={() => setVisible(!visible)}>{visible ? 'Hide' : 'Show'}</button>
        </div>
        <button className="pen">{key.trim() || !apiKey ? 'Save the key' : 'Remove the key'}</button>
      </form>
      <h3>Only looking?</h3>
      <p>These work without a key:</p>
      <div className="choices">
        {EXAMPLES.map((example) => <button key={example.label} className="chip" onClick={() => onExample(example)}>{example.label}</button>)}
      </div>
    </>
  );
}
