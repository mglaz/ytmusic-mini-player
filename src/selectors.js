// Everything the extension relies on in YouTube Music's page lives here
// (CLAUDE.md): CSS selectors, attribute names and player methods. The page
// structure isn't documented and can change without notice; whatever uses
// these must say so visibly when one stops matching.
// Loaded as a plain content script, first, so later scripts share its scope.

/* exported SELECTORS, PAGE_ATTRIBUTES */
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
  // YouTube's player element. Its page-world methods (getVolume, setVolume,
  // isMuted, mute, unMute) drive YouTube Music's own volume, so its slider
  // stays in sync. Setting <video>.volume directly does not (spike 1, 2026-12-09).
  moviePlayer: "#movie_player",
  // YouTube Music's volume slider. Read-only fallback for the volume level.
  volumeSlider: "ytmusic-player-bar #volume-slider",
});

const PAGE_ATTRIBUTES = Object.freeze({
  // On likeRenderer: "LIKE" | "DISLIKE" | "INDIFFERENT".
  likeStatus: "like-status",
  // On playerBar: "NONE" | "ALL" | "ONE". Checked in this order.
  repeatMode: ["repeat-mode", "repeat-mode_"],
  // On shuffleButton, if YouTube Music exposes an on/off state at all.
  shuffleOn: "aria-pressed",
});
