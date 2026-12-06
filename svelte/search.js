// One way to search (style.md §8.14): every word you type must appear, in
// any order, in any of the fields, ignoring case and accents ("creme brulee"
// finds "Crème brûlée"). "/" jumps to the search field and Escape clears it.

/** Lower case, accents and other marks removed. @param {unknown} s */
export function foldText(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
}

/** The folded words of a query. @param {string} query */
export function queryWords(query) {
  return foldText(query).split(/\s+/).filter(Boolean);
}

/**
 * Whether every word of `query` appears in at least one of `fields`
 * (strings, or lists of strings; empty ones are skipped). An empty query matches.
 * @param {string} query
 * @param {...(string | null | undefined | readonly (string | null | undefined)[])} fields
 */
export function matchesQuery(query, ...fields) {
  const words = queryWords(query);
  if (!words.length) return true;
  const hay = fields
    .flat()
    .filter((f) => f != null && f !== '')
    .map(foldText)
    .join('\n');
  return words.every((w) => hay.includes(w));
}

/**
 * Svelte action on a search input: "/" anywhere (not while typing, not with a
 * dialog open) focuses it; Escape in it clears it, as if typed.
 * @param {HTMLInputElement} input
 * @param {{ onclear?: () => void }} [params]
 */
export function searchKeys(input, params = {}) {
  let p = params;
  /** @param {KeyboardEvent} e */
  const slash = (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
    const target = /** @type {Element | null} */ (e.target);
    if (target?.closest?.('input, textarea, select, [contenteditable]')) return;
    if (document.querySelector('dialog[open]') || !input.isConnected || input.offsetParent === null) return;
    e.preventDefault();
    input.focus();
    input.select();
  };
  /** @param {KeyboardEvent} e */
  const escape = (e) => {
    if (e.key !== 'Escape' || !input.value) return;
    e.preventDefault();
    e.stopPropagation();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    p.onclear?.();
  };
  document.addEventListener('keydown', slash);
  input.addEventListener('keydown', escape);
  return {
    /** @param {{ onclear?: () => void }} next */
    update(next) {
      p = next ?? {};
    },
    destroy() {
      document.removeEventListener('keydown', slash);
      input.removeEventListener('keydown', escape);
    },
  };
}
