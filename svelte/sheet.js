// Sheets and dialogs coming and going (style.md §8.10, §8.11, §11.2).
//
// sheetDrag: a sheet follows the finger down from its handle or header; let
// go past 80px and it closes, short of that it settles back. The backdrop
// lightens as it is pulled, so you can feel that letting go will close it.
//
// dialogOut: the Svelte out-transition for a <dialog>. A sheet slides back
// down (from wherever a drag left it), a centred dialog fades, and the
// backdrop clears with it. Under reduced motion it closes at once.
import { cubicIn } from 'svelte/easing';
import { prefersReducedMotion } from './expressive.js';

const THRESHOLD = 80;
const docked = () => matchMedia('(max-width: 899px)').matches;

/**
 * Svelte action on a `.sheet` dialog: `<dialog class="sheet" use:sheetDrag={{ onclose }}>`.
 * The grip is `.sheet-grip` if the sheet has one, else its `.sheet-handle` and `.sheet-head`.
 * @param {HTMLElement} dialog
 * @param {{ onclose: () => void }} params
 */
export function sheetDrag(dialog, params) {
  let close = params.onclose;
  /** @type {number | null} */
  let from = null;
  let dy = 0;

  const set = (/** @type {number} */ px) => {
    dy = px;
    dialog.dataset.dragged = String(px);
    dialog.style.transform = px ? `translateY(${px}px)` : '';
    if (px) dialog.style.setProperty('--sheet-dim', String(Math.max(0.35, 1 - px / 320)));
    else dialog.style.removeProperty('--sheet-dim');
  };
  /** @param {PointerEvent} e */
  const down = (e) => {
    const target = /** @type {Element} */ (e.target);
    if (e.button !== 0 || !docked() || target.closest('button, a, input, select, textarea, [contenteditable]')) return;
    from = e.clientY;
    dialog.classList.add('dragging');
    /** @type {Element} */ (e.currentTarget).setPointerCapture(e.pointerId);
  };
  /** @param {PointerEvent} e */
  const move = (e) => {
    if (from !== null) set(Math.max(0, e.clientY - from));
  };
  const up = () => {
    if (from === null) return;
    from = null;
    dialog.classList.remove('dragging');
    if (dy > THRESHOLD) close();
    // Short of the threshold, the sheet settles back instead of jumping.
    else set(0);
  };

  const grips = () => {
    const grip = dialog.querySelector('.sheet-grip');
    return grip ? [grip] : [...dialog.querySelectorAll(':scope > .sheet-handle, :scope > .sheet-head')];
  };
  const bound = /** @type {HTMLElement[]} */ (grips());
  for (const el of bound) {
    el.classList.add('is-grip');
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
  return {
    /** @param {{ onclose: () => void }} next */
    update(next) {
      close = next.onclose;
    },
    destroy() {
      for (const el of bound) {
        el.removeEventListener('pointerdown', down);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
      }
    },
  };
}

/**
 * Svelte out-transition for a dialog: `<dialog class="sheet" out:dialogOut>`.
 * Keep the dialog open until it ends: close it in the component's teardown,
 * not before (and stop the native `cancel`, so Escape goes through onclose).
 * @param {HTMLElement} node
 */
export function dialogOut(node) {
  if (prefersReducedMotion()) return { duration: 0 };
  const sheet = node.matches('.sheet');
  if (sheet && docked()) {
    const dragged = Number(node.dataset.dragged) || 0;
    const dim = Math.max(0.35, 1 - dragged / 320);
    return {
      duration: 280,
      easing: cubicIn,
      css: (/** @type {number} */ t, /** @type {number} */ u) =>
        `transform: translateY(calc(${(dragged * t).toFixed(1)}px + ${(u * 100).toFixed(2)}%)); --sheet-dim: ${(dim * t).toFixed(3)}`,
    };
  }
  return {
    duration: 200,
    easing: cubicIn,
    css: (/** @type {number} */ t) => `opacity: ${t.toFixed(3)}${sheet ? `; --sheet-dim: ${t.toFixed(3)}` : ''}`,
  };
}

/**
 * Close a dialog that isn't removed by Svelte (one kept in the page): it plays
 * the same exit through `.closing`, then closes.
 * @param {HTMLDialogElement} dialog
 * @returns {Promise<void>}
 */
export function closeDialog(dialog) {
  if (!dialog.open) return Promise.resolve();
  if (prefersReducedMotion()) {
    dialog.close();
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      dialog.classList.remove('closing');
      if (dialog.open) dialog.close();
      resolve();
    };
    const timer = setTimeout(done, 400);
    dialog.addEventListener('animationend', (e) => e.target === dialog && done(), { once: true });
    dialog.classList.add('closing');
  });
}
