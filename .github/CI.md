# Checks and deployment

[CI](workflows/ci.yml) runs on pull requests, pushes to `master` and manual dispatches. Each job installs the pinned Bun version and uses the frozen lockfile.

| Command | What it checks |
| --- | --- |
| `bun run lint:ci` | Read-only Oxlint |
| `bun run typecheck` | Built library, Svelte components, demo and tooling |
| `bun run test` | In-process tests beside their source modules |
| `bun run audit` | Rest fidelity, visible states, gallery chapters and interrupted poses |
| `bun run benchmark` | Frame scheduling, layout caching, visibility and settling |
| `bun run build` | Production library and prerendered demo |
| `bun run package` | Tarball contents and exported entry points |

Keep `.bun-version` and `packageManager` in sync. Commit `bun.lock` with dependency changes. The local hook runs lint fixes, type checks and tests. Actions are pinned by commit and Dependabot checks them weekly.

## Site

After the checks pass on a push to `master`, the deploy job rebuilds the site and uploads `apps/web/build` to [whimsical.stf.lol](https://whimsical.stf.lol) using [Wrangler](../wrangler.jsonc).

Keep development defaults in the tracked root schema. Run `bun run env:generate` after changing local values. Never edit the generated reader directly. CI gets the non-secret port from the workflow and deploy credentials from GitHub secrets. Maintainers use `bun run secrets:github` to sync the two deployment credentials from env-manager `prod`. The browser receives neither. For a manual deploy, run `bun run deploy`.

## Package

Include a changeset for release-worthy changes to the library or its generator. The pull request check uses `bunx changeset status`. Confirm major releases with the maintainer first.

[Release](workflows/release.yml) runs after a successful push build. [The release script](scripts/release.ts) verifies that the tested commit is still the branch head, applies pending changesets, updates the lockfile and publishes `@whimsical-icons/lucide-svelte` if that version is absent. It commits the version and changelog after publication. A rerun can finish recording a release already on npm.

The package trusts GitHub Actions via [npm trusted publishing](https://docs.npmjs.com/trusted-publishers). Keep `release.yml`, the repository owner and the package repository URL in sync with npm. Only the release job needs `id-token: write`. No long-lived npm token is stored in CI.
