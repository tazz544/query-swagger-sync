import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { GeneratedFile } from "../generator/paths.js";

export async function writeGeneratedFiles(
  outputPath: string,
  files: GeneratedFile[],
): Promise<void> {
  for (const file of files) {
    const targetPath = path.join(outputPath, file.relativePath);
    await mkdir(path.dirname(targetPath), { recursive: true });
    await writeFile(targetPath, file.content, "utf8");
  }
}
