// Touch you can feel (style.md §11.4): a selection tick as a tab, a switch or
// one of a set of choices changes, a tick on a hold, and a stronger pattern on
// a milestone. The package doesn't know the platform: an app on Capacitor
// hands it a driver (Haptics.selectionChanged, impact, notification) and the
// setting that turns it off; without one, the web's vibrate stands in.

/**
 * @typedef {object} FeelDriver
 * @property {() => void} select the lightest tick: a choice changing
 * @property {() => void} tick a light tap: a hold landing, a step done
 * @property {() => void} success a milestone
 */

const vibrate = (/** @type {number | number[]} */ p) => {
  try {
    /** @type {Navigator & { vibrate?: (p: number | number[]) => boolean }} */ (navigator).vibrate?.(p);
  } catch {
    /* not allowed here: no matter */
  }
};

/** @type {FeelDriver} */
let driver = { select: () => vibrate(5), tick: () => vibrate(8), success: () => vibrate([12, 40, 12]) };
/** @type {() => boolean} */
let enabled = () => true;

/**
 * Set the platform's haptics and the setting that allows them. Call once at start.
 * @param {{ driver?: Partial<FeelDriver>, enabled?: () => boolean }} options
 */
export function setFeel(options) {
  if (options.driver) driver = { ...driver, ...options.driver };
  if (options.enabled) enabled = options.enabled;
}

const run = (/** @type {keyof FeelDriver} */ kind) => {
  if (typeof navigator === 'undefined' || !enabled()) return;
  try {
    driver[kind]();
  } catch {
    /* a driver that fails stays quiet */
  }
};

/** The lightest tick: a tab, a switch or a choice changing. */
export const selectTick = () => run('select');
/** A light tap: a hold landing, a task done, a step reached. */
export const tick = () => run('tick');
/** A milestone. celebrate() plays it too. */
export const successTick = () => run('success');

const CHOICES = '[role="tab"], [role="switch"], [role="radio"]';

/**
 * One listener for the app: every tab, switch and radio ticks as it changes.
 * A choice already made doesn't tick again. Returns a function that stops it.
 * @param {Document | HTMLElement} [root]
 * @returns {() => void}
 */
export function startFeel(root = document) {
  /** @param {Event} e */
  const onclick = (e) => {
    const el = /** @type {Element | null} */ (e.target)?.closest?.(CHOICES);
    if (!el || el.matches(':disabled, [aria-disabled="true"]')) return;
    if (el.getAttribute('role') !== 'switch' && (el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-checked') === 'true')) return;
    selectTick();
  };
  root.addEventListener('click', onclick, true);
  return () => root.removeEventListener('click', onclick, true);
}
