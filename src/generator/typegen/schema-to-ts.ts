export interface SchemaContext {
  resolveRef(ref: string): unknown;
}

export function createSchemaContext(spec: unknown): SchemaContext {
  const document = spec as {
    components?: { schemas?: Record<string, unknown> };
    definitions?: Record<string, unknown>;
  };

  const schemas = document.components?.schemas ?? document.definitions ?? {};

  return {
    resolveRef(ref: string): unknown {
      const match = ref.match(/^#\/(?:components\/schemas|definitions)\/(.+)$/);
      if (!match) {
        throw new Error(`Unsupported schema reference: ${ref}`);
      }

      const schemaName = match[1];
      const schema = schemas[schemaName ?? ""];

      if (!schema) {
        throw new Error(`Schema not found for reference: ${ref}`);
      }

      return schema;
    },
  };
}

export function schemaRefToTypeName(ref: string): string {
  const match = ref.match(/^#\/(?:components\/schemas|definitions)\/(.+)$/);
  if (!match?.[1]) {
    throw new Error(`Unsupported schema reference: ${ref}`);
  }

  return match[1];
}

export function schemaToTypeScript(
  schema: unknown,
  context: SchemaContext,
  indent = 0,
): string {
  if (!schema || typeof schema !== "object") {
    return "unknown";
  }

  if ("$ref" in schema && typeof schema.$ref === "string") {
    return schemaRefToTypeName(schema.$ref);
  }

  const typedSchema = schema as {
    type?: string;
    properties?: Record<string, unknown>;
    required?: string[];
    items?: unknown;
    enum?: unknown[];
  };

  if (typedSchema.type === "string") {
    return "string";
  }

  if (typedSchema.type === "number" || typedSchema.type === "integer") {
    return "number";
  }

  if (typedSchema.type === "boolean") {
    return "boolean";
  }

  if (typedSchema.type === "array") {
    return `${schemaToTypeScript(typedSchema.items, context, indent)}[]`;
  }

  if (!typedSchema.properties) {
    return "Record<string, unknown>";
  }

  const required = new Set(typedSchema.required ?? []);
  const propertyLines = Object.entries(typedSchema.properties).map(
    ([name, propertySchema]) => {
      const optional = required.has(name) ? "" : "?";
      const propertyType = schemaToTypeScript(
        propertySchema,
        context,
        indent + 1,
      );
      return `${"  ".repeat(indent + 1)}${name}${optional}: ${propertyType};`;
    },
  );

  return `{\n${propertyLines.join("\n")}\n${"  ".repeat(indent)}}`;
}

export function schemaRefToInterface(
  ref: string,
  context: SchemaContext,
): { name: string; definition: string } {
  const name = schemaRefToTypeName(ref);
  const schema = context.resolveRef(ref);
  const body = schemaToTypeScript(schema, context, 1);

  return {
    name,
    definition: `export interface ${name} ${body}`,
  };
}

export function collectSchemaRefs(refs: Iterable<string | undefined>): string[] {
  const uniqueRefs = new Set<string>();

  for (const ref of refs) {
    if (ref) {
      uniqueRefs.add(ref);
    }
  }

  return [...uniqueRefs].sort();
}
