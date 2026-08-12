# Tasks: library-scaffold

## Tasks

- [x] 1. Add TypeScript, build tool, and test dependencies; add `build`, `test`, and `dev` scripts to `package.json`.
- [x] 2. Create `tsconfig.json` (and build config if separate) targeting Node LTS with `src/` as root.
- [x] 3. Create `src/index.ts` exporting a version constant or placeholder public API.
- [x] 4. Configure build output to `dist/` with `main`, `types`, and `exports` in `package.json`.
- [x] 5. Set up `vitest` and add a smoke test (e.g. `src/index.test.ts`).
- [x] 6. Declare peer dependencies: `@tanstack/react-query`, `react`, `axios`.
- [x] 7. Add stub `src/cli/index.ts` and wire `bin.query-swagger-sync` in `package.json`.
- [x] 8. Add ESLint or equivalent lint script if not already present.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- **Build:** `tsup` (ESM, Node 20 target) with entries `src/index.ts` and `src/cli/index.ts`.
- **Test:** `vitest` with smoke test asserting `VERSION`.
- **Lint:** ESLint 9 flat config with `typescript-eslint`.
- **CLI stub:** prints not-implemented message to stderr; full sync deferred to `sync-cli` spec.
