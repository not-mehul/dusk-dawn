// Whole-screen motion through the View Transitions API (style.md §11.2):
// going deeper and back, and the theme changing. Where the WebView lacks the
// API, or the person has asked for less motion, the change just happens.
import { flushSync } from 'svelte';
import { prefersReducedMotion } from './expressive.js';

/** @typedef {Document & { startViewTransition?: (update: () => Promise<void> | void) => { ready: Promise<void>, finished: Promise<void> } }} VTDocument */

const able = () =>
  typeof document !== 'undefined' &&
  typeof /** @type {VTDocument} */ (document).startViewTransition === 'function' &&
  !prefersReducedMotion();

let running = Promise.resolve();

/**
 * Change screens with a slide: 'forward' (deeper: the new screen comes from
 * the right), 'back' (from the left), or 'none' (no slide, e.g. between tabs).
 * The screen that moves is the element with `.dd-screen` (one at a time).
 * `update` changes the app's state; Svelte's effects are flushed inside it.
 * @param {'forward' | 'back' | 'none'} direction
 * @param {() => void} update
 * @returns {Promise<void>} settles when the motion is over
 */
export function navigate(direction, update) {
  if (direction === 'none' || !able()) {
    update();
    return Promise.resolve();
  }
  const root = document.documentElement;
  root.dataset.vt = direction;
  const moving = /** @type {Required<VTDocument>} */ (document).startViewTransition(() => flushSync(update));
  // A transition cut short (a resize, another move) still leaves the new screen.
  moving.ready.catch(() => undefined);
  running = moving.finished
    .catch(() => undefined)
    .finally(() => {
      if (root.dataset.vt === direction) delete root.dataset.vt;
    });
  return running;
}

/**
 * The theme changing as a circle spreading from the tap. ThemeToggle uses it.
 * @param {Element | null} from where the circle starts (its centre)
 * @param {() => Promise<void> | void} change applies the new theme
 * @returns {Promise<void>}
 */
export async function reveal(from, change) {
  if (!from || !able()) {
    await change();
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // Far enough to reach the corner furthest from the tap.
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  const style = getComputedStyle(root);
  // Only the page as a whole changes: screens named for navigation sit still.
  root.dataset.vt = 'theme';
  const t = /** @type {Required<VTDocument>} */ (document).startViewTransition(async () => {
    await change();
    flushSync();
  });
  await t.ready.catch(() => undefined);
  root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    {
      duration: parseFloat(style.getPropertyValue('--spring-spatial-slow-dur')) || 600,
      easing: style.getPropertyValue('--spring-spatial-calm').trim() || 'ease-out',
      pseudoElement: '::view-transition-new(root)',
    }
  );
  await t.finished.catch(() => undefined);
  if (root.dataset.vt === 'theme') delete root.dataset.vt;
}
