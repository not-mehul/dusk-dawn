<script lang="ts" module>
  export interface RestoreRow {
    /** What is counted ("Books", "Entries"). */
    label: string;
    /** On this phone now. */
    here: string | number;
    /** In the backup. */
    backup: string | number;
  }

  export interface RestoreLabels {
    /** The table's first column, read out only ("What"). */
    what: string;
    here: string;
    backup: string;
    /** Over the Merge / Replace choice ("This phone already has some of it"). */
    mode: string;
    merge: string;
    replace: string;
    mergeHint: string;
    replaceHint: string;
    cancel: string;
  }
</script>

<script lang="ts">
  // style.md §8.27. Shared by every Dusk & Dawn app through this package.
  // A backup is shown beside what is on this phone before anything changes:
  // what each holds, then Merge (add what the backup has, keep what only this
  // phone has) or Replace (only the backup's copy is left). The app puts it
  // in its own modal, with the modal's title and Close.
  import { fitSegments } from './segments.js';

  interface Props {
    /** Where and when the backup was made ("Made on this phone on 2 December"). */
    made?: string;
    rows: readonly RestoreRow[];
    labels: RestoreLabels;
    /** Whether merging is offered. Without it, the only way is Replace. */
    merge?: boolean;
    /** Whether replacing is offered. Without it (data that syncs, files that can't come back), the only way is Merge. */
    replace?: boolean;
    mode?: 'merge' | 'replace';
    busy?: boolean;
    onconfirm: (mode: 'merge' | 'replace') => void;
    oncancel: () => void;
  }

  let {
    made,
    rows,
    labels,
    merge = true,
    replace = true,
    mode = $bindable(merge ? 'merge' : 'replace'),
    busy = false,
    onconfirm,
    oncancel,
  }: Props = $props();
  const uid = $props.id();
  const chosen = $derived(!merge ? 'replace' : !replace ? 'merge' : mode);
</script>

<div class="restore-preview">
  {#if made}<p class="t-body-small restore-made">{made}</p>{/if}
  <table class="restore-table">
    <thead>
      <tr>
        <th scope="col"><span class="visually-hidden">{labels.what}</span></th>
        <th scope="col">{labels.here}</th>
        <th scope="col">{labels.backup}</th>
      </tr>
    </thead>
    <tbody>
      {#each rows as row (row.label)}
        <tr>
          <th scope="row">{row.label}</th>
          <td class="tabular">{row.here}</td>
          <td class="tabular">{row.backup}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  {#if merge && replace}
    <div class="field">
      <span class="t-field-label" id="{uid}-mode">{labels.mode}</span>
      <div class="segmented full" role="radiogroup" aria-labelledby="{uid}-mode" use:fitSegments>
        <button type="button" role="radio" aria-checked={mode === 'merge'} onclick={() => (mode = 'merge')}>{labels.merge}</button>
        <button type="button" role="radio" aria-checked={mode === 'replace'} onclick={() => (mode = 'replace')}>{labels.replace}</button>
      </div>
    </div>
  {/if}
  <p class="t-hint" class:is-warning={chosen === 'replace'}>{chosen === 'merge' ? labels.mergeHint : labels.replaceHint}</p>
  <div class="btn-row">
    <button type="button" class="btn btn-muted" onclick={oncancel}>{labels.cancel}</button>
    <button
      type="button"
      class="btn {chosen === 'replace' ? 'btn-danger' : 'btn-primary'}"
      disabled={busy}
      onclick={() => onconfirm(chosen)}
    >
      {chosen === 'merge' ? labels.merge : labels.replace}
    </button>
  </div>
</div>
