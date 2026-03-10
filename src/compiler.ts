/**
 * Canopy compiler interface.
 *
 * Shells out to `canopy make` and parses results. Manages the output
 * directory and module-to-file mapping.
 */

import { execSync } from "node:child_process";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import type { ResolvedConfig, CompileResult, CanopyDiagnostic } from "./types.js";
import { parseDiagnostics } from "./errors.js";

/** Run `canopy make` and return the compilation result. */
export function compile(config: ResolvedConfig): CompileResult {
  const args = buildArgs(config);
  const cmd = `${config.compilerPath} ${args.join(" ")}`;

  try {
    execSync(cmd, {
      cwd: config.projectDir,
      stdio: ["pipe", "pipe", "pipe"],
      encoding: "utf-8",
      timeout: 60_000,
    });

    return {
      success: true,
      outputDir: config.outputDir,
      diagnostics: [],
      moduleFiles: scanOutputModules(config.outputDir),
    };
  } catch (err: unknown) {
    return handleCompileError(err, config);
  }
}

/** Build command-line arguments for `canopy make`. */
export function buildArgs(config: ResolvedConfig): string[] {
  const args = [
    "make",
    "--output-format=esm",
    `--output=${config.outputDir}`,
    "--report=json",
  ];
  if (config.optimize) {
    args.push("--optimize");
  }
  return args;
}

/** Handle compilation errors, extracting diagnostics from stderr. */
function handleCompileError(err: unknown, config: ResolvedConfig): CompileResult {
  const stderr = (err as { stderr?: string })?.stderr ?? "";
  return {
    success: false,
    outputDir: config.outputDir,
    diagnostics: parseDiagnostics(stderr),
    moduleFiles: new Map(),
  };
}

/** Scan the output directory for compiled .js module files. */
export function scanOutputModules(outputDir: string): Map<string, string> {
  const moduleFiles = new Map<string, string>();
  if (!existsSync(outputDir)) return moduleFiles;

  for (const file of readdirSync(outputDir)) {
    if (file.endsWith(".js") && file !== "canopy-runtime.js" && file !== "main.js") {
      const moduleName = file.replace(/\.js$/, "");
      moduleFiles.set(moduleName, resolve(outputDir, file));
    }
  }
  return moduleFiles;
}

/** Read a compiled module file's contents. */
export function readModuleFile(filePath: string): string {
  return readFileSync(filePath, "utf-8");
}

/** Read a source map file if it exists alongside a module. */
export function readSourceMapIfExists(mapPath: string): string | null {
  try {
    return readFileSync(mapPath, "utf-8");
  } catch {
    return null;
  }
}
