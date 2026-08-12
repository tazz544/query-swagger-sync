export type HttpMethod =
  | "delete"
  | "get"
  | "head"
  | "options"
  | "patch"
  | "post"
  | "put";

export type ParameterLocation =
  | "body"
  | "cookie"
  | "formData"
  | "header"
  | "path"
  | "query";

export interface OperationParameter {
  name: string;
  in: ParameterLocation;
  required: boolean;
  schemaRef?: string;
}

export interface RestOperation {
  method: HttpMethod;
  path: string;
  operationId?: string;
  parameters: OperationParameter[];
  requestBodySchemaRef?: string;
  responseSchemaRef?: string;
}

export const HTTP_METHODS: HttpMethod[] = [
  "delete",
  "get",
  "head",
  "options",
  "patch",
  "post",
  "put",
];
