// Everything PromptCraft remembers lives in this browser. Storage can be blocked, full or
// edited by hand, so reading falls back to a default and writing reports whether it worked.
const PROMPTS = 'promptcraft_saved_prompts';
const STYLES = 'promptcraft_style_memory_map';
const STYLES_ON = 'promptcraft_style_memory_enabled';
const API_KEY = 'promptcraft_api_key';
const MAX_SAVED_PROMPTS = 50;

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readJson(key) {
  try {
    return JSON.parse(read(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

// ── Saved prompts ──

export function getSavedPrompts() {
  const prompts = readJson(PROMPTS);
  if (!Array.isArray(prompts)) return [];
  return prompts.filter((p) => p?.id && typeof p.original === 'string' && typeof p.enhanced === 'string');
}

export function savePrompt({ original, enhanced, mode }) {
  const prompts = getSavedPrompts();
  if (prompts.some((p) => p.original === original && p.enhanced === enhanced)) return { success: true };
  if (prompts.length >= MAX_SAVED_PROMPTS) {
    return { success: false, error: `You already have ${MAX_SAVED_PROMPTS} saved prompts. Delete one first.` };
  }

  const prompt = { id: crypto.randomUUID(), original, enhanced, mode, timestamp: new Date().toISOString() };
  return write(PROMPTS, JSON.stringify([prompt, ...prompts]))
    ? { success: true }
    : { success: false, error: 'This browser would not save it. Its storage is full or blocked.' };
}

export function deletePrompt(id) {
  write(PROMPTS, JSON.stringify(getSavedPrompts().filter((p) => p.id !== id)));
  return getSavedPrompts();
}

// ── Style memory: { mode: style } ──

export function getAllStyleMemories() {
  const styles = readJson(STYLES);
  if (!styles || typeof styles !== 'object') return {};
  return Object.fromEntries(Object.entries(styles).filter(([, style]) => typeof style === 'string'));
}

export function setStyleMemoryForMode(mode, style) {
  const styles = getAllStyleMemories();
  if (style) styles[mode] = style;
  else delete styles[mode];
  write(STYLES, JSON.stringify(styles));
}

export const isStyleMemoryEnabled = () => read(STYLES_ON) === 'true';
export const setStyleMemoryEnabled = (enabled) => write(STYLES_ON, String(enabled));

// ── API key ──

export const getApiKey = () => read(API_KEY) || '';
export const setApiKey = (key) => write(API_KEY, key);
