// localStorage persistence: "My Templates" and an autosaved draft. Everything is wrapped in
// try/catch so private-mode / quota errors can never break the app.

// The storage keys keep their original prefix so anything people already saved still loads.
const TPL_KEY = 'krupapost.templates.v1';
const DRAFT_KEY = 'krupapost.draft.v1';

export function loadTemplates() {
  try {
    const list = JSON.parse(localStorage.getItem(TPL_KEY) || '[]');
    return Array.isArray(list) ? list.filter((t) => t && t.id && t.design) : [];
  } catch {
    return [];
  }
}

export function saveTemplates(list) {
  try {
    localStorage.setItem(TPL_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
  } catch {
    return null;
  }
}

export function saveDraft(cfg) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(cfg));
  } catch {
    /* ignore */
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
