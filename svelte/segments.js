// Full-width segmented control (style.md §8.4, `.segmented.full`): while
// every segment's word fits on one line the segments share one row; once
// one doesn't (a narrow phone, a long translation, large text) the control
// gets `.is-wrapped` and becomes a two-column grid, so no word is clipped
// and nothing scrolls sideways. From Rosetta.

/**
 * Svelte action: `<div class="segmented full" role="radiogroup" use:fitSegments>`.
 * @param {HTMLElement} node
 */
export function fitSegments(node) {
  let frame = 0;
  const measure = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // Measure in the one-row form, then decide.
      node.classList.remove('is-wrapped');
      // A button's scrollWidth doesn't report text running past it, so
      // measure each word against the room inside its segment.
      const range = document.createRange();
      const buttons = /** @type {HTMLElement[]} */ ([...node.children]);
      const clipped =
        node.scrollWidth > node.clientWidth + 1 ||
        buttons.some((button) => {
          const style = getComputedStyle(button);
          const room = button.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          range.selectNodeContents(button);
          return range.getBoundingClientRect().width > room + 0.5;
        });
      node.classList.toggle('is-wrapped', clipped);
    });
  };
  measure();
  const resized = new ResizeObserver(measure);
  resized.observe(node);
  // A segment's word can change (a language switch) without a resize.
  const changed = new MutationObserver(measure);
  changed.observe(node, { childList: true, subtree: true, characterData: true });
  return {
    destroy() {
      cancelAnimationFrame(frame);
      resized.disconnect();
      changed.disconnect();
      node.classList.remove('is-wrapped');
    }
  };
}
