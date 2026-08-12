# Tasks: openapi-ingestion

## Tasks

- [x] 1. Define `RestOperation` and related types in `src/openapi/types.ts`.
- [x] 2. Add OpenAPI parser dependency supporting Swagger 2.0 and OpenAPI 3.x.
- [x] 3. Implement `src/openapi/ingest.ts` to fetch/read from URL or local path.
- [x] 4. Map parsed spec `paths` into a version-agnostic `RestOperation[]`.
- [x] 5. Add test fixtures: `fixtures/swagger2.json`, `fixtures/openapi3.json`.
- [x] 6. Add unit tests in `src/openapi/ingest.test.ts` for both formats and error cases.
- [x] 7. Export ingestion API from `src/openapi/index.ts`.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- Parser: `@apidevtools/swagger-parser` for Swagger 2.0 and OpenAPI 3.x with `$ref` resolution.
- HTTP sources are fetched with `fetch`, then parsed as in-memory documents (avoids URL-base `$ref` issues in tests).
- Fixtures live under `src/openapi/fixtures/` (colocated with tests).
- `RestOperation` stores schema `$ref` strings only; inline schema codegen is downstream.
