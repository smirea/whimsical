<script lang="ts">
  import { Check, Copy } from "@whimsical-icons/lucide-svelte";
  import { onDestroy, type Snippet } from "svelte";
  import { copy } from "./clipboard.ts";

  let { text, label, children, size = 17 }: {
    text: string; label: string; children?: Snippet; size?: number;
  } = $props();
  let result = $state<"copied" | "error" | null>(null);
  let reset: ReturnType<typeof setTimeout>;
  let area = $state<HTMLTextAreaElement>();
  async function run() {
    clearTimeout(reset);
    if (await copy(text)) {
      result = "copied";
      reset = setTimeout(() => result = null, 1600);
    } else {
      result = "error";
      requestAnimationFrame(() => { area?.focus(); area?.select(); });
    }
  }
  onDestroy(() => clearTimeout(reset));
</script>

<span class="copy">
  <button type="button" aria-label={label} class:done={result === "copied"} onclick={run} title={label}>
    {@render children?.()}
    {#if result === "copied"}<Check {size}/>{:else}<Copy {size}/>{/if}
  </button>
  <span class="sr" aria-live="polite">{result === "copied" ? "Copied" : ""}</span>
  {#if result === "error"}
    <textarea readonly value={text} bind:this={area} aria-label="Copy this text" onblur={() => result = null}
      onkeydown={e => { if (e.key === "Escape") result = null; }}></textarea>
  {/if}
</span>

<style>
  .copy { display: inline-flex; position: relative; min-width: 0; }
  button { display: inline-flex; align-items: center; justify-content:center; gap: 14px; white-space: nowrap; color: inherit;
    min-width: 34px; min-height: 34px; padding: var(--copy-padding, 6px); border-radius: 9px; background: var(--copy-bg, transparent);
    border: var(--copy-border, 1px solid transparent); font: inherit; transition: background .16s, color .16s; }
  button:hover, button.done { color: var(--blue); background: var(--tint); }
  textarea { position: absolute; top: calc(100% + 6px); right: 0; width: min(72vw, 300px); max-width: 100vw; min-height: 90px;
    border: 1px solid var(--line); border-radius: 10px; padding: 10px; background: var(--bg); color: var(--ink); z-index: 4; }
</style>
