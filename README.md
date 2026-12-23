# PromptCraft

Paste a rough prompt, get a clear one. It works for ChatGPT, Claude, Midjourney or any other AI tool.

**[Try it live](https://sps-exe.github.io/promptcraft-web/)** (the examples work without a key)

![A short prompt on the left, and the improved version with its changes marked on the right](docs/app.webp)

## Why I built it

Most weak AI answers start with a weak question. People type five words and leave out who it is for, how long it should be and what matters. PromptCraft fills in that shape without changing what you asked for, and shows you exactly what it added so you learn to do it yourself.

Want it inside the chat itself? Use the [browser extension](https://github.com/sps-exe/promptcraft-extension).

## What it does

- **Detects the kind of prompt**: image, video, code, writing, explanation, email, role-play or general. You can also choose.
- **Shows what changed**, word by word.
- **Remembers your style** for each kind, such as "dark and cinematic" for images.
- **Keeps a library** of up to 50 saved prompts and, until you close the page, your last 10 results.

## How it works

It is a React app with no server. Your prompt goes straight from your browser to [Groq](https://groq.com), using your own free key.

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

Open Settings in the app and paste a free [Groq API key](https://console.groq.com/keys). It is stored in your browser only.

`npm test` runs the tests. They cover the mode detection, the request, streaming and error handling.

## Project layout

```
src/enhancer.js      modes, instructions and the Groq request (shared with the extension)
src/App.jsx          the page and its state
src/components/      editor, result, comparison, library, settings
src/examples.js      the examples shown without a key
src/services/        saved prompts, styles and key in local storage
tests/               tests for the enhancer
```

## Known limits

- Mode detection looks for keywords, so an unusual prompt may need the mode picked by hand.
- Your library lives in one browser. Clearing its data removes it.

Built by [Shaurya Pratap Singh](https://github.com/sps-exe).
