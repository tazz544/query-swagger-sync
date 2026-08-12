import type {
  HttpMethod,
  OperationParameter,
  ParameterLocation,
  RestOperation,
} from "./types.js";
import { HTTP_METHODS } from "./types.js";

interface JsonSchemaRef {
  $ref?: string;
}

function getSchemaRef(schema: unknown): string | undefined {
  if (!schema || typeof schema !== "object") {
    return undefined;
  }

  const ref = (schema as JsonSchemaRef).$ref;
  return typeof ref === "string" ? ref : undefined;
}

export function normalizePath(pathTemplate: string): string {
  const withLeadingSlash = pathTemplate.startsWith("/")
    ? pathTemplate
    : `/${pathTemplate}`;

  if (withLeadingSlash.length > 1 && withLeadingSlash.endsWith("/")) {
    return withLeadingSlash.slice(0, -1);
  }

  return withLeadingSlash;
}

function getSuccessResponseSchemaRef(
  responses: Record<string, unknown> | undefined,
  openApi3: boolean,
): string | undefined {
  if (!responses) {
    return undefined;
  }

  const preferredStatusCodes = ["200", "201", "202", "204"];

  for (const statusCode of preferredStatusCodes) {
    const response = responses[statusCode];
    if (!response || typeof response !== "object") {
      continue;
    }

    if (openApi3) {
      const content = (response as { content?: Record<string, { schema?: unknown }> })
        .content;

      if (content) {
        const mediaType =
          content["application/json"] ?? Object.values(content)[0];
        const schemaRef = getSchemaRef(mediaType?.schema);
        if (schemaRef) {
          return schemaRef;
        }
      }
    } else {
      const schemaRef = getSchemaRef(
        (response as { schema?: unknown }).schema,
      );
      if (schemaRef) {
        return schemaRef;
      }
    }
  }

  return undefined;
}

function mapSwagger2Parameters(
  parameters: unknown[] | undefined,
): {
  parameters: OperationParameter[];
  requestBodySchemaRef?: string;
} {
  const mappedParameters: OperationParameter[] = [];
  let requestBodySchemaRef: string | undefined;

  for (const parameter of parameters ?? []) {
    if (!parameter || typeof parameter !== "object") {
      continue;
    }

    const param = parameter as {
      name?: string;
      in?: string;
      required?: boolean;
      schema?: unknown;
    };

    if (typeof param.name !== "string" || typeof param.in !== "string") {
      continue;
    }

    if (param.in === "body") {
      requestBodySchemaRef = getSchemaRef(param.schema);
      mappedParameters.push({
        name: param.name,
        in: "body",
        required: Boolean(param.required),
        schemaRef: requestBodySchemaRef,
      });
      continue;
    }

    mappedParameters.push({
      name: param.name,
      in: param.in as ParameterLocation,
      required: Boolean(param.required),
      schemaRef: getSchemaRef(param.schema),
    });
  }

  return { parameters: mappedParameters, requestBodySchemaRef };
}

function mapOpenApi3Parameters(
  parameters: unknown[] | undefined,
  requestBody: unknown,
): {
  parameters: OperationParameter[];
  requestBodySchemaRef?: string;
} {
  const mappedParameters: OperationParameter[] = [];

  for (const parameter of parameters ?? []) {
    if (!parameter || typeof parameter !== "object") {
      continue;
    }

    const param = parameter as {
      name?: string;
      in?: string;
      required?: boolean;
      schema?: unknown;
    };

    if (typeof param.name !== "string" || typeof param.in !== "string") {
      continue;
    }

    mappedParameters.push({
      name: param.name,
      in: param.in as ParameterLocation,
      required: Boolean(param.required),
      schemaRef: getSchemaRef(param.schema),
    });
  }

  let requestBodySchemaRef: string | undefined;

  if (requestBody && typeof requestBody === "object") {
    const content = (requestBody as { content?: Record<string, { schema?: unknown }> })
      .content;

    if (content) {
      const mediaType =
        content["application/json"] ?? Object.values(content)[0];
      requestBodySchemaRef = getSchemaRef(mediaType?.schema);
    }
  }

  return { parameters: mappedParameters, requestBodySchemaRef };
}

function mapOperation(
  pathTemplate: string,
  method: HttpMethod,
  operation: unknown,
  openApi3: boolean,
): RestOperation | undefined {
  if (!operation || typeof operation !== "object") {
    return undefined;
  }

  const op = operation as {
    operationId?: string;
    parameters?: unknown[];
    requestBody?: unknown;
    responses?: Record<string, unknown>;
  };

  const parameterMapping = openApi3
    ? mapOpenApi3Parameters(op.parameters, op.requestBody)
    : mapSwagger2Parameters(op.parameters);

  return {
    method,
    path: normalizePath(pathTemplate),
    operationId:
      typeof op.operationId === "string" ? op.operationId : undefined,
    parameters: parameterMapping.parameters,
    requestBodySchemaRef: parameterMapping.requestBodySchemaRef,
    responseSchemaRef: getSuccessResponseSchemaRef(op.responses, openApi3),
  };
}

export function mapSpecToRestOperations(spec: unknown): RestOperation[] {
  if (!spec || typeof spec !== "object") {
    throw new Error("OpenAPI document must be a JSON object.");
  }

  const document = spec as {
    openapi?: string;
    swagger?: string;
    paths?: Record<string, Record<string, unknown>>;
  };

  const openApi3 =
    typeof document.openapi === "string" &&
    document.openapi.startsWith("3");
  const swagger2 = document.swagger === "2.0";

  if (!openApi3 && !swagger2) {
    throw new Error(
      "Unsupported OpenAPI document version. Expected Swagger 2.0 or OpenAPI 3.x.",
    );
  }

  if (!document.paths || typeof document.paths !== "object") {
    throw new Error("OpenAPI document is missing a paths object.");
  }

  const operations: RestOperation[] = [];

  for (const [pathTemplate, pathItem] of Object.entries(document.paths)) {
    if (!pathItem || typeof pathItem !== "object") {
      continue;
    }

    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!operation) {
        continue;
      }

      const mapped = mapOperation(pathTemplate, method, operation, openApi3);
      if (mapped) {
        operations.push(mapped);
      }
    }
  }

  operations.sort((left, right) => {
    const pathCompare = left.path.localeCompare(right.path);
    if (pathCompare !== 0) {
      return pathCompare;
    }

    return left.method.localeCompare(right.method);
  });

  return operations;
}
