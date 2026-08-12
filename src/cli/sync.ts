import { loadConfig } from "../config/loadConfig.js";
import { generateSyncFiles } from "../generator/sync-output.js";
import { ingestOpenApiDocument } from "../openapi/ingest.js";
import { assertSafeOutputPath } from "./validate-output-path.js";
import { wipeOutputDir } from "./wipe-output.js";
import { writeGeneratedFiles } from "./write-files.js";

export interface SyncSummary {
  filesWritten: number;
  operationsCount: number;
  outputPath: string;
}

export async function runSync(cwd: string = process.cwd()): Promise<SyncSummary> {
  const config = loadConfig(cwd);
  assertSafeOutputPath(config.outputPath, cwd);

  const { operations, spec } = await ingestOpenApiDocument(config.swaggerUrl);
  const files = generateSyncFiles({
    spec,
    operations,
    config,
    generatedAt: new Date(),
  });

  await wipeOutputDir(config.outputPath);
  await writeGeneratedFiles(config.outputPath, files);

  return {
    filesWritten: files.length,
    operationsCount: operations.length,
    outputPath: config.outputPath,
  };
}
