# Toolbox core

Framework-free data, generators and rules shared by the Toolbox UI and by
other apps such as [CampaignManager](https://github.com/PalmaAnd/CampaignManager).

Rules for this folder:

- No React, Next.js or browser-only APIs. It must run in plain Node.
- Only relative imports (no `@/` alias), so it works when this repo is a git submodule.
- Every generator takes an optional `Rng` (see `rng.ts`), so passing
  `createRng(seed)` makes results reproducible.
- Large data (monsters, spells) is loaded with `loadMonsters()` / `loadSpells()`.
- Bump `CORE_VERSION` in `index.ts` on breaking API changes.

Check it on its own with `npm run typecheck:core`; tests run with `npm test`.
