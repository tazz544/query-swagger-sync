import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { mapSpecToRestOperations } from "../../openapi/map-operations.js";
import { generateMutationHooks } from "./generateMutationHooks.js";

const fixturesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../openapi/fixtures",
);

function loadFixture(name: string): unknown {
  return JSON.parse(readFileSync(path.join(fixturesDir, name), "utf8"));
}

describe("generateMutationHooks", () => {
  it("generates POST hook beside GET hook for the README example path", () => {
    const spec = loadFixture("openapi3.json");
    const operations = mapSpecToRestOperations(spec);
    const files = generateMutationHooks({
      spec,
      operations,
      generatedAt: new Date("2026-08-12T09:00:00.000Z"),
    });

    expect(files.map((file) => file.relativePath)).toEqual([
      "patient/:id/vitals/usePostPatientByIdVitals.ts",
    ]);

    const hookFile = files[0]?.content ?? "";

    expect(hookFile).toContain("useMutation");
    expect(hookFile).toContain("usePostPatientByIdVitalsVariables");
    expect(hookFile).toContain("body: VitalsInput");
    expect(hookFile).toContain("apiClient.post<Vitals>");
  });
});
