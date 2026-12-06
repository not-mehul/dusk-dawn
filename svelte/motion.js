// Small motions with a job (style.md §11.2): tab panels sliding in from the
// side of their tab, a new item lit where it landed, and icons answering a tap.
import { prefersReducedMotion } from './expressive.js';

/**
 * Svelte action on a tab panel's container, given the selected tab's index:
 * `<div class="axis-stage" use:axisStage={tabs.indexOf(tab)}>`. Each change
 * slides the panel in from the side its tab is on, and fades it up. If the
 * container holds a `[role=tabpanel]`, only that moves (so a FAB inside stays
 * put); `.axis-small` moves it less, for tabs inside a sheet.
 * @param {HTMLElement} node
 * @param {number} index
 */
export function axisStage(node, index) {
  let last = index;
  node.classList.add('axis-stage');
  node.style.setProperty('--from', '0');
  return {
    /** @param {number} next */
    update(next) {
      if (next === last) return;
      node.style.setProperty('--from', String(Math.sign(next - last)));
      last = next;
      const moving = /** @type {HTMLElement} */ (node.querySelector(':scope > [role="tabpanel"]') ?? node);
      moving.style.animation = 'none';
      void moving.offsetWidth;
      moving.style.animation = '';
    },
  };
}

/**
 * A new item, just added to a list: scroll it into view and light its frame
 * for a moment, so the eye finds where it went.
 * @param {Element | null | undefined} el
 * @param {{ block?: ScrollLogicalPosition }} [options]
 */
export function showNew(el, { block = 'center' } = {}) {
  if (!el) return;
  el.scrollIntoView({ block, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  el.classList.remove('dd-arrived');
  void (/** @type {HTMLElement} */ (el).offsetWidth);
  el.classList.add('dd-arrived');
  setTimeout(() => el.classList.remove('dd-arrived'), 1400);
}

/** Longest icon motion in components.css, plus a little. */
const PLAY_MS = 900;
/** @type {WeakMap<Element, ReturnType<typeof setTimeout>>} */
const timers = new WeakMap();
const HOSTS = 'button, a[href], [role="tab"], [role="radio"], [role="switch"], [role="menuitem"]';

/**
 * Play an icon's own motion (components.css, `svg[data-icon][data-play]`).
 * @param {Element | null | undefined} svg
 */
export function playIcon(svg) {
  if (!svg || prefersReducedMotion()) return;
  // Every drawn part measured as 1, so a stroke can be drawn whatever its length.
  for (const part of svg.children) if (!part.hasAttribute('pathLength')) part.setAttribute('pathLength', '1');
  svg.removeAttribute('data-play');
  void (/** @type {SVGElement} */ (svg).getBoundingClientRect());
  svg.setAttribute('data-play', '');
  clearTimeout(timers.get(svg));
  timers.set(
    svg,
    setTimeout(() => svg.removeAttribute('data-play'), PLAY_MS)
  );
}

/** The icon a control shows: its own, not one inside something it holds. @param {Element} host */
function iconOf(host) {
  for (const svg of host.querySelectorAll('svg[data-icon]')) if (svg.closest(HOSTS) === host) return svg;
  return null;
}

/**
 * One listener for the app: a pressed button, tab or link plays its icon's
 * motion. Icons need `data-icon` set to their Lucide name. Returns a stop function.
 * @param {Document | HTMLElement} [root]
 * @returns {() => void}
 */
export function startIconMotion(root = document) {
  /** @param {Event} e */
  const onclick = (e) => {
    const host = /** @type {Element | null} */ (e.target)?.closest?.(HOSTS);
    if (!host || host.matches(':disabled, [aria-disabled="true"]')) return;
    // A frame later, after the press has changed the control (an icon swapped).
    requestAnimationFrame(() => {
      if (host.isConnected) playIcon(iconOf(host));
    });
  };
  root.addEventListener('click', onclick, true);
  return () => root.removeEventListener('click', onclick, true);
}
