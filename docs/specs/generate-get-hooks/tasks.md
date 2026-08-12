# Tasks: generate-get-hooks

## Tasks

- [x] 1. Add schema-to-TypeScript utility in `src/generator/types/` for response and path-param types.
- [x] 2. Create GET hook template in `src/generator/get/template.ts` (or template strings module).
- [x] 3. Implement `generateGetHook(operation, config, routeMapping, hookName)` returning file content.
- [x] 4. Implement `generateGetHooks(operations, config)` batch entry point filtering GET only.
- [x] 5. Generate shared axios client module under output (e.g. `_client.ts`) using `baseUrl`.
- [x] 6. Prepend `createGeneratedBanner()` to every emitted file.
- [x] 7. Add fixture OpenAPI spec with GET `/patient/{id}/vitals`.
- [x] 8. Add snapshot or string-normalized tests in `src/generator/get/generateGetHooks.test.ts`.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- Schema/type utilities live in `src/generator/typegen/` to avoid clashing with existing `src/generator/types.ts`.
- Shared output modules: `_client.ts` (axios instance) and `_types.ts` (schema interfaces).
- `generateGetHooks` accepts parsed `spec` plus operations so response/path/query schemas can be resolved during codegen.
