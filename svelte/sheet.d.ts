/** Svelte action on a `.sheet` dialog: drag it down past 80px from its grip to close. */
export function sheetDrag(
  dialog: HTMLElement,
  params: { onclose: () => void }
): { update(next: { onclose: () => void }): void; destroy(): void };
/** Svelte out-transition for a dialog: a sheet slides down, a centred dialog fades. */
export function dialogOut(node: HTMLElement): () => {
  duration: number;
  easing?: (t: number) => number;
  tick?: (t: number, u: number) => void;
  css?: (t: number, u: number) => string;
};
/** For a dialog with its own exit: close it as the exit starts, kept drawn for `ms`; returns the transition's `tick`. */
export function letGoOf(node: HTMLElement, ms: number): (t: number) => void;
/** Close a dialog kept in the page, playing the `.closing` exit first. */
export function closeDialog(dialog: HTMLDialogElement): Promise<void>;
