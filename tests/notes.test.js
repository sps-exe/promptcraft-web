import test from 'node:test';
import assert from 'node:assert/strict';
import { MODES, detectMode } from '../src/enhancer.js';
import { NOTES, addBlanks, canCompare, correct, findMissing, nextGap } from '../src/notes.js';
import { EXAMPLES } from '../src/examples.js';

const kinds = MODES.map(({ id }) => id).filter((id) => id !== 'auto');
const textOf = (lines, types) => lines.flatMap(({ parts }) => parts).filter(({ type }) => types.includes(type)).map(({ text }) => text).join('');

test('the marked text still is the improved text, and no original word is lost', () => {
  for (const [before, after] of [
    ['explain how vaccines work', 'Explain how vaccines train the immune system. Keep it short.'],
    ['a  b\nc', 'b c d'],
    ['', 'new text'],
    ['old text', ''],
    ['मुझे कविता चाहिए', 'मुझे एक कविता चाहिए।\n\n- short\n- warm']
  ]) {
    const lines = correct(before, after, 'chat');
    assert.equal(textOf(lines, ['same', 'added']).trim(), after.trim());
    const words = `${textOf(lines, ['same', 'removed'])}`.trim().split(/\s+/).filter(Boolean).length;
    assert.equal(words, before.trim().split(/\s+/).filter(Boolean).length);
  }
});

test('a full stop or a capital letter does not count as a change', () => {
  const [line] = correct('write a poem', 'Write a poem.', 'writing');
  assert.deepEqual(line.parts.map(({ type }) => type), ['same']);
  assert.deepEqual(line.notes, []);
});

test('each sentence gets its own line, numbers and abbreviations do not split', () => {
  assert.equal(correct('x', 'One. Two!\nThree', 'chat').length, 3);
  assert.equal(correct('x', 'एक। दो।', 'chat').length, 2);
  assert.equal(correct('x', '1. Use fruit, e.g. apples.', 'chat').length, 1);
});

test('notes only comment on what was added', () => {
  const lines = correct('a poem for kids', 'A poem for kids. Keep it under 50 words.', 'writing');
  assert.deepEqual(lines.map(({ notes }) => notes), [[], ['length']]);
});

test('without AI, every missing answer becomes one gap with its own note', () => {
  for (const kind of kinds) {
    const text = addBlanks('zzz', kind);
    assert.deepEqual(correct('zzz', text, kind).slice(1).map(({ notes }) => notes), findMissing('zzz', kind).map((id) => [id]), kind);
    assert.deepEqual(findMissing(text, kind), [], `${kind}: a filled prompt has nothing missing`);
    assert.equal(addBlanks(text, kind), text, 'adding the gaps twice changes nothing');
  }
  for (const text of ['is it safe?', 'मुझे कविता लिखो।', 'fix f(x)']) assert.equal(addBlanks(text, 'chat').split('\n')[0], text);
});

test('the next gap is one from the checklist, never the visitor\'s own brackets', () => {
  const text = addBlanks('sort list[0]', 'code');
  assert.equal(nextGap(text), '[programming language]');
  assert.equal(nextGap(text.replace('[programming language]', 'Python')), '[input]');
  assert.equal(nextGap('sort list[0]'), undefined);
});

test('every example line has one note and one effect on the answer', () => {
  for (const example of EXAMPLES) {
    assert.equal(detectMode(example.original), example.mode, example.label);
    const notes = correct(example.original, example.enhanced, example.mode).map((line) => line.notes);
    const used = notes.filter((ids) => ids.length).map((ids) => { assert.equal(ids.length, 1); return ids[0]; });
    assert.deepEqual([...used].sort(), example.answer.map(({ note }) => note).sort(), example.label);
    assert.deepEqual(findMissing(example.enhanced, example.mode), [], example.label);
    for (const id of used) assert.ok(NOTES[id]);
  }
});

test('very long prompts skip the comparison', () => {
  assert.equal(canCompare('word '.repeat(3000), 'word '.repeat(3000)), false);
  assert.equal(canCompare('short', 'also short'), true);
});

test('filled gaps are not asked again, and code keeps its shape', () => {
  for (const [kind, line] of [['email', 'The facts are fever, 5 May.'], ['chat', 'Give it to me as a single paragraph.'], ['image', 'Show it from the front.'], ['image', 'Make it look like a comic.'], ['code', 'Use Scala.']]) {
    const asked = (text) => findMissing(text, kind).length;
    assert.equal(asked(`do this\n${line}`), asked('do this') - 1, line);
  }
  const code = 'fix this python code:\ndef f(x):\n    return x/0';
  assert.ok(addBlanks(code, 'code').startsWith(`${code}\n`));
  assert.equal(addBlanks('open https://example.com/page', 'chat').split('\n')[0], 'open https://example.com/page');
  const lines = correct(code, code, 'code').map((line) => line.parts.map((part) => part.text).join(''));
  assert.ok(lines[2].startsWith('    return'));
  assert.ok(lines.every((line) => !line.endsWith('\n\n')));
});
