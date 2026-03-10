/**
 * vite-plugin-canopy — Vite 6+ plugin for Canopy language.
 *
 * Makes `.can` files first-class in any Vite project. Compiles the
 * entire Canopy project via `canopy make --output-format=esm` and
 * serves the output through Vite's module system.
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import { defineConfig } from 'vite'
 * import canopy from 'vite-plugin-canopy'
 *
 * export default defineConfig({
 *   plugins: [canopy()]
 * })
 * ```
 */

import type { Plugin, ResolvedConfig as ViteResolvedConfig } from "vite";
import { resolveConfig, validateProject, readSourceDirs } from "./config.js";
import { compile, readModuleFile, scanOutputModules, readSourceMapIfExists } from "./compiler.js";
import { toViteError, formatDiagnostics } from "./errors.js";
import type { CanopyPluginOptions, ResolvedConfig, CompileResult } from "./types.js";

const CANOPY_PREFIX = "\0canopy:";

/** Create a Vite plugin for Canopy language support. */
export default function canopyPlugin(options: CanopyPluginOptions = {}): Plugin {
  let config: ResolvedConfig;
  let viteConfig: ViteResolvedConfig;
  let lastResult: CompileResult | null = null;

  return {
    name: "vite-plugin-canopy",
    enforce: "pre",

    config() {
      return {
        resolve: {
          extensions: [".can", ".canopy"],
        },
        optimizeDeps: {
          exclude: ["vite-plugin-canopy"],
        },
      };
    },

    configResolved(resolved) {
      viteConfig = resolved;
      config = resolveConfig({
        ...options,
        optimize: options.optimize ?? resolved.command === "build",
      });
    },

    buildStart() {
      validateProject(config);
      lastResult = compile(config);
      if (!lastResult.success) {
        const msg = formatDiagnostics(lastResult.diagnostics);
        this.error(`Canopy compilation failed:\n${msg}`);
      }
    },

    resolveId(source) {
      if (!source.endsWith(".can") && !source.endsWith(".canopy")) return null;
      if (!lastResult?.success) return null;

      const moduleName = resolveCanopyModule(source, lastResult);
      if (moduleName) return CANOPY_PREFIX + moduleName;
      return null;
    },

    load(id) {
      if (!id.startsWith(CANOPY_PREFIX)) return null;
      const moduleName = id.slice(CANOPY_PREFIX.length);
      const filePath = lastResult?.moduleFiles.get(moduleName);
      if (!filePath) return null;

      const code = readModuleFile(filePath);
      const map = readSourceMapIfExists(filePath + '.map');
      return map ? { code, map } : { code };
    },

    handleHotUpdate({ file, server }) {
      if (!file.endsWith(".can") && !file.endsWith(".canopy")) return;

      const sourceDirs = readSourceDirs(config);
      const isInSourceDir = sourceDirs.some(dir => file.startsWith(dir));
      if (!isInSourceDir) return;

      lastResult = compile(config);

      if (!lastResult.success) {
        const firstError = lastResult.diagnostics.find((d) => d.severity === "error");
        if (firstError) {
          server.ws.send({ type: "error", err: toViteError(firstError) });
        }
        return [];
      }

      server.ws.send({ type: "full-reload" });
      return [];
    },
  };
}

/** Resolve a .can import to a compiled module name. */
function resolveCanopyModule(source: string, result: CompileResult): string | null {
  const basename = source.replace(/\.(can|canopy)$/, "");
  const parts = basename.split("/");
  const moduleName = parts[parts.length - 1];

  for (const [name] of result.moduleFiles) {
    if (name.endsWith(`.${moduleName}`)) return name;
  }
  return null;
}

export type { CanopyPluginOptions, CanopyDiagnostic } from "./types.js";
