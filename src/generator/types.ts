import type { HttpMethod } from "../openapi/types.js";

export type RouteSegmentKind = "param" | "static";

export interface RouteSegment {
  kind: RouteSegmentKind;
  name: string;
  directoryName: string;
}

export interface RouteMapping {
  dirPath: string;
  segments: RouteSegment[];
}

export interface OperationRouteMapping extends RouteMapping {
  method: HttpMethod;
  path: string;
}
