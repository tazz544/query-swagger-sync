import { mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";

export async function wipeOutputDir(outputPath: string): Promise<void> {
  try {
    const entries = await readdir(outputPath, { withFileTypes: true });

    await Promise.all(
      entries.map((entry) =>
        rm(path.join(outputPath, entry.name), { recursive: true, force: true }),
      ),
    );
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      await mkdir(outputPath, { recursive: true });
      return;
    }

    throw error;
  }
}
