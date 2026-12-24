import { useState } from 'react';

export default function Extension() {
  const [playing, setPlaying] = useState(false);
  return (
    <section className="page" id="extension">
      <div className="line"><div className="margin" /><h2 className="title">Use it inside the chat</h2></div>
      <div className="line">
        <div className="margin"><p className="ask">no copying?</p><p className="why">The browser extension puts the green pen above the chat box.</p></div>
        <div className="film">
          <div>
            <img src={playing ? './extension.webp' : './extension-still.webp'} width="720" height="420" loading="lazy" alt="In a chat box, a rough prompt is replaced by the corrected one after a click on Enhance" />
            <p className="small">Recorded with the real extension code on a practice chat page.</p>
          </div>
          <div>
            <button className="pen" onClick={() => setPlaying(!playing)}>{playing ? 'Stop the film' : 'Play the film'}</button>
            <p>It works in ChatGPT, Claude, Gemini and five other chats, and Ctrl+Z brings your own words back.</p>
            <p><a href="https://github.com/sps-exe/promptcraft-extension#install">How to install it</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}
