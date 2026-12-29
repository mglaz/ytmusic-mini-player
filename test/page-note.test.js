/* global document, window */
import { afterEach, describe, expect, it } from "vitest";
import { loadScripts } from "./load.js";

const { showPageNote, hidePageNote } = loadScripts(["page-note.js"], ["showPageNote", "hidePageNote"]);

const notes = () => document.querySelectorAll("#ytmusic-mini-player-note");

describe("page note (replaces alert() when opening fails)", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("shows the message on the page as an alert for screen readers", () => {
    const note = showPageNote("Couldn't open the mini-player.", null);
    expect(note.isConnected).toBe(true);
    expect(note.getAttribute("role")).toBe("alert");
    expect(note.textContent).toContain("Couldn't open the mini-player.");
  });

  it("stays until clicked", () => {
    const note = showPageNote("message", null);
    expect(notes()).toHaveLength(1);
    note.click();
    expect(notes()).toHaveLength(0);
  });

  it("keeps the click from reaching the player bar underneath", () => {
    let reached = false;
    document.body.addEventListener("click", () => (reached = true));
    showPageNote("message", null).click();
    expect(reached).toBe(false);
  });

  it("replaces an earlier note instead of stacking", () => {
    showPageNote("first", null);
    showPageNote("second", null);
    expect(notes()).toHaveLength(1);
    expect(notes()[0].textContent).toContain("second");
  });

  it("can be hidden from code (after the window opens)", () => {
    showPageNote("message", null);
    hidePageNote();
    expect(notes()).toHaveLength(0);
    expect(() => hidePageNote()).not.toThrow();
  });

  it("sits just above the anchor, right edges lined up", () => {
    const anchor = document.createElement("button");
    anchor.getBoundingClientRect = () => ({ top: 700, right: 900, width: 40, height: 40 });
    document.body.append(anchor);
    const note = showPageNote("message", anchor);
    expect(note.style.bottom).toBe(`${window.innerHeight - 700 + 8}px`);
    expect(note.style.right).toBe(`${window.innerWidth - 900}px`);
  });

  it("falls back to the bottom-right corner without an anchor", () => {
    const note = showPageNote("message", null);
    expect(note.style.bottom).toBe("90px");
    expect(note.style.right).toBe("16px");
  });
});
