/* global document */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadScripts } from "./load.js";

const { readState, pageActions, PageError } = loadScripts(
  ["selectors.js", "util.js", "page.js"],
  ["readState", "pageActions", "PageError"],
);

// A cut-down YouTube Music player bar, matching src/selectors.js.
const PLAYER_BAR = `
  <ytmusic-player-bar repeat-mode="ALL">
    <button class="previous-button"></button>
    <button class="next-button"></button>
    <img class="image" src="https://example.test/cover.jpg">
    <ytmusic-like-button-renderer like-status="LIKE">
      <div id="button-shape-dislike"><button></button></div>
      <div id="button-shape-like"><button></button></div>
    </ytmusic-like-button-renderer>
    <div class="right-controls-buttons">
      <button class="repeat"></button>
      <button class="shuffle"></button>
    </div>
  </ytmusic-player-bar>
  <video></video>
  <div id="movie_player"></div>
`;

function stubPlayer({ volume = 40, muted = false } = {}) {
  const player = document.getElementById("movie_player");
  let state = { volume, muted };
  Object.assign(player, {
    getVolume: () => state.volume,
    setVolume: vi.fn((v) => (state.volume = v)),
    isMuted: () => state.muted,
    mute: vi.fn(() => (state.muted = true)),
    unMute: vi.fn(() => (state.muted = false)),
  });
  return player;
}

beforeEach(() => {
  document.body.innerHTML = PLAYER_BAR;
});

describe("readState", () => {
  it("reads player bar state", () => {
    stubPlayer({ volume: 40, muted: true });
    const state = readState();
    expect(state.like).toBe("LIKE");
    expect(state.repeat).toBe("ALL");
    expect(state.volume).toBe(40);
    expect(state.muted).toBe(true);
    expect(state.volumeControl).toBe(true);
    expect(state.hasVideo).toBe(true);
    expect(state.artwork).toBe("https://example.test/cover.jpg"); // fallback, no Media Session
    expect(Object.values(state.available).every(Boolean)).toBe(true);
  });

  it("reports unknown state as null and missing buttons as unavailable", () => {
    document.body.innerHTML = "";
    const state = readState();
    expect(state.like).toBeNull();
    expect(state.repeat).toBeNull();
    expect(state.volumeControl).toBe(false);
    expect(state.hasVideo).toBe(false);
    expect(Object.values(state.available).some(Boolean)).toBe(false);
  });

  it("reads shuffle as on only while the player bar has shuffle-on", () => {
    const bar = document.querySelector("ytmusic-player-bar");
    expect(readState().shuffle).toBe(false);
    bar.setAttribute("shuffle-on", "");
    expect(readState().shuffle).toBe(true);
    bar.removeAttribute("shuffle-on");
    expect(readState().shuffle).toBe(false);
  });

  it("ignores unexpected attribute values", () => {
    document.querySelector("ytmusic-like-button-renderer").setAttribute("like-status", "WEIRD");
    expect(readState().like).toBeNull();
  });
});

describe("pageActions", () => {
  it.each([
    ["next", ".next-button"],
    ["previous", ".previous-button"],
    ["like", "#button-shape-like button"],
    ["dislike", "#button-shape-dislike button"],
    ["shuffle", ".shuffle"],
    ["repeat", ".repeat"],
  ])("%s clicks YouTube Music's button", (action, selector) => {
    const onClick = vi.fn();
    document.querySelector(selector).addEventListener("click", onClick);
    pageActions[action]();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("says which button is missing", () => {
    document.querySelector(".shuffle").remove();
    expect(() => pageActions.shuffle()).toThrow(PageError);
    expect(() => pageActions.shuffle()).toThrow("Shuffle button not found");
  });

  it("sets volume through YouTube Music's player, unmuting if needed", () => {
    const player = stubPlayer({ volume: 100, muted: true });
    pageActions.setVolume(66.4);
    expect(player.unMute).toHaveBeenCalled();
    expect(player.setVolume).toHaveBeenCalledWith(66);
  });

  it("toggles mute through YouTube Music's player", () => {
    const player = stubPlayer({ muted: false });
    pageActions.toggleMute();
    expect(player.mute).toHaveBeenCalled();
    pageActions.toggleMute();
    expect(player.unMute).toHaveBeenCalled();
  });

  it("fails visibly without YouTube Music's volume control", () => {
    expect(() => pageActions.setVolume(50)).toThrow("YouTube Music volume control not found");
  });
});
