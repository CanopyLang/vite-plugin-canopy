# vite-plugin-canopy

Vite plugin for first-class Canopy language support. Compiles `.can` files, provides error overlays in the browser, and triggers full reloads on save.

## Installation

```bash
npm install -D vite-plugin-canopy
```

## Usage

```ts
// vite.config.ts
import { defineConfig } from "vite";
import canopy from "vite-plugin-canopy";

export default defineConfig({
  plugins: [canopy()],
});
```

Import Canopy modules directly from your JavaScript or TypeScript:

```ts
import { main } from "./Main.can";
```

## Options

| Option         | Type      | Default                                          | Description                                  |
|----------------|-----------|--------------------------------------------------|----------------------------------------------|
| `projectDir`   | `string`  | `process.cwd()`                                  | Path to the directory containing canopy.json. |
| `compilerPath` | `string`  | `"canopy"`                                       | Path to the canopy compiler binary.          |
| `outputDir`    | `string`  | `"node_modules/.vite-plugin-canopy/output"`      | Directory for compiled output files.         |
| `optimize`     | `boolean` | `true` in `build`, `false` in `serve`            | Enable the `--optimize` flag.                |

## How it works

1. On build start, the plugin runs `canopy make --output-format=esm` to compile the entire Canopy project into ES modules.
2. Vite resolves `.can` imports to the compiled JavaScript output via a virtual module prefix.
3. During development, any change to a `.can` file triggers recompilation. If compilation fails, the error is sent to Vite's error overlay in the browser. On success, a full page reload is issued.
4. In production builds, the `--optimize` flag is enabled automatically for smaller output.

## Requirements

- Canopy compiler available on PATH (or specify `compilerPath`)
- Vite 6+
- Node.js 18+

## Getting started

Use `canopy init` to scaffold a new project, then add this plugin to your `vite.config.ts`.

## License

BSD-3-Clause
