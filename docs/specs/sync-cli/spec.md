# Spec: sync-cli

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #9 `sync-cli`
- **Depends on:** config-loading, generate-get-hooks, generate-mutation-hooks

## Summary

Implement the `query-swagger-sync` CLI command that loads root config, wipes the output directory, ingests OpenAPI, and writes all generated GET and mutation hooks.

## Problem / Motivation

Consumers need a single entry point to regenerate hooks from their Swagger spec. The README requires full replacement of prior generated output on every sync run.

## Requirements

1. Running `npx query-swagger-sync` from the consumer project root SHALL execute the full sync pipeline.
2. The CLI SHALL load config via `config-loading` (`query-swagger-sync.json` in cwd).
3. Before writing, if `outputPath` exists, the CLI SHALL **delete all contents** inside it (not necessarily delete the root folder itself if it must remain).
4. If `outputPath` does not exist, the CLI SHALL create it.
5. The CLI SHALL ingest OpenAPI from `swaggerUrl`, generate GET and mutation hooks, and write files to the mapped paths under `outputPath`.
6. On success, the CLI SHALL exit with code 0 and print a concise summary (operations processed, files written).
7. On failure at any step, the CLI SHALL exit non-zero with a clear error message on stderr.
8. No `--config` flag in v1; config path is fixed to project root file.

## Out of Scope

- Watch mode / file watching.
- Partial or incremental regeneration.
- Dry-run mode (optional future).
- npm publish automation.

## Technical Notes / Constraints

- Implement CLI in `src/cli/index.ts` (or `src/cli/sync.ts`) wired to `package.json` `bin`.
- Orchestration order: loadConfig → wipeOutputDir → ingestOpenApi → generateGetHooks + generateMutationHooks → writeFiles.
- Use `fs/promises` for wipe/write; ensure wipe only targets resolved absolute `outputPath` from config (safety check: refuse obviously dangerous paths like `/` or project root itself if misconfigured).
- Integration test with temp directory and fixture config/spec.

## Acceptance Criteria

- [x] CLI runs end-to-end against fixture config and produces expected file tree.
- [x] Second run clears previous output before regenerating (no stale files left).
- [x] Invalid config or spec causes non-zero exit and readable error.
- [x] `package.json` bin entry invokes built CLI correctly after `npm run build`.

## Open Questions

- Resolved: `outputPath` must stay inside project root; project root and filesystem root are blocked.
