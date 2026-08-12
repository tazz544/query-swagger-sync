import type { HttpMethod } from "../../openapi/types.js";

interface OpenApiParameter {
  name?: string;
  in?: string;
  required?: boolean;
  schema?: unknown;
  type?: string;
}

export function getRawOperation(
  spec: unknown,
  path: string,
  method: HttpMethod,
): Record<string, unknown> | undefined {
  const document = spec as {
    paths?: Record<string, Record<string, unknown>>;
  };

  const pathItem = document.paths?.[path];
  const operation = pathItem?.[method];

  if (!operation || typeof operation !== "object") {
    return undefined;
  }

  return operation as Record<string, unknown>;
}

export function getOperationParameters(
  spec: unknown,
  path: string,
  method: HttpMethod,
): OpenApiParameter[] {
  const operation = getRawOperation(spec, path, method);
  const parameters = operation?.parameters;

  if (!Array.isArray(parameters)) {
    return [];
  }

  return parameters.filter(
    (parameter): parameter is OpenApiParameter =>
      Boolean(parameter) && typeof parameter === "object",
  );
}

export function getInlineParameterSchema(
  rawParameters: OpenApiParameter[],
  name: string,
  location: string,
): unknown {
  const parameter = rawParameters.find(
    (entry) => entry.name === name && entry.in === location,
  );

  if (!parameter) {
    return undefined;
  }

  if (parameter.schema) {
    return parameter.schema;
  }

  if (parameter.type) {
    return { type: parameter.type };
  }

  return undefined;
}
