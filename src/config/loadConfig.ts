import { readFileSync } from "node:fs";
import path from "node:path";

import { CONFIG_FILE_NAME, type RawSyncConfig, type SyncConfig } from "./types.js";

function requireString(
  config: RawSyncConfig,
  field: keyof RawSyncConfig,
): string {
  const value = config[field];

  if (typeof value !== "string") {
    throw new Error(
      `Config field "${field}" must be a string, received ${typeof value}.`,
    );
  }

  if (value.trim() === "") {
    throw new Error(`Config field "${field}" must be a non-empty string.`);
  }

  return value;
}

export function loadConfig(cwd: string = process.cwd()): SyncConfig {
  const configPath = path.join(cwd, CONFIG_FILE_NAME);

  let rawContents: string;

  try {
    rawContents = readFileSync(configPath, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to read config file at ${configPath}: ${message}`,
    );
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(rawContents);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON in config file at ${configPath}: ${message}`);
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(
      `Config file at ${configPath} must contain a JSON object.`,
    );
  }

  const config = parsed as RawSyncConfig;

  return {
    swaggerUrl: requireString(config, "swaggerUrl"),
    outputPath: path.resolve(cwd, requireString(config, "outputPath")),
    baseUrl: requireString(config, "baseUrl"),
  };
}
