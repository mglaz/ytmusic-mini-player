/* global document */
import { describe, expect, it } from "vitest";
import { loadScripts } from "./load.js";

const { SELECTORS, PAGE_ATTRIBUTES } = loadScripts(["selectors.js"], ["SELECTORS", "PAGE_ATTRIBUTES"]);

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

  it("keeps page attribute names frozen alongside", () => {
    expect(Object.isFrozen(PAGE_ATTRIBUTES)).toBe(true);
  });
});
