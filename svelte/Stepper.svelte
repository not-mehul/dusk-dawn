<script lang="ts">
  // A number stepper (style.md §8.6): a framed pill with − and + either side
  // of the value, for a small whole number the reader nudges (servings, an XP
  // goal, a count). From Habitual. The value is an <output>, so a screen
  // reader hears each change; a button at its bound is disabled.
  interface Props {
    value: number;
    /** Names the group ("Servings"). */
    label: string;
    onchange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    /** A short unit after the value, in mono ("xp", "min"). */
    unit?: string;
    id?: string;
    /** The buttons' names, for other languages. */
    lessLabel?: string;
    moreLabel?: string;
  }

  let {
    value,
    label,
    onchange,
    min = 0,
    max = Number.POSITIVE_INFINITY,
    step = 1,
    unit,
    id,
    lessLabel = `${label}: less`,
    moreLabel = `${label}: more`
  }: Props = $props();

  const set = (next: number) => onchange(Math.min(max, Math.max(min, next)));
</script>

<div class="stepper" role="group" aria-label={label} {id}>
  <button type="button" class="btn-icon" aria-label={lessLabel} disabled={value <= min} onclick={() => set(value - step)}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /></svg>
  </button>
  <output class="stepper-value" aria-live="polite">{value}{#if unit}<span class="stepper-unit">{unit}</span>{/if}</output>
  <button type="button" class="btn-icon" aria-label={moreLabel} disabled={value >= max} onclick={() => set(value + step)}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
  </button>
</div>
