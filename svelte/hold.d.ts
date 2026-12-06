export const HOLD_MS: number;
/** Svelte action: press and hold (500 ms) to run, with feedback, right click and Shift+F10. */
export function hold(
  node: HTMLElement,
  run: (node: HTMLElement) => void
): { update(next: (node: HTMLElement) => void): void; destroy(): void };
