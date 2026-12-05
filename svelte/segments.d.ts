/** Svelte action: wraps a `.segmented.full` into two columns (`.is-wrapped`) when a segment's word no longer fits. */
export function fitSegments(node: HTMLElement): { destroy(): void };
