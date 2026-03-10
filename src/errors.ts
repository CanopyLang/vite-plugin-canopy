/**
 * Error parsing and Vite error overlay integration.
 *
 * Parses Canopy compiler JSON diagnostic output and converts
 * to Vite-compatible error format for the dev server overlay.
 */

import type { CanopyDiagnostic } from "./types.js";

/** Parse diagnostics from compiler stderr JSON output. */
export function parseDiagnostics(stderr: string): CanopyDiagnostic[] {
  const trimmed = stderr.trim();
  if (!trimmed) return [];

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
    if (parsed.diagnostics && Array.isArray(parsed.diagnostics)) return parsed.diagnostics;
    return [];
  } catch {
    return [];
  }
}

/** Convert a Canopy diagnostic to a Vite error payload. */
export function toViteError(diagnostic: CanopyDiagnostic): {
  message: string;
  stack: string;
  id?: string;
  plugin: string;
  loc?: { file?: string; line: number; column: number };
} {
  const loc = diagnostic.primary?.region
    ? {
        line: diagnostic.primary.region.start.line,
        column: diagnostic.primary.region.start.column,
      }
    : undefined;

  return {
    message: `${diagnostic.title}\n\n${diagnostic.summary}`,
    stack: diagnostic.primary?.label ?? "",
    plugin: "vite-plugin-canopy",
    loc,
  };
}

/** Format diagnostics as a human-readable string for console output. */
export function formatDiagnostics(diagnostics: CanopyDiagnostic[]): string {
  return diagnostics
    .map((d) => {
      const loc = d.primary?.region;
      const position = loc ? ` (${loc.start.line}:${loc.start.column})` : "";
      return `[${d.severity}] ${d.title}${position}\n  ${d.summary}`;
    })
    .join("\n\n");
}
