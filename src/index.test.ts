import { describe, expect, it } from "vitest";
import { VERSION } from "./index.js";

describe("query-swagger-sync", () => {
  it("exports a version constant", () => {
    expect(VERSION).toBe("1.0.0");
  });
});
