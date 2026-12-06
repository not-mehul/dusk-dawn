/** Svelte action: the tab panel slides in from the side of its tab. */
export function axisStage(node: HTMLElement, index: number): { update(next: number): void };
/** Scroll a new item into view and light its frame for a moment. */
export function showNew(el: Element | null | undefined, options?: { block?: ScrollLogicalPosition }): void;
/** Play an icon's own motion. */
export function playIcon(svg: Element | null | undefined): void;
/** Pressed controls play their icon's motion. Returns a stop function. */
export function startIconMotion(root?: Document | HTMLElement): () => void;
