import type { OperationHookName } from "./hook-namer.js";
import type { OperationRouteMapping } from "./types.js";

export interface GeneratedFile {
  relativePath: string;
  content: string;
}

export function relativeImport(fromDir: string, targetFile: string): string {
  const depth = fromDir ? fromDir.split("/").length : 0;
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const moduleName = targetFile.replace(/\.ts$/, "");

  return `${prefix}${moduleName}.js`;
}

export function buildHookRelativePath(
  route: OperationRouteMapping,
  hookName: OperationHookName,
): string {
  return route.dirPath
    ? `${route.dirPath}/${hookName.fileName}`
    : hookName.fileName;
}
