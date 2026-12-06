/** Change screens with a slide (`.dd-screen` moves). Falls back to an instant change. */
export function navigate(direction: 'forward' | 'back' | 'none', update: () => void): Promise<void>;
/** The theme changing as a circle spreading from `from`. */
export function reveal(from: Element | null, change: () => Promise<void> | void): Promise<void>;
