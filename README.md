# Whimsical

[Try the gallery](https://whimsical.stf.lol) · [Svelte API](packages/lucide-svelte/README.md) · [Design principles](SPEC.md) · [Making an icon](PROCESS.md)

1957 hand-animated Lucide icons for Svelte 5. Get close to Smile and its eyes follow you. Hover to make it laugh, hold to make it scrunch up, then release for a wink.

```sh
bun add @whimsical-icons/lucide-svelte
```

```svelte
<script lang="ts">
  import { Smile } from "@whimsical-icons/lucide-svelte";
  let open = $state(false);
</script>

<button aria-label="Pick an emoji" aria-expanded={open} onclick={() => open = !open}>
  <Smile size={20} />
</button>
{#if open}<div>🙃 🥰 👋</div>{/if}
```

Switch the import for supported icons. Keep the rest of your imports in Lucide. The gallery lists every drawing in this release and lets you copy the component, motion settings or a link to the current view.

## Develop

Run `bun install` and `bun run dev` from the root. The gallery runs on [localhost:6220](http://localhost:6220). The demo in `apps/web` consumes the same package exports as your app.

`bun run build` creates the package in `packages/lucide-svelte/dist` and the static site in `apps/web/build`. See [CI and releases](.github/CI.md) for checks and publishing.

Whimsical uses artwork from [Lucide](https://lucide.dev) and Feather. See the [license and notices](packages/lucide-svelte/LICENSE).
