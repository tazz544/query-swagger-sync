# Spec: library-scaffold

- **Status:** Done
- **Created:** 2026-08-12
- **Area:** query-swagger-sync
- **Backlog:** #1 `library-scaffold`

## Summary

Establish the TypeScript library foundation for **query-swagger-sync**: source layout, build pipeline, test runner, and package exports so all subsequent features can be implemented and verified incrementally.

## Problem / Motivation

The repository currently has only `package.json` and documentation. Without a scaffold, config loading, OpenAPI parsing, code generation, and the CLI have no place to live and no way to be tested.

## Requirements

1. The package SHALL expose a compilable TypeScript source tree under `src/`.
2. The package SHALL build to distributable output (e.g. `dist/`) suitable for npm consumption.
3. The package SHALL include a test runner with at least one passing smoke test proving the toolchain works.
4. `package.json` SHALL declare `main`, `types`, and `exports` pointing at built artifacts.
5. `package.json` SHALL declare peer dependencies required by generated output: `@tanstack/react-query`, `react`, and `axios`.
6. `package.json` SHALL reserve a `bin` entry for `query-swagger-sync` (implementation may be a stub until `sync-cli`).
7. Lint/format tooling SHALL be configured consistently for TypeScript source files.

## Out of Scope

- Implementing config loading, OpenAPI parsing, codegen, or CLI behavior.
- Publishing to npm.
- Example consumer application.

## Technical Notes / Constraints

- Prefer minimal, conventional tooling: TypeScript + a bundler/compiler (e.g. `tsup` or `tsc`) and `vitest` for tests.
- Keep module layout extensible: e.g. `src/index.ts`, `src/cli/`, `src/config/`, `src/openapi/`, `src/generator/`.
- Node.js LTS target; ESM-first if straightforward.
- Existing Prompterium dev dependency stays unchanged.

## Acceptance Criteria

- [x] `npm run build` produces `dist/` without errors.
- [x] `npm test` runs and passes at least one smoke test.
- [x] `package.json` exports and peer dependencies are correctly declared.
- [x] `bin` field references `query-swagger-sync` (stub CLI acceptable).

## Open Questions

- None.
