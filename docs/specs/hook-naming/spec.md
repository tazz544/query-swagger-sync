# Spec: hook-naming

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #5 `hook-naming`
- **Depends on:** route-to-tree-mapping

## Summary

Derive stable hook file and export names from HTTP method and path segments using the `use{Method}{PathSegments}` convention (e.g. `useGetPatientIdVitals.ts`).

## Problem / Motivation

Predictable hook names let consumers import generated code without surprises and keep filenames unique across the generated tree.

## Requirements

1. GET `/patient/{id}/vitals` SHALL produce hook name `useGetPatientIdVitals` and file `useGetPatientIdVitals.ts`.
2. POST on the same path SHALL produce `usePostPatientIdVitals`.
3. Path parameter segments SHALL contribute PascalCase name parts without `{`, `}`, or `:` prefixes (e.g. `{id}` → `Id`).
4. Static segments SHALL contribute PascalCase parts (e.g. `vitals` → `Vitals`, `patient` → `Patient`).
5. HTTP method SHALL appear in PascalCase after `use` (e.g. `Get`, `Post`, `Put`, `Patch`, `Delete`).
6. Names SHALL be stable and deterministic for the same method + path combination.
7. Collisions (two operations mapping to the same name) SHALL be detected and reported as errors during generation.

## Out of Scope

- Using OpenAPI `operationId` as the hook name (path-based naming is authoritative in v1).
- Index/barrel re-export files.

## Technical Notes / Constraints

- Implement in `src/generator/hook-namer.ts`.
- Input: HTTP method + route segments from route-to-tree-mapping.
- Output: `{ hookName, fileName }` e.g. `{ hookName: 'useGetPatientIdVitals', fileName: 'useGetPatientIdVitals.ts' }`.
- Document naming rules in module JSDoc for future maintainers.

## Acceptance Criteria

- [x] README example path/method pairs produce expected hook and file names.
- [x] All common HTTP verbs produce correctly prefixed names.
- [x] Collision detection test fails loudly when two operations would share a name.
- [x] Unit tests cover multi-segment paths and multiple params.

## Open Questions

- None.
