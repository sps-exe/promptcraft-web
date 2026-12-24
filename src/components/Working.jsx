import { MODES, buildMessages, readKind } from '../enhancer';
import { canCompare, correct, countWords } from '../notes';

const CODE = 'https://github.com/sps-exe/promptcraft-web/blob/main/src/';
const count = (lines, type) => lines.flatMap(({ parts }) => parts).filter((part) => part.type === type).reduce((sum, { text }) => sum + countWords(text), 0);

/** The real steps, run on the prompt that is on the page. */
export default function Working({ result, chosen, style }) {
  const { original, enhanced, mode } = result;
  const kind = MODES.find(({ id }) => id === mode).label;
  const { word } = readKind(original);
  const [system, user] = buildMessages(original, { mode, style }).map(({ content }) => content);
  const rules = system.split('\n');
  const lines = canCompare(original, enhanced) ? correct(original, enhanced, mode) : null;

  return (
    <section className="page" id="how">
      <div className="line"><div className="margin" /><h2 className="title">Show your working</h2></div>
      <div className="line"><div className="margin" /><p>These are the four steps for the prompt on the page above. The boxes show what the real code produces, not a drawing of it.</p></div>

      <div className="line step">
        <div className="margin"><p className="ask">1. what is it?</p><p className="why">A picture needs light and colour. An email needs a tone.</p></div>
        <div>
          <h3>Find out what kind of prompt it is</h3>
          <p>{chosen
            ? <>You picked <b>{kind}</b> yourself, so nothing is guessed.</>
            : word
              ? <>The first telling word is <mark>{word}</mark>, so this one is filed under <b>{kind}</b>.</>
              : <>No telling word was found, so it is filed under <b>{kind}</b>.</>} <a href={`${CODE}enhancer.js`}>See the code</a></p>
        </div>
      </div>

      <div className="line step">
        <div className="margin"><p className="ask">2. what may it do?</p><p className="why">Without rules, an AI answers your prompt instead of improving it.</p></div>
        <div>
          <h3>Give the AI strict rules and mark your text as homework</h3>
          <p>Your prompt goes in between two tags. That tells the AI to correct it, not to answer it.</p>
          <pre tabIndex="0" aria-label="The message sent to the AI">{user}</pre>
          <details><summary>Read all {rules.length - 3} rules it gets</summary><pre tabIndex="0" aria-label="The rules">{system}</pre></details>
        </div>
      </div>

      <div className="line step">
        <div className="margin"><p className="ask">3. is it finished?</p><p className="why">Half a prompt can look complete, so it has to be checked.</p></div>
        <div>
          <h3>Check what comes back</h3>
          <p>The text arrives word by word. It only counts when the AI says it is finished. You can break this step yourself <a href="#break">further down</a>.</p>
        </div>
      </div>

      <div className="line step">
        <div className="margin"><p className="ask">4. what changed?</p><p className="why">You learn to write the next one better yourself.</p></div>
        <div>
          <h3>Mark every change</h3>
          <p>{lines
            ? <>The old and new text are compared word by word. Here <b className="blue">{count(lines, 'same')} of your {countWords(original)} words</b> stayed and <b className="green">{count(lines, 'added')} were added</b>. A list of margin questions is then matched to the green words.</>
            : 'This text is too long to compare word by word without freezing the page, so it is shown unmarked.'} <a href={`${CODE}notes.js`}>See the code</a></p>
        </div>
      </div>
    </section>
  );
}
