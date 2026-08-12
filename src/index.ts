export const VERSION = "1.0.0";

export {
  CONFIG_FILE_NAME,
  loadConfig,
  type RawSyncConfig,
  type SyncConfig,
} from "./config/index.js";
export {
  HTTP_METHODS,
  ingestOpenApi,
  ingestOpenApiDocument,
  mapSpecToRestOperations,
  normalizePath,
  type HttpMethod,
  type OperationParameter,
  type ParameterLocation,
  type RestOperation,
} from "./openapi/index.js";
export {
  buildHookFileName,
  buildHookName,
  buildOperationHookName,
  buildOperationHookNames,
  createGeneratedBanner,
  detectHookNameCollisions,
  generateGetHook,
  generateGetHooks,
  generateMutationHook,
  generateMutationHooks,
  generateSyncFiles,
  mapOperationToRoute,
  mapRouteToTree,
  prependGeneratedBanner,
  toPascalCase,
  type GeneratedBannerOptions,
  type GeneratedFile,
  type GenerateGetHooksInput,
  type GenerateMutationHooksInput,
  type GenerateSyncFilesInput,
  type HookNameResult,
  type OperationHookName,
  type OperationRouteMapping,
  type RouteMapping,
  type RouteSegment,
  type RouteSegmentKind,
} from "./generator/index.js";
export { runSync, type SyncSummary } from "./cli/sync.js";
