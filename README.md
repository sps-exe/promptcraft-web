# PromptCraft

A rough prompt, corrected like homework. It shows what your prompt leaves out, writes it in with a green pen and explains why in the margin.

**[Try it live](https://sps-exe.github.io/promptcraft-web/)** (no key or sign-up needed to start)

![An exercise page: the rough prompt in blue, the added lines in green, notes in the margin and the AI's answer beside it](docs/app.webp)

## Why I built it

Most weak AI answers start with a weak question. People type five words and leave out who it is for, how long it should be and what matters. The AI then guesses. PromptCraft shows you what was missing, so you also learn to write the next prompt yourself.

Want it inside the chat itself? Use the [browser extension](https://github.com/sps-exe/promptcraft-extension).

![The extension replaces a rough prompt in a chat box](public/extension.webp)

## What it does

- **Three examples you can take apart.** Rub out a green line and watch the AI's answer get worse. The answers are samples written by hand.
- **Works on your own prompt without a key.** A checklist finds what is missing and adds lines with gaps to fill in.
- **With a free key, an AI writes the missing parts in** and every change is marked, word by word.
- **Finds the kind of prompt** (picture, video, code, writing, explanation, email, role-play or general). You can also choose.
- **Keeps** up to 50 saved prompts, your style for each kind, and your unfinished text after a reload.

## How it works

It is a React app with no server. The page shows its own working under "Show your working", and "Try to break it" runs the real request code against a pretend AI that fails on purpose.

With a key, your prompt goes straight from your browser to [Groq](https://groq.com), using your own free key.

- **It improves, it does not answer.** The prompt is sent as marked material to rewrite, so "explain gravity" comes back as a better question, not as a physics lesson.
- **It does not invent.** Missing facts become placeholders such as `[paste your essay here]`.
- **It says when something went wrong.** If the main model is busy, a smaller one takes over. A result that was cut off is never shown as finished.

## Run it

You need Node 22.12 or newer.

```bash
git clone https://github.com/sps-exe/promptcraft-web.git
cd promptcraft-web
npm install
npm run dev
```

Press "Add a key" in the app and paste a free [Groq API key](https://console.groq.com/keys). It is stored in your browser only.

`npm test` runs the tests. They cover the mode detection, the request, streaming and error handling, and the comparison and margin notes. `npm run build` puts everything into one `index.html`, so a browser can never mix an old page with new files.

## Project layout

```
src/enhancer.js      kinds of prompt, rules and the Groq request (shared with the extension)
src/notes.js         margin notes, the checklist and the word-by-word comparison
src/examples.js      the examples and how each line changes the answer
src/App.jsx          the page and its state
src/components/      the correction, the answer, the working, the break-it tests
src/services/        what the browser remembers
src/fonts/           Patrick Hand and Atkinson Hyperlegible (SIL Open Font License)
tests/               tests for the enhancer and the notes
```

## Known limits

- The kind of prompt is found by keywords, in English and the most common Hindi and Hinglish ones. The checklist and its gaps are in English only, so an unusual wording can miss its note.
- Your library lives in one browser. Clearing its data removes it.

Built by [Shaurya Pratap Singh](https://github.com/sps-exe).
