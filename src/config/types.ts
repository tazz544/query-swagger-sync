export const CONFIG_FILE_NAME = "query-swagger-sync.json";

export interface SyncConfig {
  swaggerUrl: string;
  outputPath: string;
  baseUrl: string;
}

export interface RawSyncConfig {
  swaggerUrl: unknown;
  outputPath: unknown;
  baseUrl: unknown;
}
