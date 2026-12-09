// Every CSS selector the extension uses on music.youtube.com lives here (CLAUDE.md).
// YouTube Music's page structure isn't documented and can change without notice;
// when one of these stops matching, the code that uses it must say so visibly.
// Loaded as a plain content script before content.js, so it shares its scope.

/* exported SELECTORS */
const SELECTORS = Object.freeze({
  // Standard element, not YouTube Music specific. Source of time, volume, mute.
  video: "video",
  // The bar at the bottom of the page with the playback controls.
  playerBar: "ytmusic-player-bar",
  // Right-hand group in the player bar (volume, repeat, shuffle). Our button goes here.
  playerBarRightControls:
    "ytmusic-player-bar .right-controls-buttons, ytmusic-player-bar #right-controls",
  // YouTube Music's own volume slider. Spike only reads it, to compare with <video>.
  volumeSlider: "ytmusic-player-bar #volume-slider",
});
