import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["node_modules/", "web-ext-artifacts/"] },
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.webextensions },
    },
  },
  {
    // Content scripts are classic scripts (Firefox can't load them as modules).
    // They share one scope, in manifest order: selectors.js, then content.js.
    // background.js is a classic event-page script too.
    files: ["src/selectors.js", "src/content.js", "src/background.js"],
    languageOptions: { sourceType: "script" },
  },
  {
    files: ["src/content.js"],
    languageOptions: { globals: { SELECTORS: "readonly", cloneInto: "readonly" } },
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
