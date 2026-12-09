/* global window, document */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadScripts } from "./load.js";

const { createMiniPlayer } = loadScripts(
  ["icons.js", "util.js", "mini-player.js"],
  ["createMiniPlayer"],
);

const STATE = {
  hasVideo: true,
  paused: false,
  currentTime: 83,
  duration: 225,
  title: "Song",
  artist: "Artist",
  album: "Album",
  artwork: "https://example.test/cover.jpg",
  like: "LIKE",
  shuffle: null,
  repeat: "ONE",
  volume: 40,
  muted: false,
  volumeControl: true,
  available: { previous: true, next: true, like: true, dislike: true, shuffle: true, repeat: true },
};

const button = (label) => document.querySelector(`button[aria-label="${label}"]`);

let onAction;
let ui;
beforeEach(() => {
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  onAction = vi.fn();
  ui = createMiniPlayer(window, onAction);
});

describe("mini-player", () => {
  it("shows the song, time and confirmed state", () => {
    ui.render(STATE);
    expect(document.querySelector(".title").textContent).toBe("Song");
    expect(document.querySelector(".sub").textContent).toBe("Artist · Album");
    expect(document.title).toBe("Song – Artist");
    expect(document.querySelector(".progress").textContent).toBe("1:233:45");
    expect(button("Pause")).not.toBeNull();
    expect(button("Remove like").classList.contains("on")).toBe(true);
    expect(button("Repeat: one").dataset.icon).toBe("repeatOne");
    expect(document.querySelector('input[aria-label="Volume"]').value).toBe("40");
  });

  it("sends button presses as actions", () => {
    ui.render(STATE);
    button("Next").click();
    button("Pause").click();
    button("Mute").click();
    expect(onAction.mock.calls).toEqual([["next"], ["playPause"], ["toggleMute"]]);
  });

  it("marks missing controls and unknown state", () => {
    ui.render({
      ...STATE,
      like: null,
      repeat: null,
      volumeControl: false,
      available: { ...STATE.available, next: false },
    });
    expect(button("Next button not found").classList.contains("unknown")).toBe(true);
    expect(button("Like button not found").classList.contains("unknown")).toBe(true);
    expect(button("Repeat button not found").classList.contains("unknown")).toBe(true);
    expect(button("YouTube Music volume control not found")).not.toBeNull();
  });

  it("shows errors", () => {
    ui.showError("Shuffle button not found");
    const banner = document.querySelector(".error");
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toBe("Shuffle button not found");
  });
});
