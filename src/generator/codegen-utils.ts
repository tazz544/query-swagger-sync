import type { RestOperation } from "../openapi/types.js";
import {
  createSchemaContext,
  schemaToTypeScript,
} from "./typegen/schema-to-ts.js";
import {
  getInlineParameterSchema,
  getOperationParameters,
} from "./typegen/spec-context.js";

export function buildPathExpression(
  pathTemplate: string,
  pathParamNames: string[],
  pathParamsAccessor = "pathParams",
): string {
  if (pathParamNames.length === 0) {
    return JSON.stringify(pathTemplate);
  }

  const escaped = pathTemplate.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    return `\${${pathParamsAccessor}.${name}}`;
  });

  return `\`${escaped}\``;
}

export function buildParamsInterface(
  hookName: string,
  suffix: "PathParams" | "QueryParams",
  properties: string[],
): string | undefined {
  if (properties.length === 0) {
    return undefined;
  }

  return `export interface ${hookName}${suffix} {\n${properties.join("\n")}\n}`;
}

export function buildPropertyLines(
  spec: unknown,
  operation: RestOperation,
  location: "path" | "query",
  context: ReturnType<typeof createSchemaContext>,
): string[] {
  const rawParameters = getOperationParameters(
    spec,
    operation.path,
    operation.method,
  );

  return operation.parameters
    .filter((parameter) => parameter.in === location)
    .map((parameter) => {
      const schema =
        getInlineParameterSchema(rawParameters, parameter.name, location) ??
        (parameter.schemaRef ? context.resolveRef(parameter.schemaRef) : undefined);
      const optional = parameter.required ? "" : "?";
      const type = schemaToTypeScript(schema ?? { type: "string" }, context);

      return `  ${parameter.name}${optional}: ${type};`;
    });
}

export function getPathParamNames(operation: RestOperation): string[] {
  return operation.parameters
    .filter((parameter) => parameter.in === "path")
    .map((parameter) => parameter.name);
}
