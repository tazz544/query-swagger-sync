# Tasks: route-to-tree-mapping

## Tasks

- [x] 1. Define `RouteMapping` type in `src/generator/types.ts` (dir path + segment metadata).
- [x] 2. Implement `mapRouteToTree(path: string)` in `src/generator/route-mapper.ts`.
- [x] 3. Normalize `{param}` segments to `:param` directory names.
- [x] 4. Handle edge cases: root `/`, duplicate slashes, trailing slash policy.
- [x] 5. Add `mapOperationToRoute(operation)` combining method + mapped path.
- [x] 6. Add unit tests in `src/generator/route-mapper.test.ts` with README example and edge cases.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- Reuses `normalizePath` from openapi ingestion for consistent path normalization before segment parsing.
- Root path `/` maps to empty `dirPath` and no segments.
- Static segments are lowercased; param names preserve OpenAPI casing in `name` and `:name` directory segments.
