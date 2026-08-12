# Tasks: generated-file-header

## Tasks

- [x] 1. Create `src/generator/banner.ts` with `createGeneratedBanner({ generatedAt?: Date })`.
- [x] 2. Include required phrases: tool name, do-not-edit warning, overwrite-on-sync warning, timestamp.
- [x] 3. Add unit test in `src/generator/banner.test.ts`.
- [x] 4. Export from `src/generator/index.ts`.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- Added `prependGeneratedBanner()` helper for upcoming GET/mutation generators to prepend banner + blank line before file body.
