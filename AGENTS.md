# Svelte library

- Use Bun from the root. `packages/` owns the published Svelte 5 components. `apps/web` is a private, prerendered SvelteKit demo. Import the package by name so the demo tests the same exports as consumers.
- Run `bun run dev` to watch the library and serve the demo. `bun run build` builds both. Keep generated `dist` and `build` out of Git.
- Keep Svelte a peer dependency. Publish the packaged components, JavaScript, and declarations. Keep demo dependencies out of the package.
- Keep harmless environment defaults and directory targets in the root `.env`. Edit local values in the root `.env.local`, then run `bun run env:generate`. Commit the generated reader unchanged. CI reads the same defaults from its workflow. Never expose deploy credentials to the website.

- Local web host: https://whimsical.localhost -> 6220 (managed by `mpm`).

# Checks and tests

- `bun run lint`, `bun run typecheck`, and `bun run test` each finish in seconds. The pre-commit hook runs all three in parallel: lint fixes on the staged files, then the type check and the whole test suite. CI runs them again with `build`, one parallel job each. `.github/CI.md` has the details.
- Read the `tests` skill before adding, changing, or fixing a test. Tests are `*.test.ts` files beside the code they cover and run in-process under `bun test`, with no browser, server, or network. Logic worth testing lives in a plain module that imports no framework, so a test can call it directly.
- A new check is a package script first. Add it to the hook only if it finishes in seconds, and to CI as its own entry in the `task` matrix.

# README

- `README.md` starts as the scaffold's placeholder. Once the project takes shape, rewrite it for this project and keep it short.
