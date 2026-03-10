import { describe, it, expect } from "vitest";
import { parseDiagnostics, toViteError, formatDiagnostics } from "../src/errors.js";
import type { CanopyDiagnostic } from "../src/types.js";

describe("parseDiagnostics", () => {
  it("returns empty array for empty string", () => {
    expect(parseDiagnostics("")).toEqual([]);
  });

  it("returns empty array for invalid JSON", () => {
    expect(parseDiagnostics("not json")).toEqual([]);
  });

  it("parses JSON array of diagnostics", () => {
    const input = JSON.stringify([{ code: "E0001", severity: "error", title: "Test" }]);
    const result = parseDiagnostics(input);
    expect(result).toHaveLength(1);
    expect(result[0].code).toBe("E0001");
  });

  it("extracts diagnostics from wrapper object", () => {
    const input = JSON.stringify({
      diagnostics: [{ code: "E0002", severity: "warning", title: "Warn" }],
    });
    const result = parseDiagnostics(input);
    expect(result).toHaveLength(1);
    expect(result[0].severity).toBe("warning");
  });
});

describe("toViteError", () => {
  it("converts diagnostic to Vite error format", () => {
    const diag: CanopyDiagnostic = {
      code: "E0001",
      severity: "error",
      title: "TYPE MISMATCH",
      summary: "Expected Int but got String",
      primary: {
        region: { start: { line: 5, column: 10 }, end: { line: 5, column: 20 } },
        label: "this expression",
      },
      secondary: [],
      suggestions: [],
    };

    const err = toViteError(diag);
    expect(err.plugin).toBe("vite-plugin-canopy");
    expect(err.message).toContain("TYPE MISMATCH");
    expect(err.loc?.line).toBe(5);
    expect(err.loc?.column).toBe(10);
  });
});

describe("formatDiagnostics", () => {
  it("formats multiple diagnostics", () => {
    const diags: CanopyDiagnostic[] = [
      {
        code: "E0001",
        severity: "error",
        title: "Error 1",
        summary: "First error",
        primary: {
          region: { start: { line: 1, column: 1 }, end: { line: 1, column: 5 } },
          label: "",
        },
        secondary: [],
        suggestions: [],
      },
    ];

    const result = formatDiagnostics(diags);
    expect(result).toContain("[error]");
    expect(result).toContain("Error 1");
    expect(result).toContain("(1:1)");
  });
});
