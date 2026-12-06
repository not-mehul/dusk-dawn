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
 * Svelte action on a `.sheet` dialog: `<dialog class="sheet" use:sheetDrag={{ onclose }}>`,
 * or on the card of a sheet drawn inside a <dialog>, whose `--sheet-dim` it sets too.
 * The grip is `.sheet-grip` if the sheet has one, else its `.sheet-handle` and `.sheet-head`.
 * @param {HTMLElement} dialog
 * @param {{ onclose: () => void }} params
 */
export function sheetDrag(dialog, params) {
  let close = params.onclose;
  /** @type {number | null} */
  let from = null;
  let dy = 0;

  // The backdrop that follows: the dialog's, when the sheet is a card inside a <dialog>.
  const dimmed = dialog.closest('dialog') ?? dialog;
  const set = (/** @type {number} */ px) => {
    dy = px;
    dialog.dataset.dragged = String(px);
    dialog.style.transform = px ? `translateY(${px}px)` : '';
    for (const el of new Set([dialog, dimmed])) {
      if (px) el.style.setProperty('--sheet-dim', String(Math.max(0.35, 1 - px / 320)));
      else el.style.removeProperty('--sheet-dim');
    }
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
 * Close it in the component's teardown as well (stop the native `cancel`, so
 * Escape goes through onclose). Where the browser can keep a closed dialog
 * drawn while it leaves (CSS `overlay`), the dialog is closed as the exit
 * starts, so what is under it takes the next tap at once; it is drawn on top,
 * without taking touches, until the exit ends (`.leaving`, components.css).
 * @param {HTMLElement} node
 */
export function dialogOut(node) {
  // A function, so Svelte asks again each time the dialog leaves (it keeps
  // what a transition first returns), and a dialog that came back and leaves
  // again lets go again, from wherever a drag left it.
  return () => leave(node);
}

/** @param {HTMLElement} node */
function leave(node) {
  if (prefersReducedMotion()) return { duration: 0 };
  const sheet = node.matches('.sheet');
  if (sheet && docked()) {
    const dragged = Number(node.dataset.dragged) || 0;
    const dim = Math.max(0.35, 1 - dragged / 320);
    letGo(node, 280);
    return {
      duration: 280,
      easing: cubicIn,
      tick: comeBack(node),
      css: (/** @type {number} */ t, /** @type {number} */ u) =>
        `transform: translateY(calc(${(dragged * t).toFixed(1)}px + ${(u * 100).toFixed(2)}%)); --sheet-dim: ${(dim * t).toFixed(3)}`,
    };
  }
  letGo(node, 200);
  return {
    duration: 200,
    easing: cubicIn,
    tick: comeBack(node),
    css: (/** @type {number} */ t) => `opacity: ${t.toFixed(3)}; --sheet-dim: ${t.toFixed(3)}`,
  };
}

const canLinger = () => typeof CSS !== 'undefined' && CSS.supports('overlay', 'auto') && CSS.supports('transition-behavior', 'allow-discrete');

/**
 * Closes a leaving dialog at once and keeps it drawn for `ms` (see dialogOut).
 * @param {HTMLElement} node
 * @param {number} ms
 */
function letGo(node, ms) {
  if (!(node instanceof HTMLDialogElement) || !node.open || !canLinger()) return;
  node.style.setProperty('--dd-leave', `${ms}ms`);
  node.classList.add('leaving');
  // Gone for screen readers at once, as it is for touches.
  node.setAttribute('aria-hidden', 'true');
  node.close();
}

/**
 * For a dialog with an exit of its own (an app's transition, not dialogOut):
 * call it as the exit starts, from a transition that Svelte asks again each
 * time (return a function). The dialog is closed at once and stays drawn for
 * `ms` without taking touches, as dialogOut's do. Returns the transition's
 * `tick`, which opens it again if it is wanted back before the exit ends.
 * @param {HTMLElement} node
 * @param {number} ms
 * @returns {(t: number) => void}
 */
export function letGoOf(node, ms) {
  letGo(node, ms);
  return comeBack(node);
}

/**
 * The dialog wanted back before its exit ended (closed, then opened again at
 * once): Svelte stops the exit, lifts its `inert` and resets it to the start,
 * which is the one `tick(1)` that comes with `inert` off. It opens again.
 * @param {HTMLElement} node
 */
function comeBack(node) {
  return (/** @type {number} */ t) => {
    if (t !== 1 || node.inert || !node.classList.contains('leaving')) return;
    node.classList.remove('leaving');
    node.removeAttribute('aria-hidden');
    if (node instanceof HTMLDialogElement && !node.open) node.showModal();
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
