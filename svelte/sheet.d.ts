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
/** Close a dialog kept in the page, playing the `.closing` exit first. */
export function closeDialog(dialog: HTMLDialogElement): Promise<void>;
