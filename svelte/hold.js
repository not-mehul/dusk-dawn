// Press and hold an item (style.md §8.25): the selection-mode gesture.
// Holding still for HOLD_MS runs it once, with a tick; moving a finger's width
// or lifting early leaves the tap alone. The item shrinks a little while held
// (`.is-holding`), so you can feel it coming. The click after a hold is
// swallowed, so the hold never also opens the item. A right click, the menu
// key and Shift+F10 run it too, so it never depends on touch.
// (`longPress` in expressive.js is for easter eggs: long, silent, no feedback.)
import { tick } from './feel.js';

export const HOLD_MS = 500;
const SLOP = 10;

/**
 * Svelte action: `<article use:hold={() => select(item)}>`.
 * @param {HTMLElement} node
 * @param {(node: HTMLElement) => void} run
 */
export function hold(node, run) {
  let act = run;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  /** @type {{ x: number, y: number } | null} */
  let start = null;
  let held = false;

  const fire = () => {
    held = true;
    start = null;
    node.classList.remove('is-holding');
    tick();
    act(node);
  };
  const cancel = () => {
    clearTimeout(timer);
    start = null;
    node.classList.remove('is-holding');
  };
  /** @param {PointerEvent} e */
  const down = (e) => {
    // A hold whose lift landed elsewhere (on the menu it opened) is over.
    held = false;
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY };
    node.classList.add('is-holding');
    timer = setTimeout(fire, HOLD_MS);
  };
  /** @param {PointerEvent} e */
  const move = (e) => {
    if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > SLOP) cancel();
  };
  /** @param {MouseEvent} e */
  const click = (e) => {
    if (!held) return;
    held = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  /** @param {MouseEvent} e */
  const menu = (e) => {
    e.preventDefault();
    // A touch hold raises this too, once the timer has already run.
    if (held || start) return;
    fire();
    held = false;
  };
  /** @param {KeyboardEvent} e */
  const key = (e) => {
    if (e.target !== node || !(e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) return;
    e.preventDefault();
    fire();
    held = false;
  };

  // No text selection or callout while held (components.css, [data-hold]).
  node.dataset.hold = '';
  node.addEventListener('pointerdown', down);
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', cancel);
  node.addEventListener('pointercancel', cancel);
  node.addEventListener('pointerleave', cancel);
  node.addEventListener('click', click, true);
  node.addEventListener('contextmenu', menu);
  node.addEventListener('keydown', key);
  return {
    /** @param {(node: HTMLElement) => void} next */
    update(next) {
      act = next;
    },
    destroy() {
      cancel();
      delete node.dataset.hold;
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', cancel);
      node.removeEventListener('pointercancel', cancel);
      node.removeEventListener('pointerleave', cancel);
      node.removeEventListener('click', click, true);
      node.removeEventListener('contextmenu', menu);
      node.removeEventListener('keydown', key);
    },
  };
}
