interface ReorderParams {
  onmove: (from: number, to: number) => void | Promise<void>;
  /** The grip's selector (default `.dd-grip`). */
  grip?: string;
}
/** Svelte action on a list: drag by the grip, or ↑ ↓ on it, to move an item. */
export function reorder(list: HTMLElement, params: ReorderParams): { update(next: ReorderParams): void; destroy(): void };
/** Whether a form differs from how it started (text trimmed). */
export function draftChanged(initial: unknown, current: unknown): boolean;
