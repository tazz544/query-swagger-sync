import type { SyncConfig } from "../config/types.js";
import type { RestOperation } from "../openapi/types.js";
import type { GeneratedBannerOptions } from "./banner.js";
import { generateGetHooks } from "./get/generateGetHooks.js";
import { buildOperationHookNames } from "./hook-namer.js";
import { generateMutationHooks } from "./mutation/generateMutationHooks.js";
import { isHookOperation } from "./operations.js";
import type { GeneratedFile } from "./paths.js";
import { generateSharedModuleFiles } from "./shared-modules.js";

export interface GenerateSyncFilesInput {
  spec: unknown;
  operations: RestOperation[];
  config: Pick<SyncConfig, "baseUrl">;
  generatedAt?: Date;
}

export function generateSyncFiles(
  input: GenerateSyncFilesInput,
): GeneratedFile[] {
  const bannerOptions: GeneratedBannerOptions = {
    generatedAt: input.generatedAt,
  };
  const hookOperations = input.operations.filter((operation) =>
    isHookOperation(operation.method),
  );

  if (hookOperations.length === 0) {
    return [];
  }

  buildOperationHookNames(hookOperations);

  return [
    ...generateSharedModuleFiles({
      spec: input.spec,
      operations: hookOperations,
      config: input.config,
      options: bannerOptions,
    }),
    ...generateGetHooks({
      spec: input.spec,
      operations: input.operations,
      config: input.config,
      generatedAt: input.generatedAt,
      includeSharedModules: false,
      skipHookNameValidation: true,
    }),
    ...generateMutationHooks({
      spec: input.spec,
      operations: input.operations,
      generatedAt: input.generatedAt,
      skipHookNameValidation: true,
    }),
  ];
}
