import path from "node:path";

import SwaggerParser from "@apidevtools/swagger-parser";

import { mapSpecToRestOperations } from "./map-operations.js";
import type { RestOperation } from "./types.js";

type ParseInput = Parameters<typeof SwaggerParser.parse>[0];

async function loadOpenApiDocument(swaggerUrl: string): Promise<unknown> {
  if (/^https?:\/\//i.test(swaggerUrl)) {
    const response = await fetch(swaggerUrl);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    const document = (await response.json()) as Record<string, unknown>;
    return SwaggerParser.parse(document as unknown as ParseInput);
  }

  return SwaggerParser.parse(path.resolve(swaggerUrl));
}

export async function ingestOpenApiDocument(
  swaggerUrl: string,
): Promise<{ operations: RestOperation[]; spec: unknown }> {
  try {
    const spec = await loadOpenApiDocument(swaggerUrl);

    return {
      spec,
      operations: mapSpecToRestOperations(spec),
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to ingest OpenAPI document from ${swaggerUrl}: ${reason}`,
    );
  }
}

export async function ingestOpenApi(
  swaggerUrl: string,
): Promise<RestOperation[]> {
  const { operations } = await ingestOpenApiDocument(swaggerUrl);
  return operations;
}
