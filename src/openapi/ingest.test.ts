import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import { ingestOpenApi } from "./ingest.js";
import { mapSpecToRestOperations } from "./map-operations.js";
import type { RestOperation } from "./types.js";

const fixturesDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "fixtures",
);

function loadFixture(name: string): unknown {
  return JSON.parse(readFileSync(path.join(fixturesDir, name), "utf8"));
}

function normalizeOperations(
  operations: RestOperation[],
): Array<Record<string, unknown>> {
  return operations.map((operation) => ({
    method: operation.method,
    path: operation.path,
    operationId: operation.operationId,
    parameters: operation.parameters,
    requestBodySchemaRef: operation.requestBodySchemaRef,
    responseSchemaRef: operation.responseSchemaRef,
  }));
}

describe("mapSpecToRestOperations", () => {
  it("maps Swagger 2.0 and OpenAPI 3.x fixtures to the same operation shape", () => {
    const swagger2Operations = normalizeOperations(
      mapSpecToRestOperations(loadFixture("swagger2.json")),
    );
    const openapi3Operations = normalizeOperations(
      mapSpecToRestOperations(loadFixture("openapi3.json")),
    );

    expect(swagger2Operations).toEqual([
      {
        method: "get",
        path: "/patient/{id}/vitals",
        operationId: "getPatientVitals",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schemaRef: undefined,
          },
        ],
        requestBodySchemaRef: undefined,
        responseSchemaRef: "#/definitions/Vitals",
      },
      {
        method: "post",
        path: "/patient/{id}/vitals",
        operationId: "createPatientVitals",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schemaRef: undefined,
          },
          {
            name: "body",
            in: "body",
            required: true,
            schemaRef: "#/definitions/VitalsInput",
          },
        ],
        requestBodySchemaRef: "#/definitions/VitalsInput",
        responseSchemaRef: "#/definitions/Vitals",
      },
    ]);

    expect(openapi3Operations).toEqual([
      {
        method: "get",
        path: "/patient/{id}/vitals",
        operationId: "getPatientVitals",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schemaRef: undefined,
          },
        ],
        requestBodySchemaRef: undefined,
        responseSchemaRef: "#/components/schemas/Vitals",
      },
      {
        method: "post",
        path: "/patient/{id}/vitals",
        operationId: "createPatientVitals",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schemaRef: undefined,
          },
        ],
        requestBodySchemaRef: "#/components/schemas/VitalsInput",
        responseSchemaRef: "#/components/schemas/Vitals",
      },
    ]);
  });

  it("includes multiple methods on a shared path", () => {
    const operations = mapSpecToRestOperations(loadFixture("openapi3.json"));

    expect(operations.map((operation) => operation.method)).toEqual([
      "get",
      "post",
    ]);
    expect(new Set(operations.map((operation) => operation.path)).size).toBe(1);
  });
});

describe("ingestOpenApi", () => {
  let server: Server | undefined;

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((error) => {
          if (error) {
            reject(error);
            return;
          }

          resolve();
        });
      });
      server = undefined;
    }
  });

  it("ingests a local OpenAPI file path", async () => {
    const operations = await ingestOpenApi(
      path.join(fixturesDir, "openapi3.json"),
    );

    expect(operations).toHaveLength(2);
    expect(operations[0]?.method).toBe("get");
    expect(operations[0]?.path).toBe("/patient/{id}/vitals");
  });

  it("ingests a Swagger 2.0 local file path", async () => {
    const operations = await ingestOpenApi(
      path.join(fixturesDir, "swagger2.json"),
    );

    expect(operations).toHaveLength(2);
    expect(operations[1]?.method).toBe("post");
    expect(operations[1]?.requestBodySchemaRef).toBe("#/definitions/VitalsInput");
  });

  it("ingests an HTTP(S) swagger URL", async () => {
    const fixtureContents = readFileSync(
      path.join(fixturesDir, "openapi3.json"),
      "utf8",
    );

    server = createServer((_request, response) => {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(fixtureContents);
    });

    await new Promise<void>((resolve) => {
      server?.listen(0, "127.0.0.1", () => resolve());
    });

    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("Failed to start HTTP test server.");
    }

    const operations = await ingestOpenApi(
      `http://127.0.0.1:${address.port}/openapi3.json`,
    );

    expect(operations).toHaveLength(2);
    expect(operations[0]?.operationId).toBe("getPatientVitals");
  });

  it("throws a clear error when the source cannot be read", async () => {
    await expect(
      ingestOpenApi(path.join(fixturesDir, "missing.json")),
    ).rejects.toThrow(
      /Failed to ingest OpenAPI document from .+missing\.json:/,
    );
  });

  it("throws a clear error when the document version is unsupported", () => {
    expect(() =>
      mapSpecToRestOperations({ swagger: "1.0", paths: {} }),
    ).toThrow(/Unsupported OpenAPI document version/);
  });
});
