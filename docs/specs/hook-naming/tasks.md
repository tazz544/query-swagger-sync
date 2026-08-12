# Tasks: hook-naming

## Tasks

- [x] 1. Implement `toPascalCase(segment: string)` helper for static and param segments.
- [x] 2. Implement `buildHookName(method, segments)` in `src/generator/hook-namer.ts`.
- [x] 3. Implement `buildHookFileName(hookName)` returning `{hookName}.ts`.
- [x] 4. Implement collision detection when building names for a batch of operations.
- [x] 5. Add unit tests in `src/generator/hook-namer.test.ts` aligned with README examples.
- [x] 6. Export naming functions from `src/generator/index.ts`.

## Verification

- [x] Lint passes on changed files
- [x] Unit tests added/updated and passing
- [x] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

- Segment PascalCase uses first-character uppercasing only (`userId` → `UserId`) to preserve camelCase param names from OpenAPI.
- `buildOperationHookNames` validates collisions eagerly before generation.
