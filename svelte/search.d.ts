/** Lower case, accents removed. */
export function foldText(s: unknown): string;
/** The folded words of a query. */
export function queryWords(query: string): string[];
type Field = string | null | undefined;
/** Every word of the query appears in one of the fields (any order, accents ignored). */
export function matchesQuery(query: string, ...fields: (Field | readonly Field[])[]): boolean;
/** Svelte action: "/" focuses the search, Escape clears it. */
export function searchKeys(
  input: HTMLInputElement,
  params?: { onclear?: () => void }
): { update(next: { onclear?: () => void }): void; destroy(): void };
