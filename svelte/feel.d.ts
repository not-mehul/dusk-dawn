export interface FeelDriver {
  /** The lightest tick: a choice changing. */
  select: () => void;
  /** A light tap: a hold landing, a step done. */
  tick: () => void;
  /** A milestone. */
  success: () => void;
}
/** Set the platform's haptics and the setting that allows them. Call once at start. */
export function setFeel(options: { driver?: Partial<FeelDriver>; enabled?: () => boolean }): void;
export function selectTick(): void;
export function tick(): void;
export function successTick(): void;
/** Ticks on every tab, switch and radio as it changes. Returns a function that stops it. */
export function startFeel(root?: Document | HTMLElement): () => void;
