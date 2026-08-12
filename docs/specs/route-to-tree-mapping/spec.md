# Spec: route-to-tree-mapping

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #4 `route-to-tree-mapping`
- **Depends on:** openapi-ingestion

## Summary

Map each REST endpoint path to a directory tree under the configured `outputPath`, normalizing OpenAPI path parameters `{id}` to `:id` folder segments.

## Problem / Motivation

Generated hooks should mirror the API route structure so developers can navigate output intuitively. Consistent path-to-folder rules are required before naming or writing hook files.

## Requirements

1. Given an operation path (e.g. `/patient/{id}/vitals`), the mapper SHALL produce a relative directory path: `patient/:id/vitals/`.
2. OpenAPI/Swagger path parameters in `{param}` form SHALL be normalized to `:param` directory names.
3. Static path segments SHALL be lowercase directory names matching the API path (no method prefix in folders).
4. The mapper SHALL return both the directory path and metadata needed for hook naming (ordered segments, which are params vs static).
5. Multiple operations sharing the same path but different HTTP methods SHALL map to the same directory.
6. Edge cases (root path `/`, trailing slashes, empty segments) SHALL be handled deterministically and covered by tests.

## Out of Scope

- Writing files to disk.
- Hook file naming (see `hook-naming`).
- Query string parameters as directory segments.

## Technical Notes / Constraints

- Implement in `src/generator/route-mapper.ts` (or `src/generator/path/`).
- Input: `RestOperation` from openapi-ingestion.
- Output: e.g. `{ dirPath: 'patient/:id/vitals', segments: [...] }`.
- Example:

```
GET /patient/{id}/vitals  →  outputPath/patient/:id/vitals/
```

## Acceptance Criteria

- [x] `/patient/{id}/vitals` maps to `patient/:id/vitals`.
- [x] Shared path with GET and POST maps to the same directory.
- [x] Root and edge-case paths have defined, tested behavior.
- [x] Unit tests cover param normalization and multi-segment paths.

## Open Questions

- None.
