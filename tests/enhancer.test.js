import test from 'node:test';
import assert from 'node:assert/strict';
import { MODES, buildMessages, cleanAnswer, detectMode, enhance } from '../src/enhancer.js';

test('picks a sensible mode', () => {
  const cases = {
    'a cinematic photo of a cat in space': 'image',
    'make a video of waves at sunset': 'video',
    'Write a JavaScript debounce function': 'code',
    'create a landing page in React': 'code',
    'write a short story about a lighthouse': 'writing',
    'write a video script about saving money': 'video',
    'explain how vaccines work': 'analytical',
    'write an email to my professor about a missed exam': 'email',
    'You are a strict history teacher. Quiz me.': 'persona',
    'I run a small bakery in Pune. We want more weekend customers. Plan our Instagram.': 'chat',
    'draw a cat': 'image',
    'a girl standing in the rain, neon lights, 4k': 'image',
    'a drone shot flying over mountains, 10 seconds': 'video',
    'fix this error: cannot read property of undefined': 'code',
    'my for loop is not working': 'code',
    'create an excel formula to sum by month': 'code',
    'design a database schema for a library': 'code',
    'can you make an app like uber': 'code',
    'regex to validate email address': 'code',
    'write html email template': 'code',
    'review my code': 'code',
    'how to center a div in css': 'code',
    'summarize this article in 5 bullet points': 'analytical',
    'summarise the story of hamlet': 'analytical',
    'give me a summary of ww2': 'analytical',
    'draft a message to my boss asking for a raise': 'email',
    'write a leave application to my principal': 'email',
    'write a research paper on climate change': 'writing',
    'write a story about a video game developer': 'writing',
    'what should i react to in an argument': 'chat',
    'how to take better photos with my phone': 'chat',
    'write content for my website': 'writing',
    'make a reel about tea': 'video',
    'resume for internship': 'writing',
    'resume the download in python': 'code',
    'mujhe python seekhna hai': 'analytical',
    'i want to learn python': 'analytical',
    'make an app to learn spanish': 'code',
    'ek kahani likho barish par': 'writing',
    'ek app banao': 'code',
    'thumbnail for my youtube video': 'image',
    'मुझे एक कविता लिखो।': 'writing',
    'मुझे बिल्ली की तस्वीर बनाओ': 'image',
    'ब्लैक होल क्या है, समझाओ': 'analytical'
  };
  for (const [prompt, mode] of Object.entries(cases)) assert.equal(detectMode(prompt), mode, prompt);
});

test('every mode has what the app needs', () => {
  for (const mode of MODES) {
    assert.ok(mode.label && mode.description, mode.id);
    if (mode.id !== 'auto') assert.equal(typeof mode.temperature, 'number', mode.id);
  }
});

test('sends the prompt untouched and only adds the options that are on', () => {
  const [system, user] = buildMessages(' Fix this. Then test it. Then ship it. ', { mode: 'code', strict: true, creative: true });
  assert.equal(user.content, '<prompt>\nFix this. Then test it. Then ship it.\n</prompt>');
  assert.match(system.content, /Add nothing new/);
  assert.doesNotMatch(system.content, /vivid|prefers this style|Python/);
  assert.match(buildMessages('x', { mode: 'image', style: 'dark, moody' })[0].content, /dark, moody/);
});

test('unwraps an answer without damaging it', () => {
  assert.equal(cleanAnswer('**Enhanced prompt:**\n\nWrite a poem.'), 'Write a poem.');
  assert.equal(cleanAnswer('"Write a poem."'), 'Write a poem.');
  assert.equal(cleanAnswer('<prompt>\nWrite a poem.\n</prompt>'), 'Write a poem.');
  assert.equal(cleanAnswer('"Hope" and "fear" in one poem: "go"'), '"Hope" and "fear" in one poem: "go"');
});

const stream = (...choices) => {
  const text = `${choices.map((choice) => `data: ${JSON.stringify({ choices: [choice] })}\n\n`).join('')}data: [DONE]\n\n`;
  const bytes = new TextEncoder().encode(text);
  // Split in awkward places, the way a network does.
  return new Response(new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += 7) controller.enqueue(bytes.slice(i, i + 7));
      controller.close();
    }
  }));
};
const failed = (status, message = 'raw') => new Response(JSON.stringify({ error: { message } }), { status });
const word = (content) => ({ delta: { content } });
const end = { finish_reason: 'stop' };

const fakeGroq = (...replies) => {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ ...options, body: JSON.parse(options.body) });
    return replies.shift();
  };
  return calls;
};

test('streams the text and reports what was used', async () => {
  const calls = fakeGroq(stream(word('Écris '), word('un poème ✨'), { finish_reason: 'stop' }));
  const seen = [];
  const result = await enhance('poem', { apiKey: 'k', onText: (text) => seen.push(text) });
  assert.deepEqual(result, { text: 'Écris un poème ✨', mode: 'writing', model: 'openai/gpt-oss-120b' });
  assert.deepEqual(seen, ['Écris ', 'Écris un poème ✨']);
  assert.equal(calls[0].headers.Authorization, 'Bearer k');
});

test('uses the second model only when the first is busy', async () => {
  let calls = fakeGroq(failed(429), stream(word('ok'), end));
  assert.equal((await enhance('x', { apiKey: 'k' })).model, 'openai/gpt-oss-20b');
  assert.equal(calls.length, 2);

  calls = fakeGroq(failed(401));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /did not accept this API key/);
  assert.equal(calls.length, 1);
});

test('never passes off a broken answer as a finished one', async () => {
  fakeGroq(stream(word('half'), { finish_reason: 'length' }));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /cut off/);
  fakeGroq(stream(word('half of an answer')));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /stopped halfway/);
  fakeGroq(stream(word('half'), { finish_reason: 'content_filter' }));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /stopped halfway/);
  fakeGroq(new Response('data: {oops\n\n'));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /stopped halfway/);
  fakeGroq(failed(500), failed(500));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /having problems/);
  fakeGroq(stream(end));
  await assert.rejects(enhance('x', { apiKey: 'k' }), /empty answer/);
});
