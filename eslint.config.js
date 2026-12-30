import js from "@eslint/js";
import { importX } from "eslint-plugin-import-x";
import n from "eslint-plugin-n";
import promise from "eslint-plugin-promise";
import unusedImports from "eslint-plugin-unused-imports";
import globals from "globals";

// Scripts that run in the browser
const BROWSER_FILES = ["src/scripts/**/*.js"];
// Browser scripts that import: esbuild bundles them, with their imports, at
// build time
const BUNDLED_FILES = ["src/scripts/editor.js", "src/scripts/preview.js"];
// Files that only run in development, so may import devDependencies
const DEV_FILES = ["test/**/*.js", "gulpfile.js", "*.config.js"];

export default [
  {
    // Generated: the coverage report and built files
    ignores: ["coverage/**", "dist/**"],
  },
  js.configs.recommended,
  importX.flatConfigs.recommended,
  n.configs["flat/recommended-module"],
  promise.configs["flat/recommended"],
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
    },
    plugins: {
      "unused-imports": unusedImports,
    },
    rules: {
      camelcase: 0,
      curly: 2,
      eqeqeq: 2,
      "guard-for-in": 2,
      "max-depth": ["error", { max: 4 }],
      "no-irregular-whitespace": 2,
      "no-undef": 2,
      "unused-imports/no-unused-imports": "error",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-var": 1,
      "import-x/no-cycle": "error",
      "n/no-path-concat": "error",
      "n/prefer-node-protocol": "error",
    },
  },
  {
    files: ["**/*.js"],
    ignores: BROWSER_FILES,
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: BROWSER_FILES,
    ignores: BUNDLED_FILES,
    languageOptions: {
      // Loaded with plain <script> tags, as the build copies them
      sourceType: "script",
    },
  },
  {
    files: BROWSER_FILES,
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jquery,
        // Set by the page templates
        rn_base_url: "readonly",
        // Libraries the page templates load
        marked: "readonly",
        Swal: "readonly",
        hljs: "readonly",
      },
    },
  },
  {
    files: [...DEV_FILES, ...BUNDLED_FILES],
    rules: {
      "n/no-unpublished-import": "off",
    },
  },
];
