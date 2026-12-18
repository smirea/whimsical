# Whimsical

- Read `SPEC.md` for the interaction contract and `PROCESS.md` for the review process. Only add drawings requested for the current batch. Never fill gaps with generic transforms.
- `bun run inventory` lists remaining work. `bun run audit Smile Paperclip` checks named drawings and creates review sheets. `bun run benchmark` exercises the shared player with a dense gallery.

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

- Keep the root README brief. Document the public API next to the package.

# Releases

- `@whimsical-icons/lucide-svelte` in `packages/lucide-svelte` publishes the library files listed in its manifest, with the README, changelog and license. `bun run package` checks the tarball for missing exports, tests and unexpected files.
- Within that package, a change to `src` (tests aside) or `package.json` adds a changeset in the same change: `.changeset/<short-name>.md`, with `'@whimsical-icons/lucide-svelte': patch`, `minor`, or `major` as its front matter and a sentence or two for the changelog, written for someone upgrading. The pull request check fails without one. A change that should not release takes `bunx changeset add --empty`.
- Before you write a `major` changeset, ask the maintainer to confirm it.
- Every push to the default branch whose CI passes runs `.github/workflows/release.yml`, which versions, publishes through npm trusted publishing and commits the version. `.github/CI.md` has the details.

# Cloudflare

- CI deploys the static demo in `apps/web/build` to `https://whimsical.stf.lol` after checks pass on the default branch. Use `bun run deploy` for a manual deploy.
- Keep deploy credentials in env-manager `prod` under `targets: none`. `bun run secrets:github` sends only the keys in the schema's GitHub sync list.
