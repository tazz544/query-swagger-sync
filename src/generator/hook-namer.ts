import type { HttpMethod, RestOperation } from "../openapi/types.js";
import { mapOperationToRoute } from "./route-mapper.js";
import type { RouteSegment } from "./types.js";

/**
 * Naming rules for generated TanStack Query hooks:
 * - Hook names follow `use{Method}{PathSegments}`.
 * - HTTP methods are PascalCase (`get` → `Get`).
 * - Each route segment contributes a PascalCase part from its OpenAPI name (`id` → `Id`).
 * - Path params and static segments use the same segment naming rules.
 */
export interface HookNameResult {
  hookName: string;
  fileName: string;
}

export interface OperationHookName extends HookNameResult {
  method: HttpMethod;
  path: string;
}

export function toPascalCase(segment: string): string {
  if (segment.length === 0) {
    return "";
  }

  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

function methodToPascalCase(method: HttpMethod): string {
  return toPascalCase(method);
}

export function buildHookName(
  method: HttpMethod,
  segments: RouteSegment[],
): string {
  const pathPart = segments.map((segment) => toPascalCase(segment.name)).join("");
  return `use${methodToPascalCase(method)}${pathPart}`;
}

export function buildHookFileName(hookName: string): string {
  return `${hookName}.ts`;
}

export function buildOperationHookName(
  operation: RestOperation,
): OperationHookName {
  const route = mapOperationToRoute(operation);
  const hookName = buildHookName(operation.method, route.segments);

  return {
    hookName,
    fileName: buildHookFileName(hookName),
    method: operation.method,
    path: operation.path,
  };
}

export function buildOperationHookNames(
  operations: RestOperation[],
): OperationHookName[] {
  const hookNames = operations.map(buildOperationHookName);
  detectHookNameCollisions(hookNames);
  return hookNames;
}

export function detectHookNameCollisions(
  hookNames: OperationHookName[],
): void {
  const collisions = new Map<string, OperationHookName[]>();

  for (const hookNameResult of hookNames) {
    const existing = collisions.get(hookNameResult.hookName) ?? [];
    existing.push(hookNameResult);
    collisions.set(hookNameResult.hookName, existing);
  }

  const duplicateGroups = [...collisions.values()].filter(
    (group) => group.length > 1,
  );

  if (duplicateGroups.length === 0) {
    return;
  }

  const details = duplicateGroups
    .map((group) => {
      const operations = group
        .map((entry) => `${entry.method.toUpperCase()} ${entry.path}`)
        .join(", ");
      return `"${group[0]?.hookName}" <= ${operations}`;
    })
    .join("; ");

  throw new Error(`Hook name collision detected: ${details}`);
}
