import { prependGeneratedBanner } from "../banner.js";
import type { GeneratedBannerOptions } from "../banner.js";
import {
  collectSchemaRefs,
  createSchemaContext,
  schemaRefToInterface,
  schemaRefToTypeName,
} from "../typegen/schema-to-ts.js";

export function generateTypesModule(
  spec: unknown,
  schemaRefs: string[],
  options: GeneratedBannerOptions = {},
): string {
  const context = createSchemaContext(spec);
  const interfaces = collectSchemaRefs(schemaRefs).map((ref) =>
    schemaRefToInterface(ref, context),
  );

  const body = interfaces.map((entry) => entry.definition).join("\n\n");

  return prependGeneratedBanner(`${body}\n`, options);
}

export function getSchemaTypeName(schemaRef?: string): string {
  if (!schemaRef) {
    return "unknown";
  }

  try {
    return schemaRefToTypeName(schemaRef);
  } catch {
    return "unknown";
  }
}

export const getResponseTypeName = getSchemaTypeName;
export const getRequestBodyTypeName = getSchemaTypeName;
