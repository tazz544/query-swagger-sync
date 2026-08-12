# Spec: config-loading

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #2 `config-loading`
- **Depends on:** library-scaffold

## Summary

Load and validate `query-swagger-sync.json` from the consumer project root, exposing a typed config object with `swaggerUrl`, `outputPath`, and `baseUrl`.

## Problem / Motivation

The sync command and code generator need a single, predictable configuration source. Without validation, malformed configs would fail late with opaque errors during generation.

## Requirements

1. The loader SHALL read `query-swagger-sync.json` from the current working directory (consumer project root).
2. The config SHALL require string fields: `swaggerUrl`, `outputPath`, and `baseUrl`.
3. When a required field is missing or wrong type, the loader SHALL fail with a clear error naming the field and expected type.
4. When the config file is missing or invalid JSON, the loader SHALL fail with a clear error.
5. `outputPath` SHALL be resolved to an absolute path relative to the consumer project root.
6. The loader SHALL export a typed `SyncConfig` interface/type for use by CLI and generator modules.

## Out of Scope

- Custom config path via `--config` flag (v1 reads root file only).
- JS/TS config modules.
- Optional or extended config fields (headers, auth, custom axios instance).

## Technical Notes / Constraints

- Implement in `src/config/` (e.g. `loadConfig.ts`, `types.ts`).
- Use `process.cwd()` as project root.
- Example valid config:

```json
{
  "swaggerUrl": "https://api.example.com/swagger.json",
  "outputPath": "./src/generated/queries",
  "baseUrl": "https://api.example.com"
}
```

## Acceptance Criteria

- [x] Valid config loads and returns typed `SyncConfig` with absolute `outputPath`.
- [x] Missing file, invalid JSON, and missing/invalid fields produce actionable error messages.
- [x] Unit tests cover happy path and primary failure modes.

## Open Questions

- None.
