// Everything the extension relies on in YouTube Music's page lives here
// (CLAUDE.md): CSS selectors, attribute names and player methods. The page
// structure isn't documented and can change without notice; whatever uses
// these must say so visibly when one stops matching.
// Loaded as a plain content script, first, so later scripts share its scope.

/* exported SELECTORS, PAGE_ATTRIBUTES, PLAYER_METHODS */
const SELECTORS = Object.freeze({
  // Standard element, not YouTube Music specific. Time, duration, play/pause.
  video: "video",
  // The bar at the bottom of the page with the playback controls.
  playerBar: "ytmusic-player-bar",
  // Right-hand group in the player bar (volume, repeat, shuffle). Our button goes here.
  playerBarRightControls:
    "ytmusic-player-bar .right-controls-buttons, ytmusic-player-bar #right-controls",
  // Cover in the player bar. Fallback when Media Session has no artwork.
  playerBarCover: "ytmusic-player-bar img.image",
  previousButton: "ytmusic-player-bar .previous-button",
  nextButton: "ytmusic-player-bar .next-button",
  // Like/dislike: the renderer holds the state, the inner buttons are clicked.
  likeRenderer: "ytmusic-player-bar ytmusic-like-button-renderer",
  likeButton: "ytmusic-player-bar ytmusic-like-button-renderer #button-shape-like button",
  dislikeButton:
    "ytmusic-player-bar ytmusic-like-button-renderer #button-shape-dislike button",
  shuffleButton: "ytmusic-player-bar .shuffle",
  repeatButton: "ytmusic-player-bar .repeat",
  // YouTube's player element. Its page-world methods (PLAYER_METHODS below)
  // drive YouTube Music's own volume, so its slider stays in sync. Setting
  // <video>.volume directly does not (spike 1, 2026-12-09).
  moviePlayer: "#movie_player",
  // YouTube Music's volume slider. Read-only fallback for the volume level.
  volumeSlider: "ytmusic-player-bar #volume-slider",
});

const PAGE_ATTRIBUTES = Object.freeze({
  // On likeRenderer, one of likeValues.
  likeStatus: "like-status",
  likeValues: Object.freeze(["LIKE", "DISLIKE", "INDIFFERENT"]),
  // On playerBar, one of repeatValues. Names checked in this order.
  repeatMode: Object.freeze(["repeat-mode", "repeat-mode_"]),
  repeatValues: Object.freeze(["NONE", "ALL", "ONE"]),
  // On volumeSlider: its level 0-100. Names checked in this order.
  volumeLevel: Object.freeze(["aria-valuenow", "value"]),
  // On playerBar, present only while shuffle is on. YouTube Music's own styles
  // light up its shuffle button from it. It's behind a YouTube feature switch:
  // where that's off, the attribute never appears and shuffle never shows as on.
  shuffleOn: "shuffle-on",
});

// Methods on the moviePlayer element (page world) used for volume and mute.
const PLAYER_METHODS = Object.freeze({
  getVolume: "getVolume",
  setVolume: "setVolume",
  isMuted: "isMuted",
  mute: "mute",
  unMute: "unMute",
});
