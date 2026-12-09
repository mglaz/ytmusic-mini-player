import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/", "web-ext-artifacts/"] },
  js.configs.recommended,
  {
    // Extension scripts are classic scripts (Firefox can't load content
    // scripts as modules). Content scripts share one scope, in manifest order;
    // each file names what it uses from earlier files in a /* global */ comment.
    files: ["src/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: { ...globals.browser, ...globals.webextensions },
    },
  },
  {
    files: ["test/**/*.js", "*.config.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.node },
    },
  },
];
