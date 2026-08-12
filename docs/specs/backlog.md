# Backlog

## Source

`README.md` (lines 1–80) — project vision and planned behavior for **query-swagger-sync**.

## Scope summary

Build an npm library with a CLI sync command that reads a consumer-project config (`swaggerUrl`, `outputPath`), fetches and parses a Swagger/OpenAPI document, and generates TanStack Query hooks for REST endpoints. Output mirrors API path structure in folders, names hooks as `use{Method}{PathSegments}`, marks every file as auto-generated, and on each sync wipes the output directory before regenerating everything from scratch.

## Already covered

| Item | Where |
| --- | --- |
| npm package initialized | `package.json` |
| Project description / vision documented | `README.md` |
| Spec-driven workflow tooling (Prompterium skills & templates) | `.cursor/skills/`, `.cursor/templates/` |
| ISC license declared | `package.json` |

No library source code, CLI, config handling, OpenAPI parsing, or code generation exists yet.

## Tasks

| # | Name | Spec | Goal | Deps | Size | Source |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `library-scaffold` | [`library-scaffold/`](library-scaffold/spec.md) | Set up TypeScript library layout, build output, and test runner so later features have a place to land. | — | M | `[inferred]` — README describes a publishable npm library but no `src/` exists yet |
| 2 | `config-loading` | [`config-loading/`](config-loading/spec.md) | Load `query-swagger-sync.json` from consumer project root; validate `swaggerUrl`, `outputPath`, and `baseUrl` (for axios). | 1 | S | README § Configuration; **Decision:** config format & fields |
| 3 | `openapi-ingestion` | [`openapi-ingestion/`](openapi-ingestion/spec.md) | Fetch or read `swagger.json` from URL/path and parse Swagger 2.0 and OpenAPI 3.x into an internal model of REST endpoints. | 1 | M | README § How it works; **Decision:** OpenAPI version support |
| 4 | `route-to-tree-mapping` | [`route-to-tree-mapping/`](route-to-tree-mapping/spec.md) | Map each endpoint path to a folder tree under `outputPath`; normalize OpenAPI `{id}` segments to `:id` directories. | 3 | M | README § Output structure; **Decision:** path param folders |
| 5 | `hook-naming` | [`hook-naming/`](hook-naming/spec.md) | Derive stable hook file names from HTTP verb + path segments using `use{Method}{PathSegments}` (e.g. `useGetPatientIdVitals.ts`). | 4 | S | README § Output structure — *"use{Method}{PathSegments} pattern"* |
| 6 | `generated-file-header` | [`generated-file-header/`](generated-file-header/spec.md) | Add a standard auto-generated banner to every output file stating the file must not be edited manually. | 1 | S | README § Generated files — *"clearly marked as auto-generated"* |
| 7 | `generate-get-hooks` | [`generate-get-hooks/`](generate-get-hooks/spec.md) | Emit typed TanStack Query v5 `useQuery` hooks (axios + schema types) for GET endpoints. Peer deps: `@tanstack/react-query`, `react`. | 4, 5, 6 | L | README § Output structure; **Decisions:** types, axios, TanStack v5 |
| 8 | `generate-mutation-hooks` | [`generate-mutation-hooks/`](generate-mutation-hooks/spec.md) | Emit typed TanStack Query v5 `useMutation` hooks for non-GET methods using the same layout, naming, and axios client. | 7 | L | README § Output structure; **Decisions:** types, axios, TanStack v5 |
| 9 | `sync-cli` | [`sync-cli/`](sync-cli/spec.md) | Bin `query-swagger-sync`: read root `query-swagger-sync.json`, wipe `outputPath`, run full generation. | 2, 7, 8 | M | README § Usage; **Decision:** CLI invocation |

**Ordering:** scaffold and ingestion foundations first (1 → 2, 3), then path/naming rules (4 → 5) and the shared header (6). GET codegen (7) establishes templates before mutation hooks (8). CLI (9) wires config + wipe + both generators last.

## Deferred / out of scope

| Item | Reason |
| --- | --- |
| npm publish / registry release | README § Status — early development; not required to prove sync works locally |
| Watch mode / incremental sync | Not mentioned in README |
| Custom hook templates or per-endpoint overrides | Not mentioned; output is fully generated |
| GraphQL or non-REST APIs | README explicitly scopes to REST |
| Editing or merging with manually changed generated files | README says output is disposable; wipe-on-sync makes merge irrelevant |

## Decisions (resolved 2026-08-12)

| # | Topic | Decision |
| --- | --- | --- |
| 1 | Config | `query-swagger-sync.json` in the **consumer project root** (JSON). Required fields: `swaggerUrl`, `outputPath`, `baseUrl`. |
| 2 | OpenAPI | Support **Swagger 2.0 and OpenAPI 3.x** (3.0 / 3.1). |
| 3 | Types | **Full typed** request/response bodies from `components/schemas` (Swagger 2: `definitions`). |
| 4 | HTTP client | **axios**; `baseUrl` comes from config. `axios` is a peer dependency in the consuming project. |
| 5 | TanStack Query | **v5**; peer deps: `@tanstack/react-query`, `react`. |
| 6 | Path params | Normalize OpenAPI `{id}` → **`:id`** directory names (matches README). |
| 7 | CLI | `npx query-swagger-sync` — reads default config from project root; no `--config` flag in v1. |

Example config:

```json
{
  "swaggerUrl": "https://api.example.com/swagger.json",
  "outputPath": "./src/generated/queries",
  "baseUrl": "https://api.example.com"
}
```

## Open questions

None — all backlog open questions resolved on 2026-08-12.
