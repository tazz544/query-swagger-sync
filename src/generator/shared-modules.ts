import type { SyncConfig } from "../config/types.js";
import type { RestOperation } from "../openapi/types.js";
import type { GeneratedBannerOptions } from "./banner.js";
import { generateClientModule } from "./get/client-module.js";
import type { GeneratedFile } from "./paths.js";
import { generateTypesModule } from "./get/types-module.js";
import { collectSchemaRefs } from "./typegen/schema-to-ts.js";

export function collectOperationSchemaRefs(
  operations: RestOperation[],
): string[] {
  return collectSchemaRefs(
    operations.flatMap((operation) => [
      operation.responseSchemaRef,
      operation.requestBodySchemaRef,
    ]),
  );
}

export function generateSharedModuleFiles(input: {
  spec: unknown;
  operations: RestOperation[];
  config: Pick<SyncConfig, "baseUrl">;
  options?: GeneratedBannerOptions;
}): GeneratedFile[] {
  return [
    {
      relativePath: "_client.ts",
      content: generateClientModule(input.config.baseUrl, input.options),
    },
    {
      relativePath: "_types.ts",
      content: generateTypesModule(
        input.spec,
        collectOperationSchemaRefs(input.operations),
        input.options,
      ),
    },
  ];
}
