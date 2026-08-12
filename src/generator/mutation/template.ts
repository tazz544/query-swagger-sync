import type { RestOperation } from "../../openapi/types.js";
import { prependGeneratedBanner } from "../banner.js";
import type { GeneratedBannerOptions } from "../banner.js";
import {
  buildParamsInterface,
  buildPathExpression,
  buildPropertyLines,
  getPathParamNames,
} from "../codegen-utils.js";
import type { OperationHookName } from "../hook-namer.js";
import { relativeImport } from "../paths.js";
import type { OperationRouteMapping } from "../types.js";
import { createSchemaContext } from "../typegen/schema-to-ts.js";
import {
  getRequestBodyTypeName,
  getResponseTypeName,
} from "../get/types-module.js";

export function generateMutationHookFile(input: {
  spec: unknown;
  operation: RestOperation;
  route: OperationRouteMapping;
  hookName: OperationHookName;
  options?: GeneratedBannerOptions;
}): string {
  const { spec, operation, route, hookName, options } = input;
  const context = createSchemaContext(spec);
  const responseType = getResponseTypeName(operation.responseSchemaRef);
  const requestBodyType = getRequestBodyTypeName(operation.requestBodySchemaRef);
  const pathParamLines = buildPropertyLines(spec, operation, "path", context);
  const hasRequestBody = operation.requestBodySchemaRef !== undefined;
  const pathExpression = buildPathExpression(
    operation.path,
    getPathParamNames(operation),
    "variables.pathParams",
  );

  const pathParamsInterface = buildParamsInterface(
    hookName.hookName,
    "PathParams",
    pathParamLines,
  );

  const variableProperties: string[] = [];

  if (pathParamsInterface) {
    variableProperties.push(
      `  pathParams: ${hookName.hookName}PathParams;`,
    );
  }

  if (hasRequestBody) {
    variableProperties.push(`  body: ${requestBodyType};`);
  }

  const variablesInterface =
    variableProperties.length > 0
      ? `export interface ${hookName.hookName}Variables {\n${variableProperties.join("\n")}\n}`
      : undefined;

  const clientImport = relativeImport(route.dirPath, "_client.ts");
  const typesImport = relativeImport(route.dirPath, "_types.ts");
  const typeImports = [responseType, ...(hasRequestBody ? [requestBodyType] : [])]
    .filter((typeName, index, array) => array.indexOf(typeName) === index)
    .join(", ");

  const mutationVariablesType =
    variablesInterface !== undefined
      ? `${hookName.hookName}Variables`
      : "void";

  const mutationFnSignature =
    variablesInterface !== undefined ? "async (variables) =>" : "async () =>";

  const axiosArgs = hasRequestBody
    ? `${pathExpression}, variables.body`
    : pathExpression;

  const interfaces = [pathParamsInterface, variablesInterface]
    .filter(Boolean)
    .join("\n\n");

  const body = `import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import { apiClient } from "${clientImport}";
import type { ${typeImports} } from "${typesImport}";

${interfaces ? `${interfaces}\n\n` : ""}export function ${hookName.hookName}(
  options?: UseMutationOptions<${responseType}, Error, ${mutationVariablesType}>,
) {
  return useMutation({
    mutationFn: ${mutationFnSignature} {
      const response = await apiClient.${operation.method}<${responseType}>(${axiosArgs});
      return response.data;
    },
    ...options,
  });
}
`;

  return prependGeneratedBanner(body, options);
}
