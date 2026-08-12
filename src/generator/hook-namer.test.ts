import { describe, expect, it } from "vitest";

import { HTTP_METHODS, type RestOperation } from "../openapi/types.js";
import {
  buildHookFileName,
  buildHookName,
  buildOperationHookName,
  buildOperationHookNames,
  detectHookNameCollisions,
  toPascalCase,
} from "./hook-namer.js";
import { mapRouteToTree } from "./route-mapper.js";

describe("toPascalCase", () => {
  it("capitalizes static and param segment names", () => {
    expect(toPascalCase("patient")).toBe("Patient");
    expect(toPascalCase("vitals")).toBe("Vitals");
    expect(toPascalCase("id")).toBe("Id");
    expect(toPascalCase("userId")).toBe("UserId");
  });
});

describe("buildHookName", () => {
  it("builds README example names for GET and POST", () => {
    const segments = mapRouteToTree("/patient/{id}/vitals").segments;

    expect(buildHookName("get", segments)).toBe("useGetPatientByIdVitals");
    expect(buildHookName("post", segments)).toBe("usePostPatientByIdVitals");
  });

  it("prefixes path params with By", () => {
    const segments = mapRouteToTree("/pet/{petId}").segments;

    expect(buildHookName("get", segments)).toBe("useGetPetByPetId");
    expect(buildHookName("post", segments)).toBe("usePostPetByPetId");
  });

  it("prefixes all common HTTP verbs correctly", () => {
    const segments = mapRouteToTree("/health").segments;

    for (const method of HTTP_METHODS) {
      const expectedMethod =
        method.charAt(0).toUpperCase() + method.slice(1);
      expect(buildHookName(method, segments)).toBe(`use${expectedMethod}Health`);
    }
  });

  it("supports multiple path parameters", () => {
    const segments = mapRouteToTree("/users/{userId}/posts/{postId}").segments;

    expect(buildHookName("get", segments)).toBe(
      "useGetUsersByUserIdPostsByPostId",
    );
  });
});

describe("buildHookFileName", () => {
  it("returns a TypeScript file name", () => {
    expect(buildHookFileName("useGetPatientByIdVitals")).toBe(
      "useGetPatientByIdVitals.ts",
    );
  });
});

describe("buildOperationHookName", () => {
  it("derives names from a REST operation", () => {
    const operation: RestOperation = {
      method: "get",
      path: "/patient/{id}/vitals",
      parameters: [],
    };

    expect(buildOperationHookName(operation)).toEqual({
      hookName: "useGetPatientByIdVitals",
      fileName: "useGetPatientByIdVitals.ts",
      method: "get",
      path: "/patient/{id}/vitals",
    });
  });
});

describe("detectHookNameCollisions", () => {
  it("throws when two operations would share a hook name", () => {
    const operations: RestOperation[] = [
      {
        method: "get",
        path: "/patient/{id}/vitals",
        parameters: [],
      },
      {
        method: "get",
        path: "/patient/{id}/vitals",
        operationId: "duplicateGetPatientVitals",
        parameters: [],
      },
    ];

    expect(() => buildOperationHookNames(operations)).toThrow(
      /Hook name collision detected: "useGetPatientByIdVitals"/,
    );
  });

  it("allows distinct operations without collisions", () => {
    const hookNames = buildOperationHookNames([
      {
        method: "get",
        path: "/patient/{id}/vitals",
        parameters: [],
      },
      {
        method: "post",
        path: "/patient/{id}/vitals",
        parameters: [],
      },
    ]);

    expect(hookNames.map((entry) => entry.hookName)).toEqual([
      "useGetPatientByIdVitals",
      "usePostPatientByIdVitals",
    ]);

    expect(() => detectHookNameCollisions(hookNames)).not.toThrow();
  });
});
