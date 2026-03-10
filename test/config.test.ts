import { describe, it, expect } from "vitest";
import { resolveConfig } from "../src/config.js";

describe("resolveConfig", () => {
  it("applies defaults when no options given", () => {
    const config = resolveConfig();
    expect(config.compilerPath).toBe("canopy");
    expect(config.optimize).toBe(false);
    expect(config.outputDir).toContain(".vite-plugin-canopy/output");
  });

  it("respects custom compiler path", () => {
    const config = resolveConfig({ compilerPath: "/usr/local/bin/canopy" });
    expect(config.compilerPath).toBe("/usr/local/bin/canopy");
  });

  it("respects optimize flag", () => {
    const config = resolveConfig({ optimize: true });
    expect(config.optimize).toBe(true);
  });

  it("resolves projectDir to absolute path", () => {
    const config = resolveConfig({ projectDir: "." });
    expect(config.projectDir).toMatch(/^\//);
  });
});
