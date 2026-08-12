# Spec: openapi-ingestion

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #3 `openapi-ingestion`
- **Depends on:** library-scaffold

## Summary

Fetch or read a Swagger/OpenAPI document from `swaggerUrl` and parse it into an internal model of REST endpoints (HTTP method + path + operation metadata) supporting Swagger 2.0 and OpenAPI 3.x.

## Problem / Motivation

Code generation depends on a normalized list of REST operations derived from the API contract. The library must accept both legacy Swagger 2.0 and modern OpenAPI 3.x documents common in the wild.

## Requirements

1. The ingester SHALL accept `swaggerUrl` as either an HTTP(S) URL or a local filesystem path.
2. The ingester SHALL parse **Swagger 2.0** and **OpenAPI 3.0 / 3.1** documents.
3. The ingester SHALL produce a list of REST operations, each with at minimum: HTTP method, path template, operationId (if present), and references to request/response schemas where defined.
4. Non-REST or unsupported operations (e.g. non-HTTP bindings) SHALL be skipped or rejected with a clear message; REST paths under `paths` are in scope.
5. When fetch/read or parse fails, the ingester SHALL throw an error that includes the source (`swaggerUrl`) and reason.
6. The internal model SHALL be version-agnostic so downstream modules do not branch on Swagger vs OpenAPI.

## Out of Scope

- GraphQL or non-REST APIs.
- Resolving `$ref` into full inline schemas (may delegate to parser library; full schema codegen is downstream).
- Caching or incremental updates of the spec.
- Authentication headers for protected swagger URLs (v1).

## Technical Notes / Constraints

- Implement in `src/openapi/` (e.g. `ingest.ts`, `types.ts`).
- Consider `@apidevtools/swagger-parser` or equivalent for dual-version support and `$ref` resolution.
- Normalize paths consistently (leading slash, no trailing slash unless significant).
- Include fixture specs in tests: minimal Swagger 2.0 and OpenAPI 3.x samples.

## Acceptance Criteria

- [x] HTTP URL and local file path both ingest successfully in tests.
- [x] Swagger 2.0 and OpenAPI 3.x fixtures yield the same shape of operation list.
- [x] Parse/fetch failures produce clear errors.
- [x] Unit tests cover at least two spec versions and multiple methods on shared paths.

## Open Questions

- None.
