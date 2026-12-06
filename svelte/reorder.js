// Reordering a list (style.md §8.26): drag an item by its grip, or focus the
// grip and press ↑ or ↓. The list's items are its children; each has a grip
// (`.dd-grip`, a button with an accessible name like "Move Dune"). While a
// drag goes on, the item follows the finger and the others make room; the
// app is told the move once, on the drop, and redraws the list itself.
// Keep the up and down buttons beside it where the app has them.

/**
 * Svelte action on the list: `<ol use:reorder={{ onmove }}>`.
 * `onmove(from, to)` may return a promise; focus returns to the moved grip after it.
 * @param {HTMLElement} list
 * @param {{ onmove: (from: number, to: number) => void | Promise<void>, grip?: string }} params
 */
export function reorder(list, params) {
  let p = params;
  const grip = () => p.grip ?? '.dd-grip';
  const items = () => /** @type {HTMLElement[]} */ ([...list.children]);

  /** Focus the grip of the item now at `index`, once the app has redrawn. @param {number} index */
  const refocus = (index) =>
    requestAnimationFrame(() => /** @type {HTMLElement | null | undefined} */ (items()[index]?.querySelector(grip()))?.focus());

  /** @param {number} from @param {number} to */
  const commit = async (from, to) => {
    if (from === to || to < 0 || to >= items().length) return false;
    await p.onmove(from, to);
    return true;
  };

  /** @param {KeyboardEvent} e */
  const key = async (e) => {
    const handle = /** @type {Element} */ (e.target).closest(grip());
    if (!handle || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const all = items();
    const from = all.findIndex((el) => el.contains(handle));
    if (from < 0) return;
    e.preventDefault();
    const to = from + (e.key === 'ArrowUp' ? -1 : 1);
    if (await commit(from, to)) refocus(to);
  };

  /** @param {PointerEvent} e */
  const down = (e) => {
    const handle = /** @type {HTMLElement | null} */ (/** @type {Element} */ (e.target).closest(grip()));
    if (!handle || e.button !== 0) return;
    const all = items();
    const from = all.findIndex((el) => el.contains(handle));
    if (from < 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    const item = all[from];
    const rects = all.map((el) => el.getBoundingClientRect());
    const step = all.length > 1 ? Math.abs(rects[Math.min(1, all.length - 1)].top - rects[0].top) || rects[from].height : rects[from].height;
    const startY = e.clientY;
    let to = from;
    item.classList.add('is-dragging');
    for (const el of all) if (el !== item) el.classList.add('is-making-room');

    /** @param {PointerEvent} m */
    const move = (m) => {
      const dy = m.clientY - startY;
      item.style.transform = `translateY(${dy}px)`;
      const centre = rects[from].top + rects[from].height / 2 + dy;
      to = rects.filter((r, i) => i !== from && centre > r.top + r.height / 2).length;
      all.forEach((el, i) => {
        if (el === item) return;
        const shift = from < to && i > from && i <= to ? -step : to < from && i >= to && i < from ? step : 0;
        el.style.transform = shift ? `translateY(${shift}px)` : '';
      });
    };
    const up = async () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      const moved = await commit(from, to);
      // Drop the shifts without animating them: the list has redrawn in its new order.
      for (const el of all) {
        el.classList.remove('is-dragging', 'is-making-room');
        el.style.transform = '';
      }
      if (moved) refocus(to);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  list.addEventListener('keydown', key);
  list.addEventListener('pointerdown', down);
  return {
    /** @param {{ onmove: (from: number, to: number) => void | Promise<void>, grip?: string }} next */
    update(next) {
      p = next;
    },
    destroy() {
      list.removeEventListener('keydown', key);
      list.removeEventListener('pointerdown', down);
    },
  };
}

/**
 * Whether a form has anything worth keeping: `current` differs from `initial`,
 * ignoring whitespace at the ends of text. For "Discarded. Undo" (§8.12).
 * @param {unknown} initial
 * @param {unknown} current
 * @returns {boolean}
 */
export function draftChanged(initial, current) {
  const norm = (/** @type {unknown} */ v) =>
    JSON.stringify(v, (_k, x) => (typeof x === 'string' ? x.trim() : x === undefined ? null : x));
  return norm(initial) !== norm(current);
}
