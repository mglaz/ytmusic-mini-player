/* global document, window */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadScripts } from "./load.js";

describe("opening the mini-player", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML =
      '<ytmusic-player-bar><div class="right-controls-buttons"></div></ytmusic-player-bar>';
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
    delete window.documentPictureInPicture;
    document.body.replaceChildren();
  });

  it("asks for the default size and place, even with no mini-player open", () => {
    // Refusing to open is enough here: only the request is checked.
    const requestWindow = vi.fn().mockRejectedValue(new Error("not opened in this test"));
    window.documentPictureInPicture = { requestWindow };
    loadScripts(
      ["selectors.js", "icons.js", "util.js", "page.js", "mini-player.js", "page-note.js", "content.js"],
      [],
    );
    vi.advanceTimersByTime(1000);
    document.getElementById("ytmusic-mini-player-open").click();
    expect(requestWindow).toHaveBeenCalledWith({
      width: 600,
      height: 120,
      preferInitialWindowPlacement: true,
    });
  });
});
