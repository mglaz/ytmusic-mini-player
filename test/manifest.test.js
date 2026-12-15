import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const manifest = JSON.parse(
  readFileSync(resolve(import.meta.dirname, "../src/manifest.json"), "utf8"),
);
const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, "../package.json"), "utf8"));

// Guardrail from SPEC.md / CLAUDE.md: music.youtube.com access only.
describe("manifest", () => {
  it("is Manifest V3", () => {
    expect(manifest.manifest_version).toBe(3);
  });

  it("asks for music.youtube.com host access only", () => {
    expect(manifest.host_permissions ?? []).toEqual(["https://music.youtube.com/*"]);
    expect(manifest.permissions ?? []).toEqual([]);
    expect(manifest.optional_permissions ?? []).toEqual([]);
    expect(manifest.optional_host_permissions ?? []).toEqual([]);
  });

  it("runs content scripts on music.youtube.com only", () => {
    for (const script of manifest.content_scripts ?? []) {
      expect(script.matches).toEqual(["https://music.youtube.com/*"]);
    }
  });

  // Mozilla reads the manifest's version; package.json must not drift from it.
  it("has the same version as package.json", () => {
    expect(manifest.version).toBe(pkg.version);
  });

  it("has 48 and 96 px icons that exist", () => {
    expect(Object.keys(manifest.icons ?? {}).sort()).toEqual(["48", "96"]);
    for (const path of Object.values(manifest.icons)) {
      expect(existsSync(resolve(import.meta.dirname, "../src", path)), path).toBe(true);
    }
  });

  it("lists every content script file that exists", () => {
    for (const file of manifest.content_scripts.flatMap((s) => s.js)) {
      expect(existsSync(resolve(import.meta.dirname, "../src", file)), file).toBe(true);
    }
  });
});
