/**
 * TypeScript interfaces for vite-plugin-canopy.
 */

/** Canopy compiler diagnostic from --report=json output. */
export interface CanopyDiagnostic {
  code: string;
  severity: "error" | "warning";
  title: string;
  summary: string;
  primary: {
    region: {
      start: { line: number; column: number };
      end: { line: number; column: number };
    };
    label: string;
  };
  secondary: Array<{
    region: {
      start: { line: number; column: number };
      end: { line: number; column: number };
    };
    label: string;
  }>;
  suggestions: string[];
}

/** Compiler output result from `canopy make`. */
export interface CompileResult {
  success: boolean;
  outputDir: string;
  diagnostics: CanopyDiagnostic[];
  moduleFiles: Map<string, string>;
}

/** Plugin configuration options. */
export interface CanopyPluginOptions {
  /** Path to canopy.json project file. Defaults to current directory. */
  projectDir?: string;
  /** Path to the canopy compiler binary. Defaults to "canopy" on PATH. */
  compilerPath?: string;
  /** Output directory for compiled files. Defaults to "node_modules/.vite-plugin-canopy/output". */
  outputDir?: string;
  /** Enable --optimize flag for production builds. */
  optimize?: boolean;
}

/** Resolved configuration with all defaults applied. */
export interface ResolvedConfig {
  projectDir: string;
  compilerPath: string;
  outputDir: string;
  optimize: boolean;
}
