import { describe, expect, it } from "vitest";

import type { RestOperation } from "../openapi/types.js";
import { mapOperationToRoute, mapRouteToTree } from "./route-mapper.js";

describe("mapRouteToTree", () => {
  it("maps the README example path to patient/:id/vitals", () => {
    const mapping = mapRouteToTree("/patient/{id}/vitals");

    expect(mapping.dirPath).toBe("patient/:id/vitals");
    expect(mapping.segments).toEqual([
      {
        kind: "static",
        name: "patient",
        directoryName: "patient",
      },
      {
        kind: "param",
        name: "id",
        directoryName: ":id",
      },
      {
        kind: "static",
        name: "vitals",
        directoryName: "vitals",
      },
    ]);
  });

  it("lowercases static segments", () => {
    const mapping = mapRouteToTree("/Patient/{id}/Vitals");

    expect(mapping.dirPath).toBe("patient/:id/vitals");
  });

  it("handles root path", () => {
    const mapping = mapRouteToTree("/");

    expect(mapping.dirPath).toBe("");
    expect(mapping.segments).toEqual([]);
  });

  it("removes trailing slashes and collapses duplicate slashes", () => {
    expect(mapRouteToTree("/patient//vitals/").dirPath).toBe("patient/vitals");
  });

  it("supports multiple path parameters", () => {
    const mapping = mapRouteToTree("/users/{userId}/posts/{postId}");

    expect(mapping.dirPath).toBe("users/:userId/posts/:postId");
    expect(mapping.segments.filter((segment) => segment.kind === "param")).toHaveLength(
      2,
    );
  });
});

describe("mapOperationToRoute", () => {
  const baseOperation: RestOperation = {
    method: "get",
    path: "/patient/{id}/vitals",
    parameters: [],
  };

  it("maps GET and POST on the same path to the same directory", () => {
    const getMapping = mapOperationToRoute(baseOperation);
    const postMapping = mapOperationToRoute({
      ...baseOperation,
      method: "post",
    });

    expect(getMapping.dirPath).toBe("patient/:id/vitals");
    expect(postMapping.dirPath).toBe(getMapping.dirPath);
    expect(getMapping.method).toBe("get");
    expect(postMapping.method).toBe("post");
  });

  it("includes the original operation path", () => {
    const mapping = mapOperationToRoute(baseOperation);

    expect(mapping.path).toBe("/patient/{id}/vitals");
  });
});
