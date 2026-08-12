# Tasks: generate-mutation-hooks

## Tasks

- [ ] 1. Create mutation hook template in `src/generator/mutation/template.ts`.
- [ ] 2. Implement `generateMutationHook(operation, config, routeMapping, hookName)` for non-GET methods.
- [ ] 3. Implement `generateMutationHooks(operations, config)` batch entry filtering non-GET.
- [ ] 4. Reuse request/response type utilities from GET generator.
- [ ] 5. Extend OpenAPI fixture with POST (and optionally PUT/PATCH/DELETE) on `/patient/{id}/vitals`.
- [ ] 6. Add tests in `src/generator/mutation/generateMutationHooks.test.ts`.
- [ ] 7. Export batch generator from `src/generator/index.ts`.

## Verification

- [ ] Lint passes on changed files
- [ ] Unit tests added/updated and passing
- [ ] Manually verified against the acceptance criteria in `spec.md`

## Notes / Decisions

Log non-obvious decisions made during implementation here.
