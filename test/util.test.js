import { describe, expect, it } from "vitest";
import { loadScripts } from "./load.js";

const { formatTime, pickArtwork } = loadScripts(["util.js"], ["formatTime", "pickArtwork"]);

describe("formatTime", () => {
  it.each([
    [0, "0:00"],
    [5.9, "0:05"],
    [83, "1:23"],
    [225, "3:45"],
    [3600, "1:00:00"],
    [3725, "1:02:05"],
    [NaN, "-:--"],
    [Infinity, "-:--"],
    [-1, "-:--"],
  ])("%s -> %s", (input, expected) => {
    expect(formatTime(input)).toBe(expected);
  });
});

describe("pickArtwork", () => {
  it("picks the largest image", () => {
    expect(
      pickArtwork([
        { src: "small", sizes: "60x60" },
        { src: "big", sizes: "544x544" },
        { src: "mid", sizes: "226x226" },
      ]),
    ).toBe("big");
  });

  it("handles missing sizes and empty lists", () => {
    expect(pickArtwork([{ src: "only" }])).toBe("only");
    expect(pickArtwork([])).toBe("");
    expect(pickArtwork(undefined)).toBe("");
  });
});
