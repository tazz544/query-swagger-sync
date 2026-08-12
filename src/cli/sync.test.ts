import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { CONFIG_FILE_NAME } from "../config/types.js";
import { runSync } from "./sync.js";

const fixturesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../openapi/fixtures",
);

describe("runSync", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const tempDir of tempDirs.splice(0)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  function createProject(): { projectRoot: string; outputPath: string } {
    const projectRoot = mkdtempSync(path.join(os.tmpdir(), "qss-sync-"));
    tempDirs.push(projectRoot);

    const swaggerPath = path.join(projectRoot, "swagger.json");
    const outputPath = path.join(projectRoot, "generated");

    cpSync(path.join(fixturesDir, "openapi3.json"), swaggerPath);
    writeFileSync(
      path.join(projectRoot, CONFIG_FILE_NAME),
      JSON.stringify({
        swaggerUrl: swaggerPath,
        outputPath,
        baseUrl: "https://api.example.com",
      }),
      "utf8",
    );

    return { projectRoot, outputPath };
  }

  it("writes the expected generated file tree", async () => {
    const { projectRoot, outputPath } = createProject();

    const summary = await runSync(projectRoot);

    expect(summary.filesWritten).toBe(4);
    expect(readFileSync(path.join(outputPath, "_client.ts"), "utf8")).toContain(
      "axios.create",
    );
    expect(
      readFileSync(
        path.join(outputPath, "patient/:id/vitals/useGetPatientByIdVitals.ts"),
        "utf8",
      ),
    ).toContain("useQuery");
    expect(
      readFileSync(
        path.join(outputPath, "patient/:id/vitals/usePostPatientByIdVitals.ts"),
        "utf8",
      ),
    ).toContain("useMutation");
  });

  it("removes stale files on a second sync run", async () => {
    const { projectRoot, outputPath } = createProject();

    await runSync(projectRoot);

    const staleFile = path.join(outputPath, "stale.txt");
    writeFileSync(staleFile, "stale", "utf8");
    expect(readFileSync(staleFile, "utf8")).toBe("stale");

    await runSync(projectRoot);

    expect(() => readFileSync(staleFile, "utf8")).toThrow();
  });

  it("throws for unsafe outputPath configuration", async () => {
    const projectRoot = mkdtempSync(path.join(os.tmpdir(), "qss-sync-"));
    tempDirs.push(projectRoot);

    writeFileSync(
      path.join(projectRoot, CONFIG_FILE_NAME),
      JSON.stringify({
        swaggerUrl: path.join(fixturesDir, "openapi3.json"),
        outputPath: projectRoot,
        baseUrl: "https://api.example.com",
      }),
      "utf8",
    );

    await expect(runSync(projectRoot)).rejects.toThrow(
      /Refusing to wipe project root as outputPath/,
    );
  });
});
