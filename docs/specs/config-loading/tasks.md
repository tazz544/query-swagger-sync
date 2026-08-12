# Tasks: config-loading

## Tasks

- [x] 1. Create `src/config/types.ts` with `SyncConfig` interface (`swaggerUrl`, `outputPath`, `baseUrl`).
- [x] 2. Implement `src/config/loadConfig.ts` reading `query-swagger-sync.json` from `process.cwd()`.
- [x] 3. Validate required string fields; throw descriptive errors on failure.
- [x] 4. Resolve `outputPath` to an absolute path.
- [x] 5. Export config API from `src/config/index.ts` and re-export from `src/index.ts` if appropriate.
- [x] 6. Add unit tests in `src/config/loadConfig.test.ts` for valid config and error cases.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- `loadConfig(cwd?)` accepts optional `cwd` for testability; defaults to `process.cwd()` as required by spec.
- Empty strings are rejected in addition to wrong types for clearer validation errors.
