import { MODES } from '../enhancer';

const isKind = (id) => MODES.some((mode) => mode.id === id);

// What is on the page right now. It survives a reload and ends when the tab is closed.
const DRAFT = 'promptcraft_draft';

export function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT));
    const { input, mode, result } = draft;
    // A tab can still hold a draft from an older version of the page.
    return typeof input === 'string' && isKind(mode) && (!result || (isKind(result.mode) && typeof result.original === 'string' && typeof result.enhanced === 'string')) ? draft : null;
  } catch {
    return null;
  }
}

export function keepDraft(draft) {
  try {
    sessionStorage.setItem(DRAFT, JSON.stringify(draft));
  } catch {
    // Storage is blocked or full: the page still works, it only forgets on reload.
  }
}
