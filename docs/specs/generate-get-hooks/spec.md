# Spec: generate-get-hooks

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #7 `generate-get-hooks`
- **Depends on:** route-to-tree-mapping, hook-naming, generated-file-header

## Summary

Generate typed TanStack Query v5 `useQuery` hook files for GET endpoints, using axios for requests, schema-derived TypeScript types, route-based folder layout, and the standard auto-generated banner.

## Problem / Motivation

GET endpoints are the primary read path in REST APIs. This spec delivers the first real generated output: usable query hooks that consumers can import without hand-written boilerplate.

## Requirements

1. For each GET operation, the generator SHALL emit a `.ts` file at `{outputPath}/{routeDir}/{hookFileName}`.
2. Each file SHALL include the auto-generated banner from `generated-file-header`.
3. Each hook SHALL use TanStack Query v5 `useQuery` API.
4. Each hook SHALL perform requests via **axios**, using `baseUrl` from config combined with the operation path (path params substituted at call time).
5. Request path parameters SHALL be accepted as typed hook arguments derived from the OpenAPI path template.
6. Response data SHALL be typed from the operation's success response schema (`components/schemas` / Swagger `definitions`).
7. Query parameters (if defined in the operation) SHALL be accepted as a typed options/query-params argument where applicable.
8. Generated hooks SHALL be named and exported per `hook-naming` (e.g. `export function useGetPatientIdVitals(...)`).
9. Shared types referenced by multiple hooks MAY be emitted to shared type files under `outputPath` to avoid duplication.
10. Generation SHALL be pure (string/AST output) with a separate writer step or shared file writer used by sync-cli.

## Out of Scope

- Non-GET HTTP methods (see `generate-mutation-hooks`).
- Custom axios interceptors or auth.
- React Server Components; hooks target client-side TanStack Query usage.
- Wiping or writing to disk orchestration (see `sync-cli`).

## Technical Notes / Constraints

- Implement under `src/generator/get/` (templates + `generateGetHooks.ts`).
- Peer deps in consumer: `@tanstack/react-query`, `react`, `axios`.
- Consider openapi-typescript or custom schema-to-TS for types.
- Example output location:

```
outputPath/patient/:id/vitals/useGetPatientIdVitals.ts
```

- Snapshot or fixture-based tests comparing generated output for a minimal OpenAPI fixture.

## Acceptance Criteria

- [x] GET fixture operation generates file at expected path with banner and export name.
- [x] Generated hook uses `useQuery` and axios with config `baseUrl`.
- [x] Path params and response types appear in generated TypeScript signatures.
- [x] Tests validate generated output structure (snapshot or normalized string compare).

## Open Questions

- Resolved: emit shared `_client.ts` axios instance module under output root.
