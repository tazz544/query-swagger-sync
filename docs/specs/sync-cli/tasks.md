# Tasks: sync-cli

## Tasks

- [x] 1. Implement `wipeOutputDir(outputPath)` in `src/cli/wipe-output.ts` (delete contents safely).
- [x] 2. Add safety check: refuse wipe if `outputPath` resolves to cwd root or other unsafe paths.
- [x] 3. Implement `writeGeneratedFiles(outputPath, files)` in `src/cli/write-files.ts`.
- [x] 4. Implement `runSync()` orchestrator in `src/cli/sync.ts` wiring config, ingest, generators.
- [x] 5. Wire `src/cli/index.ts` shebang entry to `runSync()` for `bin.query-swagger-sync`.
- [x] 6. Add success/error logging and exit codes.
- [x] 7. Add integration test with temp dir, fixture `query-swagger-sync.json`, and fixture OpenAPI.
- [x] 8. Verify second sync run removes stale files from prior generation.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- `outputPath` must be a subdirectory of the project root; wiping project root or filesystem root is refused.
- Implemented minimal `generate-mutation-hooks` and `generateSyncFiles` orchestration required for end-to-end sync (dependency of this spec).
- Shared `_client.ts` / `_types.ts` are generated once via `generateSyncFiles`, with hook generators emitting hook files only.
