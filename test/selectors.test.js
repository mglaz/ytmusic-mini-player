/* global document */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

// selectors.js is a classic content script (no exports), so evaluate it here.
const source = readFileSync(resolve(import.meta.dirname, "../src/selectors.js"), "utf8");
const SELECTORS = new Function(`${source}\nreturn SELECTORS;`)();

describe("selectors", () => {
  it("is a frozen object of non-empty strings", () => {
    expect(Object.isFrozen(SELECTORS)).toBe(true);
    for (const value of Object.values(SELECTORS)) {
      expect(typeof value).toBe("string");
      expect(value.trim()).not.toBe("");
    }
  });

  it("contains only valid CSS selectors", () => {
    for (const [name, value] of Object.entries(SELECTORS)) {
      expect(() => document.querySelector(value), name).not.toThrow();
    }
  });
});
