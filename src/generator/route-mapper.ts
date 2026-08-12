import { normalizePath } from "../openapi/map-operations.js";
import type { RestOperation } from "../openapi/types.js";
import type {
  OperationRouteMapping,
  RouteMapping,
  RouteSegment,
} from "./types.js";

const PATH_PARAM_PATTERN = /^\{([^}]+)\}$/;

function parseSegment(rawSegment: string): RouteSegment {
  const paramMatch = PATH_PARAM_PATTERN.exec(rawSegment);

  if (paramMatch) {
    const name = paramMatch[1] ?? rawSegment;
    return {
      kind: "param",
      name,
      directoryName: `:${name}`,
    };
  }

  return {
    kind: "static",
    name: rawSegment.toLowerCase(),
    directoryName: rawSegment.toLowerCase(),
  };
}

export function mapRouteToTree(pathTemplate: string): RouteMapping {
  const normalizedPath = normalizePath(pathTemplate);
  const rawSegments =
    normalizedPath === "/"
      ? []
      : normalizedPath.slice(1).split("/").filter(Boolean);

  const segments = rawSegments.map(parseSegment);
  const dirPath = segments.map((segment) => segment.directoryName).join("/");

  return {
    dirPath,
    segments,
  };
}

export function mapOperationToRoute(
  operation: RestOperation,
): OperationRouteMapping {
  const mapping = mapRouteToTree(operation.path);

  return {
    ...mapping,
    method: operation.method,
    path: operation.path,
  };
}
