# Spec: generate-mutation-hooks

- **Status:** Draft
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #8 `generate-mutation-hooks`
- **Depends on:** generate-get-hooks

## Summary

Generate typed TanStack Query v5 `useMutation` hook files for non-GET REST methods (POST, PUT, PATCH, DELETE, etc.), reusing route layout, naming, axios client, schema types, and file banner conventions from GET generation.

## Problem / Motivation

Write operations need mutation hooks with correct request body typing and HTTP verbs. Completing mutation generation makes the library cover the full REST surface described in the README.

## Requirements

1. For each non-GET operation, the generator SHALL emit a `.ts` file at `{outputPath}/{routeDir}/{hookFileName}`.
2. POST `/patient/{id}/vitals` SHALL produce `usePostPatientIdVitals.ts` in the same directory as the GET hook for that path.
3. Each file SHALL include the auto-generated banner and use TanStack Query v5 `useMutation`.
4. Each hook SHALL use the shared axios client pattern established by `generate-get-hooks` and `baseUrl` from config.
5. Request bodies SHALL be typed from the operation's request body schema when present.
6. Path parameters SHALL be typed consistently with GET hooks for the same route.
7. Response types SHALL be derived from success response schemas where defined.
8. Supported methods SHALL include at minimum: POST, PUT, PATCH, DELETE; other HTTP methods present in the spec SHALL either be supported or skipped with a logged warning.
9. Hook names SHALL follow `hook-naming` (e.g. `usePostPatientIdVitals`, `useDeletePatientIdVitals`).

## Out of Scope

- Optimistic updates or cache invalidation logic in generated hooks.
- File wipe/sync orchestration (see `sync-cli`).
- GET hook generation (already covered).

## Technical Notes / Constraints

- Implement under `src/generator/mutation/` mirroring GET module structure.
- Reuse type generation, banner, route mapping, and naming modules.
- Snapshot tests for POST/PUT/PATCH/DELETE on shared fixture paths.

## Acceptance Criteria

- [ ] POST on README example path generates `usePostPatientIdVitals.ts` beside GET hook.
- [ ] Generated hooks use `useMutation` with typed variables where body schema exists.
- [ ] DELETE/PUT/PATCH fixtures produce correctly named hooks.
- [ ] Tests validate output for at least two mutation methods.

## Open Questions

- None.
