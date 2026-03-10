/**
 * Configuration resolution for vite-plugin-canopy.
 *
 * Reads canopy.json and resolves plugin options with defaults.
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import type { CanopyPluginOptions, ResolvedConfig } from "./types.js";

const DEFAULT_OUTPUT_DIR = "node_modules/.vite-plugin-canopy/output";
const DEFAULT_COMPILER = "canopy";

/** Resolve plugin options with defaults. */
export function resolveConfig(options: CanopyPluginOptions = {}): ResolvedConfig {
  const projectDir = resolve(options.projectDir ?? ".");
  return {
    projectDir,
    compilerPath: options.compilerPath ?? DEFAULT_COMPILER,
    outputDir: resolve(projectDir, options.outputDir ?? DEFAULT_OUTPUT_DIR),
    optimize: options.optimize ?? false,
  };
}

/** Validate that canopy.json exists in the project directory. */
export function validateProject(config: ResolvedConfig): void {
  const canopyJson = resolve(config.projectDir, "canopy.json");
  if (!existsSync(canopyJson)) {
    throw new Error(
      `vite-plugin-canopy: canopy.json not found at ${canopyJson}. ` +
        `Set 'projectDir' option to point to your Canopy project root.`
    );
  }
}

/** Read source directories from canopy.json. */
export function readSourceDirs(config: ResolvedConfig): string[] {
  const canopyJson = resolve(config.projectDir, "canopy.json");
  try {
    const content = JSON.parse(readFileSync(canopyJson, "utf-8"));
    return (content["source-directories"] ?? ["src"]).map((dir: string) =>
      resolve(config.projectDir, dir)
    );
  } catch {
    return [resolve(config.projectDir, "src")];
  }
}
