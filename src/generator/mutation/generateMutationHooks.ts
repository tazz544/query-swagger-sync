import type { RestOperation } from "../../openapi/types.js";
import type { GeneratedBannerOptions } from "../banner.js";
import {
  buildOperationHookName,
  buildOperationHookNames,
} from "../hook-namer.js";
import { isMutationMethod } from "../operations.js";
import { buildHookRelativePath, type GeneratedFile } from "../paths.js";
import { mapOperationToRoute } from "../route-mapper.js";
import { generateMutationHookFile } from "./template.js";

export interface GenerateMutationHooksInput {
  spec: unknown;
  operations: RestOperation[];
  generatedAt?: Date;
  skipHookNameValidation?: boolean;
}

export function generateMutationHooks(
  input: GenerateMutationHooksInput,
): GeneratedFile[] {
  const bannerOptions: GeneratedBannerOptions = {
    generatedAt: input.generatedAt,
  };
  const mutationOperations = input.operations.filter((operation) =>
    isMutationMethod(operation.method),
  );

  if (mutationOperations.length === 0) {
    return [];
  }

  if (!input.skipHookNameValidation) {
    buildOperationHookNames(mutationOperations);
  }

  return mutationOperations.map((operation) => {
    const route = mapOperationToRoute(operation);
    const hookName = buildOperationHookName(operation);

    return {
      relativePath: buildHookRelativePath(route, hookName),
      content: generateMutationHookFile({
        spec: input.spec,
        operation,
        route,
        hookName,
        options: bannerOptions,
      }),
    };
  });
}

export function generateMutationHook(
  spec: unknown,
  operation: RestOperation,
  options?: GeneratedBannerOptions,
): GeneratedFile {
  if (!isMutationMethod(operation.method)) {
    throw new Error(
      `Expected mutation operation, received ${operation.method.toUpperCase()} ${operation.path}`,
    );
  }

  const route = mapOperationToRoute(operation);
  const hookName = buildOperationHookName(operation);

  return {
    relativePath: buildHookRelativePath(route, hookName),
    content: generateMutationHookFile({
      spec,
      operation,
      route,
      hookName,
      options,
    }),
  };
}
