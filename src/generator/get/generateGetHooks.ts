import type { SyncConfig } from "../../config/types.js";
import type { RestOperation } from "../../openapi/types.js";
import type { GeneratedBannerOptions } from "../banner.js";
import {
  buildOperationHookName,
  buildOperationHookNames,
} from "../hook-namer.js";
import { buildHookRelativePath, type GeneratedFile } from "../paths.js";
import { mapOperationToRoute } from "../route-mapper.js";
import { generateSharedModuleFiles } from "../shared-modules.js";
import { generateGetHookFile } from "./template.js";

export interface GenerateGetHooksInput {
  spec: unknown;
  operations: RestOperation[];
  config: Pick<SyncConfig, "baseUrl">;
  generatedAt?: Date;
  includeSharedModules?: boolean;
  skipHookNameValidation?: boolean;
}

export function generateGetHooks(input: GenerateGetHooksInput): GeneratedFile[] {
  const bannerOptions: GeneratedBannerOptions = {
    generatedAt: input.generatedAt,
  };
  const includeSharedModules = input.includeSharedModules ?? true;
  const getOperations = input.operations.filter(
    (operation) => operation.method === "get",
  );

  if (getOperations.length === 0) {
    return [];
  }

  if (!input.skipHookNameValidation) {
    buildOperationHookNames(getOperations);
  }

  const files: GeneratedFile[] = includeSharedModules
    ? generateSharedModuleFiles({
        spec: input.spec,
        operations: getOperations,
        config: input.config,
        options: bannerOptions,
      })
    : [];

  for (const operation of getOperations) {
    const route = mapOperationToRoute(operation);
    const hookName = buildOperationHookName(operation);

    files.push({
      relativePath: buildHookRelativePath(route, hookName),
      content: generateGetHookFile({
        spec: input.spec,
        operation,
        route,
        hookName,
        options: bannerOptions,
      }),
    });
  }

  return files;
}

export function generateGetHook(
  spec: unknown,
  operation: RestOperation,
  options?: GeneratedBannerOptions,
): GeneratedFile {
  if (operation.method !== "get") {
    throw new Error(
      `Expected GET operation, received ${operation.method.toUpperCase()} ${operation.path}`,
    );
  }

  const route = mapOperationToRoute(operation);
  const hookName = buildOperationHookName(operation);

  return {
    relativePath: buildHookRelativePath(route, hookName),
    content: generateGetHookFile({
      spec,
      operation,
      route,
      hookName,
      options,
    }),
  };
}
