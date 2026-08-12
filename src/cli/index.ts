#!/usr/bin/env node

import { runSync } from "./sync.js";

runSync()
  .then((summary) => {
    console.log(
      `Synced ${summary.operationsCount} operations into ${summary.filesWritten} files at ${summary.outputPath}`,
    );
  })
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  });
