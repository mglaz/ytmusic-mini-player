// Reads the now-playing state from YouTube Music and performs actions on it.
// The only file (besides selectors.js) that knows about the page.
// Sources, most stable first: <video>, Media Session metadata, then the
// player bar's DOM for what those don't expose (SPEC.md).

/* global SELECTORS, PAGE_ATTRIBUTES, PLAYER_METHODS, pickArtwork */
/* exported PageError, readState, pageActions */

// An error whose message is shown to the user as is ("Next button not found").
class PageError extends Error {}

function findOnPage(selector) {
  return document.querySelector(selector);
}

function needOnPage(selector, name) {
  const el = findOnPage(selector);
  if (!el) throw new PageError(`${name} not found`);
  return el;
}

// Firefox content scripts see page objects through Xray wrappers, which hide
// properties the page added in JavaScript (like the player's methods).
function pageWorld(el) {
  return el?.wrappedJSObject ?? el;
}

// YouTube's player API, if its volume methods are there. Returned as plain
// functions so callers don't repeat the page's method names.
function playerApi() {
  const player = pageWorld(findOnPage(SELECTORS.moviePlayer));
  if (!player) return null;
  const names = Object.values(PLAYER_METHODS);
  if (!names.every((m) => typeof player[m] === "function")) return null;
  const call = (name) => (...args) => player[name](...args);
  return {
    getVolume: call(PLAYER_METHODS.getVolume),
    setVolume: call(PLAYER_METHODS.setVolume),
    isMuted: call(PLAYER_METHODS.isMuted),
    mute: call(PLAYER_METHODS.mute),
    unMute: call(PLAYER_METHODS.unMute),
  };
}

function readMetadata() {
  try {
    const meta = navigator.mediaSession?.metadata;
    if (!meta) return { title: "", artist: "", album: "", artwork: "" };
    return {
      title: meta.title ?? "",
      artist: meta.artist ?? "",
      album: meta.album ?? "",
      artwork: pickArtwork(Array.from(meta.artwork ?? [])),
    };
  } catch (err) {
    console.warn("[ytmusic-mini-player] Media Session unreadable:", err);
    return { title: "", artist: "", album: "", artwork: "" };
  }
}

function readLike() {
  const status = findOnPage(SELECTORS.likeRenderer)?.getAttribute(PAGE_ATTRIBUTES.likeStatus);
  return PAGE_ATTRIBUTES.likeValues.includes(status) ? status : null;
}

function readRepeat() {
  const bar = findOnPage(SELECTORS.playerBar);
  for (const name of PAGE_ATTRIBUTES.repeatMode) {
    const mode = bar?.getAttribute(name);
    if (PAGE_ATTRIBUTES.repeatValues.includes(mode)) return mode;
  }
  return null;
}

// Absent means off, so unlike like/repeat a renamed attribute can't be detected.
function readShuffle() {
  return Boolean(findOnPage(SELECTORS.playerBar)?.hasAttribute(PAGE_ATTRIBUTES.shuffleOn));
}

function readVolume(video) {
  const api = playerApi();
  if (api) {
    try {
      return { volume: Number(api.getVolume()), muted: Boolean(api.isMuted()), volumeControl: true };
    } catch (err) {
      console.warn("[ytmusic-mini-player] player volume unreadable:", err);
    }
  }
  const slider = findOnPage(SELECTORS.volumeSlider);
  const raw = PAGE_ATTRIBUTES.volumeLevel.map((name) => slider?.getAttribute(name)).find((v) => v != null);
  const volume = raw == null ? null : Number(raw);
  return {
    volume: Number.isFinite(volume) ? volume : null,
    muted: video ? video.muted : null,
    volumeControl: false,
  };
}

// Plain snapshot of everything the mini-player shows. null = couldn't read it.
function readState() {
  const video = findOnPage(SELECTORS.video);
  const meta = readMetadata();
  return {
    hasVideo: Boolean(video),
    paused: video ? video.paused : true,
    currentTime: video ? video.currentTime : 0,
    duration: video ? video.duration : NaN,
    ...meta,
    artwork: meta.artwork || findOnPage(SELECTORS.playerBarCover)?.src || "",
    like: readLike(),
    repeat: readRepeat(),
    shuffle: readShuffle(),
    ...readVolume(video),
    available: {
      previous: Boolean(findOnPage(SELECTORS.previousButton)),
      next: Boolean(findOnPage(SELECTORS.nextButton)),
      like: Boolean(findOnPage(SELECTORS.likeButton)),
      dislike: Boolean(findOnPage(SELECTORS.dislikeButton)),
      shuffle: Boolean(findOnPage(SELECTORS.shuffleButton)),
      repeat: Boolean(findOnPage(SELECTORS.repeatButton)),
    },
  };
}

// Each action throws PageError when what it needs isn't on the page.
const pageActions = Object.freeze({
  playPause() {
    const video = needOnPage(SELECTORS.video, "Audio player");
    if (video.paused) {
      video.play()?.catch?.((err) => console.warn("[ytmusic-mini-player] play refused:", err));
    } else {
      video.pause();
    }
  },
  seek(seconds) {
    const video = needOnPage(SELECTORS.video, "Audio player");
    if (Number.isFinite(seconds)) video.currentTime = seconds;
  },
  previous: () => needOnPage(SELECTORS.previousButton, "Previous button").click(),
  next: () => needOnPage(SELECTORS.nextButton, "Next button").click(),
  like: () => needOnPage(SELECTORS.likeButton, "Like button").click(),
  dislike: () => needOnPage(SELECTORS.dislikeButton, "Dislike button").click(),
  shuffle: () => needOnPage(SELECTORS.shuffleButton, "Shuffle button").click(),
  repeat: () => needOnPage(SELECTORS.repeatButton, "Repeat button").click(),
  setVolume(percent) {
    const api = playerApi();
    if (!api) throw new PageError("YouTube Music volume control not found");
    const value = Math.round(Math.min(100, Math.max(0, percent)));
    if (value > 0 && api.isMuted()) api.unMute();
    api.setVolume(value);
  },
  toggleMute() {
    const api = playerApi();
    if (!api) throw new PageError("YouTube Music volume control not found");
    if (api.isMuted()) api.unMute();
    else api.mute();
  },
});
