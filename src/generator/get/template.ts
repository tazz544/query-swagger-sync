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
import { getResponseTypeName } from "./types-module.js";

export function generateGetHookFile(input: {
  spec: unknown;
  operation: RestOperation;
  route: OperationRouteMapping;
  hookName: OperationHookName;
  options?: GeneratedBannerOptions;
}): string {
  const { spec, operation, route, hookName, options } = input;
  const context = createSchemaContext(spec);
  const responseType = getResponseTypeName(operation.responseSchemaRef);
  const pathParamLines = buildPropertyLines(spec, operation, "path", context);
  const queryParamLines = buildPropertyLines(spec, operation, "query", context);
  const pathExpression = buildPathExpression(
    operation.path,
    getPathParamNames(operation),
  );

  const pathParamsInterface = buildParamsInterface(
    hookName.hookName,
    "PathParams",
    pathParamLines,
  );
  const queryParamsInterface = buildParamsInterface(
    hookName.hookName,
    "QueryParams",
    queryParamLines,
  );

  const clientImport = relativeImport(route.dirPath, "_client.ts");
  const typesImport = relativeImport(route.dirPath, "_types.ts");

  const functionParams: string[] = [];
  const queryKeyParts = [`'${operation.method}'`, JSON.stringify(operation.path)];

  if (pathParamsInterface) {
    functionParams.push(`pathParams: ${hookName.hookName}PathParams`);
    queryKeyParts.push("pathParams");
  }

  if (queryParamsInterface) {
    functionParams.push(`queryParams?: ${hookName.hookName}QueryParams`);
    queryKeyParts.push("queryParams");
  }

  functionParams.push(
    `options?: Omit<UseQueryOptions<${responseType}, Error>, "queryKey" | "queryFn">`,
  );

  const axiosConfig =
    queryParamLines.length > 0 ? ", { params: queryParams }" : "";

  const interfaces = [pathParamsInterface, queryParamsInterface]
    .filter(Boolean)
    .join("\n\n");

  const body = `import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { apiClient } from "${clientImport}";
import type { ${responseType} } from "${typesImport}";

${interfaces ? `${interfaces}\n\n` : ""}export function ${hookName.hookName}(
  ${functionParams.join(",\n  ")},
) {
  return useQuery({
    queryKey: [${queryKeyParts.join(", ")}],
    queryFn: async () => {
      const response = await apiClient.get<${responseType}>(${pathExpression}${axiosConfig});
      return response.data;
    },
    ...options,
  });
}
`;

  return prependGeneratedBanner(body, options);
}
