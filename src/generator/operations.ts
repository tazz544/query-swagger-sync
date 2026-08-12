import type { HttpMethod } from "../openapi/types.js";

const MUTATION_HTTP_METHODS = new Set<HttpMethod>([
  "delete",
  "post",
  "put",
  "patch",
]);

export function isMutationMethod(method: HttpMethod): boolean {
  return MUTATION_HTTP_METHODS.has(method);
}

export function isHookOperation(method: HttpMethod): boolean {
  return method === "get" || isMutationMethod(method);
}
