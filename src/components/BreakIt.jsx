import { useEffect, useRef, useState } from 'react';
import { enhance } from '../enhancer';

const PROMPT = 'explain how vaccines work';
const GOOD = 'Explain how vaccines train the immune system. Write it for a school student.';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** An answer in the same format Groq uses, sent word by word. */
function answer(text, finish) {
  const send = (choice) => new TextEncoder().encode(`data: ${JSON.stringify({ choices: [choice] })}\n\n`);
  return new Response(new ReadableStream({
    async start(controller) {
      for (const word of text.match(/\S+\s*/g)) {
        controller.enqueue(send({ delta: { content: word } }));
        await wait(70);
      }
      if (finish) controller.enqueue(send({ finish_reason: 'stop' }));
      controller.close();
    },
  }));
}

const TROUBLES = [
  {
    id: 'busy', button: 'Make the AI too busy',
    replies: [() => new Response('{}', { status: 429 }), () => answer(GOOD, true)],
    said: ['"Too many requests, come back later." (error 429)', 'It has time and starts to write.'],
    without: 'You would get an error for something a second model can do.',
  },
  {
    id: 'half', button: 'Cut the line halfway',
    replies: [() => answer('Explain how vaccines train the', false)],
    said: ['It starts to write. Then the connection drops.'],
    without: 'You would copy half a prompt, and it looks finished enough that you might not notice.',
  },
  {
    id: 'chatty', button: 'Let the AI chat around it',
    replies: [() => answer(`Here is the improved prompt:\n\n"${GOOD}"`, true)],
    said: ['It answers, but adds a friendly sentence and quotation marks.'],
    without: 'That extra sentence would land in your chat as part of the prompt.',
  },
];

/** Runs the real enhance() against a pretend Groq that misbehaves on purpose. */
export default function BreakIt() {
  const [trouble, setTrouble] = useState(null);
  const [log, setLog] = useState([]);
  const [heard, setHeard] = useState('');
  const [end, setEnd] = useState(null);
  const run = useRef(0);
  useEffect(() => () => { run.current = -1; }, []);

  const start = async (next) => {
    const mine = ++run.current;
    const still = (change) => { if (run.current === mine) change(); };
    setTrouble(next); setLog([]); setHeard(''); setEnd(null);
    let call = 0;
    const send = async (_, { body }) => {
      const model = JSON.parse(body).model.replace('openai/', '');
      const turn = call++;
      still(() => setLog((lines) => [...lines, `Asks the model ${model}.`]));
      await wait(700);
      still(() => setLog((lines) => [...lines, next.said[turn]]));
      await wait(500);
      return next.replies[turn]();
    };
    try {
      const { text } = await enhance(PROMPT, { apiKey: 'pretend', send, onText: (text) => still(() => setHeard(text)) });
      still(() => setEnd({ ok: true, text }));
    } catch (error) {
      still(() => setEnd({ ok: false, text: error.message }));
    }
  };

  return (
    <section className="page" id="break">
      <div className="line"><div className="margin" /><h2 className="title">Try to break it</h2></div>
      <div className="line"><div className="margin" /><p>AI services get busy, drop the line and talk too much. Cause one of these problems. The same code that corrects your prompt runs here, only the AI on the other end is a pretend one.</p></div>
      <div className="line">
        <div className="margin"><p className="ask">pick one</p></div>
        <div className="choices">
          {TROUBLES.map((item) => <button key={item.id} className="chip" aria-pressed={trouble?.id === item.id} onClick={() => start(item)}>{item.button}</button>)}
        </div>
      </div>
      {trouble && (
        <div className="line" role="status">
          <div className="margin"><p className="ask">{end ? (end.ok ? 'saved' : 'stopped in time') : 'watch...'}</p></div>
          <div className="trouble">
            <div>
              <h3>What happens</h3>
              <ol>{log.map((line, index) => <li key={index}>{line}</li>)}{end && <li>{end.ok
                ? trouble.id === 'chatty' ? 'PromptCraft cuts the extra words off.' : 'The AI says "finished", so the text counts.'
                : 'The AI never said "finished", so PromptCraft throws the text away.'}</li>}</ol>
              {heard && <p className={end && !end.ok ? 'heard thrown' : 'heard'}>{heard}</p>}
            </div>
            {end && (
              <div>
                <h3>What you see</h3>
                <p className={end.ok ? 'hand green' : 'warning'}>{end.text}</p>
                <h3>Without this check</h3>
                <p>{trouble.without}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
