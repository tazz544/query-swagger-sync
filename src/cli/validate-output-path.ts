import path from "node:path";

export function assertSafeOutputPath(
  outputPath: string,
  projectRoot: string,
): void {
  const resolvedOutputPath = path.resolve(outputPath);
  const resolvedProjectRoot = path.resolve(projectRoot);
  const filesystemRoot = path.parse(resolvedOutputPath).root;

  if (resolvedOutputPath === filesystemRoot) {
    throw new Error(`Refusing to use filesystem root as outputPath: ${outputPath}`);
  }

  if (resolvedOutputPath === resolvedProjectRoot) {
    throw new Error(
      `Refusing to wipe project root as outputPath: ${outputPath}`,
    );
  }

  if (
    resolvedOutputPath !== resolvedProjectRoot &&
    !resolvedOutputPath.startsWith(`${resolvedProjectRoot}${path.sep}`)
  ) {
    throw new Error(
      `outputPath must be inside project root (${resolvedProjectRoot}): ${outputPath}`,
    );
  }
}
