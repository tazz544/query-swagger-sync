import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { loadConfig } from "./loadConfig.js";
import { CONFIG_FILE_NAME } from "./types.js";

describe("loadConfig", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const tempDir of tempDirs.splice(0)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  function createTempProject(configContents: string): string {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "qss-config-"));
    tempDirs.push(tempDir);
    writeFileSync(path.join(tempDir, CONFIG_FILE_NAME), configContents, "utf8");
    return tempDir;
  }

  it("loads a valid config and resolves outputPath to an absolute path", () => {
    const projectRoot = createTempProject(
      JSON.stringify({
        swaggerUrl: "https://api.example.com/swagger.json",
        outputPath: "./src/generated/queries",
        baseUrl: "https://api.example.com",
      }),
    );

    const config = loadConfig(projectRoot);

    expect(config).toEqual({
      swaggerUrl: "https://api.example.com/swagger.json",
      outputPath: path.resolve(projectRoot, "./src/generated/queries"),
      baseUrl: "https://api.example.com",
    });
  });

  it("throws when the config file is missing", () => {
    const projectRoot = mkdtempSync(path.join(os.tmpdir(), "qss-config-"));
    tempDirs.push(projectRoot);

    expect(() => loadConfig(projectRoot)).toThrow(
      /Failed to read config file at .+query-swagger-sync\.json/,
    );
  });

  it("throws when the config file contains invalid JSON", () => {
    const projectRoot = createTempProject("{ not-json");

    expect(() => loadConfig(projectRoot)).toThrow(
      /Invalid JSON in config file at .+query-swagger-sync\.json/,
    );
  });

  it("throws when a required field has the wrong type", () => {
    const projectRoot = createTempProject(
      JSON.stringify({
        swaggerUrl: "https://api.example.com/swagger.json",
        outputPath: 123,
        baseUrl: "https://api.example.com",
      }),
    );

    expect(() => loadConfig(projectRoot)).toThrow(
      'Config field "outputPath" must be a string, received number.',
    );
  });

  it("throws when a required field is missing", () => {
    const projectRoot = createTempProject(
      JSON.stringify({
        swaggerUrl: "https://api.example.com/swagger.json",
        outputPath: "./src/generated/queries",
      }),
    );

    expect(() => loadConfig(projectRoot)).toThrow(
      'Config field "baseUrl" must be a string, received undefined.',
    );
  });

  it("throws when the config root is not a JSON object", () => {
    const projectRoot = createTempProject("[]");

    expect(() => loadConfig(projectRoot)).toThrow(
      /must contain a JSON object/,
    );
  });
});
