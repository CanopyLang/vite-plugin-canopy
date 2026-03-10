import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildArgs, scanOutputModules, readModuleFile, readSourceMapIfExists } from "../src/compiler.js";
import type { ResolvedConfig } from "../src/types.js";

function makeConfig(overrides: Partial<ResolvedConfig> = {}): ResolvedConfig {
  return {
    projectDir: "/tmp/test-project",
    compilerPath: "canopy",
    outputDir: "/tmp/test-project/output",
    optimize: false,
    ...overrides,
  };
}

describe("buildArgs", () => {
  it("returns base args", () => {
    const args = buildArgs(makeConfig());
    expect(args).toContain("make");
    expect(args).toContain("--output-format=esm");
    expect(args).toContain("--report=json");
    expect(args.some(a => a.startsWith("--output="))).toBe(true);
  });

  it("includes --optimize when config.optimize is true", () => {
    const args = buildArgs(makeConfig({ optimize: true }));
    expect(args).toContain("--optimize");
  });

  it("omits --optimize when config.optimize is false", () => {
    const args = buildArgs(makeConfig({ optimize: false }));
    expect(args).not.toContain("--optimize");
  });
});

describe("scanOutputModules", () => {
  it("returns empty Map for non-existent directory", () => {
    const result = scanOutputModules("/tmp/nonexistent-dir-xyz-12345");
    expect(result.size).toBe(0);
  });

  it("excludes canopy-runtime.js and main.js", () => {
    const dir = mkdtempSync(join(tmpdir(), "canopy-scan-"));
    writeFileSync(join(dir, "canopy-runtime.js"), "");
    writeFileSync(join(dir, "main.js"), "");
    writeFileSync(join(dir, "App.Main.js"), "export default {};");
    try {
      const result = scanOutputModules(dir);
      expect(result.size).toBe(1);
      expect(result.has("App.Main")).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("maps module names to absolute paths", () => {
    const dir = mkdtempSync(join(tmpdir(), "canopy-scan-"));
    writeFileSync(join(dir, "MyModule.js"), "export const x = 1;");
    try {
      const result = scanOutputModules(dir);
      const path = result.get("MyModule");
      expect(path).toBeDefined();
      expect(path).toMatch(/^\//);
      expect(path).toContain("MyModule.js");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("readModuleFile", () => {
  it("reads file content correctly", () => {
    const dir = mkdtempSync(join(tmpdir(), "canopy-read-"));
    const filePath = join(dir, "test.js");
    writeFileSync(filePath, "export const answer = 42;");
    try {
      expect(readModuleFile(filePath)).toBe("export const answer = 42;");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("readSourceMapIfExists", () => {
  it("returns null for missing file", () => {
    expect(readSourceMapIfExists("/tmp/nonexistent.js.map")).toBeNull();
  });

  it("returns content for existing file", () => {
    const dir = mkdtempSync(join(tmpdir(), "canopy-map-"));
    const mapPath = join(dir, "test.js.map");
    const mapContent = '{"version":3,"sources":["test.can"]}';
    writeFileSync(mapPath, mapContent);
    try {
      expect(readSourceMapIfExists(mapPath)).toBe(mapContent);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
