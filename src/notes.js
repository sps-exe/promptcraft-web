// The questions a teacher would write in the margin of a short prompt. Each one knows the words
// that answer it (`sign`), why it matters, and a line with a gap for people without a key.
// A sign also matches its own line once the gap has been filled in, so it is not asked twice.
// shortcut: signs are plain keywords, so an unusual wording can miss its note.
export const NOTES = {
  who: {
    ask: 'for whom?', blank: 'It is for [who will read or use it].',
    why: 'Or the AI picks a reader itself, often an expert.',
    sign: /\b(?:write it|it is) for\b|\b(audience|readers?|viewers?|beginners?|experts?|customers|\S*year-olds?)\b|\b(?:for|to) (?:an? |the |my )?(?:\w+ )?(?:someone|people|students?|children|kids|family|adults|professor|teacher|boss|manager|team|friends?|clients?)\b/i
  },
  parts: {
    ask: 'which parts?', blank: 'Cover [the two or three points that matter].',
    why: 'Or it may skip the one point you care about.',
    sign: /\b(cover|includ\w+|mention|focus on|such as|points?)\b/i
  },
  example: {
    ask: 'with an example?', blank: 'Give one example about [something I know well].',
    why: 'One picture in the mind makes a new idea stick.',
    sign: /\b(examples?|compar\w+|analogy)\b/i
  },
  length: {
    ask: 'how long?', blank: 'Keep it under [how many] words.',
    why: 'AI answers grow long unless you set a limit.',
    sign: /\b(?:\d+|one|two|three|four|five|ten)[- ](?:words?|sentences?|lines|paragraphs?|minutes?|seconds?|pages?|slides?)\b|\b(?:keep it|stay) (?:to|under|within|short)\b|\b(?:short|brief|concise)\b/i
  },
  tone: {
    ask: 'in what tone?', blank: 'Use a [friendly, formal, funny] tone.',
    why: 'The same news can sound rude or kind.',
    sign: /\b(tone|friendly|polite|formal|informal|casual|professional|respectful|playful|plain words)\b/i
  },
  want: {
    ask: 'what do you want?', blank: 'The goal is [what should happen in the end].',
    why: 'Without a clear request, nothing happens next.',
    sign: /\bask(?: \w+)? for\b|\b(goal|so that|purpose|request)\b/i
  },
  form: {
    ask: 'in what form?', blank: 'Give it to me as [a list, a table, a short text].',
    why: 'Or you get whatever shape the AI likes.',
    sign: /\b(lists?|bullets?|table|headings?|steps?|numbered|json|structure|format|sections?|outline)\b|\bgive it to me as (?!\[)/i
  },
  facts: {
    ask: 'which facts?', blank: 'The facts are [names, dates, reason].',
    why: 'Only you know these. A gap is better than a made-up detail.',
    sign: /\[[^\]]+\]|\bthe facts are (?!\[)/i
  },
  look: {
    ask: 'what does it look like?', blank: 'It looks like this: [colour, clothes, age].',
    why: 'Or you get the most ordinary one.',
    sign: /\b(looks like this|wear(?:s|ing)|colou?rs?|ginger|red|green|white|black|golden|tall|small|old|young)\b/i
  },
  view: {
    ask: 'seen from where?', blank: 'Show it [close up, from far away, from above].',
    why: 'Or the subject just stands in the middle.',
    sign: /\b(close[- ]?up|far away|wide|above|below|beside|camera|angle|foreground|floating|shot)\b|\bshow it (?!\[)/i
  },
  place: {
    ask: 'what is around it?', blank: 'Around it there is [place, background].',
    why: 'Nobody asked for a background, so it stays empty.',
    sign: /\b(around it|behind it|background|setting|sky|earth|street|room|forest|city|sea|mountains?)\b/i
  },
  light: {
    ask: 'what light?', blank: 'The light is [soft, golden, stormy].',
    why: 'Light sets the mood. Without it, pictures look flat.',
    sign: /\b(light|lighting|lit|sunlight|sunset|sunrise|shadows?|golden hour|neon)\b/i
  },
  style: {
    ask: 'painting or photo?', blank: 'Make it look like [a photo, a painting, a cartoon].',
    why: 'Leave it open and the AI picks by chance.',
    sign: /\b(paint\w*|photo\w*|illustration|style|watercolou?r|render|sketch|cartoon|drawing|cinematic)\b|\bmake it look like (?!\[)/i
  },
  motion: {
    ask: 'what moves?', blank: 'What moves: [the subject, the camera].',
    why: 'Or you get a still picture that wobbles.',
    sign: /\b(moves?|moving|slowly|pans?|zooms?|tracking|walks?|runs?|turns?|flies|flying)\b/i
  },
  language: {
    ask: 'in which language?', blank: 'Use [programming language].',
    why: 'Or it guesses, and the code may not fit your project.',
    sign: /\b(python|javascript|typescript|java|react|html|css|sql|php|go|rust|kotlin|swift|excel|bash)\b|\bc(?:\+\+|#)|\buse \[prog|(?:^|\n)use (?!an? |the )\S/i
  },
  inout: {
    ask: 'what goes in and out?', blank: 'It gets [input] and gives back [output].',
    why: 'Or the code works, but not with your data.',
    sign: /\b(inputs?|outputs?|returns?|gives? back|accepts?|takes)\b/i
  },
  edge: {
    ask: 'what can go wrong?', blank: 'Handle [empty, wrong or very large input].',
    why: 'Code often works on the easy case and breaks on the odd one.',
    sign: /\b(handles?|edge cases?|empty|invalid|errors?|missing)\b/i
  },
  limits: {
    ask: 'what to avoid?', blank: 'Do not [what it should never do].',
    why: 'A role without limits soon forgets itself.',
    sign: /\b(avoid|do not|don't|never|without|must not)\b/i
  }
};

const FOR_KIND = {
  image: ['view', 'look', 'place', 'light', 'style'],
  video: ['motion', 'view', 'place', 'light', 'length'],
  code: ['language', 'inout', 'edge', 'example'],
  writing: ['who', 'tone', 'parts', 'length'],
  analytical: ['who', 'parts', 'example', 'length'],
  email: ['facts', 'want', 'tone', 'length'],
  persona: ['who', 'tone', 'limits'],
  chat: ['who', 'want', 'form', 'length']
};

/** What a prompt of this kind usually needs and this one does not mention. */
export const findMissing = (prompt, kind) => FOR_KIND[kind].filter((id) => !NOTES[id].sign.test(prompt));

/** Works without any AI: the prompt plus one line with a gap for each missing answer. */
export const addBlanks = (prompt, kind) => {
  const text = prompt.trim();
  // Only after a plain sentence: a dot would break code or a web address, and "।" already ends one.
  const plain = kind !== 'code' && !text.includes('\n') && !text.split(/\s+/).at(-1).includes('/');
  return [
    plain ? text.replace(/[\p{L}\p{M}\p{N}]$/u, '$&.') : text,
    ...findMissing(text, kind).map((id) => NOTES[id].blank)
  ].join('\n');
};

const GAPS = Object.values(NOTES).flatMap(({ blank }) => blank.match(/\[[^\]]+\]/g));

/** The first gap from the checklist that is still open. Other brackets, as in list[0], are the visitor's own. */
export const nextGap = (text) => GAPS.filter((gap) => text.includes(gap)).sort((a, b) => text.indexOf(a) - text.indexOf(b))[0];

const tokenize = (text) => text.trim().match(/\S+\s*/g) || [];
const bare = (word) => word.trim().toLowerCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '') || word.trim();
const endsLine = (word) => word.includes('\n')
  || (/[.!?।][)"'\]]*\s*$/.test(word) && !/^(?:\d+\.|e\.g\.|i\.e\.|dr\.|mr\.|mrs\.|vs\.)\s*$/i.test(word));

export const countWords = (text) => tokenize(text).length;
// Comparing takes words × words steps, so very long texts would freeze the page.
export const canCompare = (a, b) => countWords(a) * countWords(b) < 3_000_000;

/**
 * Compares two prompts word by word (longest common subsequence) and returns one line per
 * sentence: { parts: [{ type: 'same' | 'added' | 'removed', text }], notes: [ids] }.
 */
export function correct(original, enhanced, kind) {
  const before = tokenize(original);
  const after = tokenize(enhanced);
  const a = before.map(bare);
  const b = after.map(bare);
  const common = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }

  const lines = [{ parts: [], notes: [] }];
  const add = (type, text) => {
    const { parts } = lines.at(-1);
    if (parts.at(-1)?.type === type) parts.at(-1).text += text;
    else parts.push({ type, text });
  };
  let i = 0;
  let j = 0;
  let indent = ''; // spaces that open the next line, as in code
  while (i < a.length || j < b.length) {
    const same = i < a.length && j < b.length && a[i] === b[j];
    if (!same && i < a.length && (j >= b.length || common[i + 1][j] >= common[i][j + 1])) {
      add('removed', `${before[i++].trim()} `);
      continue;
    }
    // The line break itself is the new line on screen, and what follows it belongs to the next one.
    const next = /(?<=\n)[ \t]+$/.exec(after[j]);
    add(same ? 'same' : 'added', indent + (next ? after[j].slice(0, next.index) : after[j]));
    indent = next?.[0] ?? '';
    if (same) i++;
    if (endsLine(after[j++]) && j < b.length) lines.push({ parts: [], notes: [] });
  }

  const used = new Set();
  for (const line of lines) {
    const text = line.parts.filter(({ type }) => type !== 'removed').map((part) => part.text).join('').trim();
    const added = line.parts.filter(({ type }) => type === 'added').map((part) => part.text).join(' ');
    const blank = FOR_KIND[kind].find((id) => NOTES[id].blank === text);
    const found = blank ? [blank] : FOR_KIND[kind].filter((id) => !used.has(id) && NOTES[id].sign.test(added)).slice(0, 2);
    found.forEach((id) => used.add(id));
    line.notes = found;
  }
  return lines;
}
