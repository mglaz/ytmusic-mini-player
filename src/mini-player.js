// The mini-player UI, rendered into the Picture-in-Picture window's document.
// Knows nothing about YouTube Music: it draws a state snapshot (see
// readState in page.js) and reports button presses through onAction.

/* global ICONS, ICON_VIEWBOX, formatTime */
/* exported MINI_PLAYER_RATIO, MINI_PLAYER_SIZE, createMiniPlayer */

// Width:height. The whole layout scales as one piece at this ratio; extra
// window space becomes black bars (SPEC.md, "Window behaviour").
const MINI_PLAYER_RATIO = 5;
const MINI_PLAYER_SIZE = Object.freeze({ width: 600, height: 120 });

// Sizes are in cqh: 1cqh = 1% of the player's height, so everything scales together.
const MINI_PLAYER_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; background: #000; overflow: hidden; }
  body { display: flex; align-items: center; justify-content: center;
         font-family: system-ui, sans-serif; color: #fff; user-select: none; }
  .player { position: relative; container-type: size;
            width: min(100vw, ${MINI_PLAYER_RATIO * 100}vh); aspect-ratio: ${MINI_PLAYER_RATIO} / 1;
            background: #181818; display: flex; align-items: center;
            gap: 5cqh; padding: 7cqh 4cqh 7cqh 7cqh; }
  .cover { flex: none; height: 86cqh; aspect-ratio: 1; border-radius: 5cqh;
           background: #333; object-fit: cover; }
  .cover[hidden] { display: block; visibility: hidden; }
  .main { flex: 1; min-width: 0; height: 86cqh; display: flex; flex-direction: column;
          justify-content: space-between; }
  .title, .sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title { font-size: 19cqh; font-weight: 600; line-height: 1.15; }
  .sub { font-size: 14cqh; line-height: 1.2; color: #aaa; }
  .progress { display: flex; align-items: center; gap: 3cqh;
              font-size: 11cqh; color: #aaa; font-variant-numeric: tabular-nums; }
  .progress input { flex: 1; }
  .controls { display: flex; align-items: center; justify-content: space-between; }
  .group { display: flex; align-items: center; gap: 2cqh; }
  button { all: unset; display: inline-flex; width: 24cqh; height: 24cqh; border-radius: 50%;
           color: rgb(255 255 255 / 0.55); cursor: pointer; }
  button:hover { color: #fff; background: rgb(255 255 255 / 0.1); }
  button:focus-visible { outline: 0.6cqh solid #fff; }
  button.on { color: #fff; }
  button.big { width: 30cqh; height: 30cqh; color: #fff; }
  button.unknown { opacity: 0.3; }
  svg { width: 100%; height: 100%; fill: currentColor; }
  .volume { flex: none; height: 86cqh; display: flex; flex-direction: column;
            align-items: center; gap: 1cqh; }
  /* A vertical range has a fixed natural length (~130px) and flex items don't
     shrink below theirs by default, so it overflowed the player. Let it shrink. */
  .volume input { flex: 1 1 0; height: 0; min-height: 0; width: 10cqh;
                  writing-mode: vertical-lr; direction: rtl; }
  .volume.muted input { opacity: 0.4; }
  input[type=range] { appearance: none; background: transparent; margin: 0; cursor: pointer; }
  input[type=range]::-moz-range-track { block-size: 2cqh; border-radius: 1cqh; background: #555; }
  input[type=range]::-moz-range-progress { block-size: 2cqh; border-radius: 1cqh; background: #f03; }
  input[type=range]::-moz-range-thumb { width: 7cqh; height: 7cqh; border: none;
                                         border-radius: 50%; background: #fff; }
  .error { position: absolute; left: 0; right: 0; bottom: 0; padding: 2cqh 4cqh;
           font-size: 11cqh; background: rgb(200 0 0 / 0.92); color: #fff; }
  .error[hidden] { display: none; }
`;

function createMiniPlayer(win, onAction) {
  const doc = win.document;

  const el = (tag, className, ...children) => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  };

  const makeIcon = (name) => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = doc.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", ICON_VIEWBOX);
    svg.setAttribute("aria-hidden", "true");
    const path = doc.createElementNS(ns, "path");
    path.setAttribute("d", ICONS[name]);
    svg.append(path);
    return svg;
  };

  const setIcon = (btn, name) => {
    if (btn.dataset.icon === name) return;
    btn.dataset.icon = name;
    btn.querySelector("path").setAttribute("d", ICONS[name]);
  };

  const setLabel = (node, label) => {
    if (node.title === label) return;
    node.title = label;
    node.setAttribute("aria-label", label);
  };

  const button = (icon, label, action, className = "") => {
    const btn = el("button", className, makeIcon(icon));
    btn.type = "button";
    btn.dataset.icon = icon;
    btn.dataset.action = action;
    setLabel(btn, label);
    btn.addEventListener("click", () => onAction(action));
    return btn;
  };

  // ---------- build ----------

  doc.head.append(el("style", "", MINI_PLAYER_CSS));
  doc.title = "Mini-player";

  const cover = el("img", "cover");
  cover.alt = "";
  cover.hidden = true;
  const title = el("div", "title");
  const sub = el("div", "sub");

  const elapsed = el("span");
  const total = el("span");
  const seekBar = el("input");
  Object.assign(seekBar, { type: "range", min: "0", max: "0", step: "any", value: "0" });
  setLabel(seekBar, "Seek");

  const dislike = button("dislike", "Dislike", "dislike");
  const like = button("like", "Like", "like");
  const previous = button("previous", "Previous", "previous");
  const playPause = button("play", "Play", "playPause", "big");
  const next = button("next", "Next", "next");
  const shuffle = button("shuffle", "Shuffle", "shuffle");
  const repeat = button("repeat", "Repeat", "repeat");

  const volumeBar = el("input");
  Object.assign(volumeBar, { type: "range", min: "0", max: "100", step: "1", value: "100" });
  setLabel(volumeBar, "Volume");
  const mute = button("volume", "Mute", "toggleMute");
  const volumeBox = el("div", "volume", volumeBar, mute);

  const errorBanner = el("div", "error");
  errorBanner.hidden = true;
  errorBanner.setAttribute("role", "alert");

  const player = el(
    "div",
    "player",
    cover,
    el(
      "div",
      "main",
      title,
      sub,
      el("div", "progress", elapsed, seekBar, total),
      el(
        "div",
        "controls",
        el("div", "group", dislike, like),
        el("div", "group", previous, playPause, next),
        el("div", "group", shuffle, repeat),
      ),
    ),
    volumeBox,
    errorBanner,
  );
  doc.body.append(player);

  // ---------- sliders: don't let updates fight the user while dragging ----------

  // If a drag ends without a "change" event (the pointer is released outside
  // the window, or the window loses focus mid-drag), unfreeze the bars shortly
  // after, so they don't stop updating. The delay lets a normal "change" go first.
  let seeking = false;
  seekBar.addEventListener("input", () => {
    seeking = true;
    elapsed.textContent = formatTime(Number(seekBar.value));
  });
  seekBar.addEventListener("change", () => {
    seeking = false;
    onAction("seek", Number(seekBar.value));
  });

  let adjustingVolume = false;
  volumeBar.addEventListener("input", () => {
    adjustingVolume = true;
    onAction("setVolume", Number(volumeBar.value));
  });
  volumeBar.addEventListener("change", () => {
    adjustingVolume = false;
  });

  const endDrags = () =>
    win.setTimeout(() => {
      seeking = false;
      adjustingVolume = false;
    }, 300);
  for (const type of ["pointerup", "pointercancel", "blur"]) win.addEventListener(type, endDrags);

  // ---------- render ----------

  // Show a control's state. Greyed out, with a tooltip saying why, when its
  // button is missing or the page doesn't report its state.
  const showToggle = (btn, name, on, found, known) => {
    btn.classList.toggle("on", Boolean(on));
    btn.classList.toggle("unknown", !found || !known);
    if (!found) setLabel(btn, `${name} button not found`);
    else if (!known) setLabel(btn, `${name} state not readable`);
  };

  function render(state) {
    // Cover, title, artist · album
    if (cover.getAttribute("src") !== state.artwork) {
      if (state.artwork) cover.src = state.artwork;
      else cover.removeAttribute("src");
    }
    cover.hidden = !state.artwork;
    title.textContent = state.title || (state.hasVideo ? "Unknown song" : "Nothing playing");
    sub.textContent = [state.artist, state.album].filter(Boolean).join(" · ");
    const windowTitle = [state.title, state.artist].filter(Boolean).join(" – ");
    doc.title = windowTitle || "Mini-player";

    // Progress
    const duration = Number.isFinite(state.duration) ? state.duration : 0;
    seekBar.max = String(duration);
    seekBar.disabled = !duration;
    if (!seeking) {
      seekBar.value = String(Math.min(state.currentTime, duration));
      elapsed.textContent = formatTime(state.currentTime);
    }
    total.textContent = formatTime(state.duration);

    // Play / pause
    setIcon(playPause, state.paused ? "play" : "pause");
    setLabel(playPause, state.paused ? "Play" : "Pause");
    playPause.classList.toggle("unknown", !state.hasVideo);

    // Previous / next
    previous.classList.toggle("unknown", !state.available.previous);
    setLabel(previous, state.available.previous ? "Previous" : "Previous button not found");
    next.classList.toggle("unknown", !state.available.next);
    setLabel(next, state.available.next ? "Next" : "Next button not found");

    // Like / dislike
    const likeKnown = state.like !== null;
    setIcon(like, state.like === "LIKE" ? "liked" : "like");
    setIcon(dislike, state.like === "DISLIKE" ? "disliked" : "dislike");
    showToggle(like, "Like", state.like === "LIKE", state.available.like, likeKnown);
    showToggle(dislike, "Dislike", state.like === "DISLIKE", state.available.dislike, likeKnown);
    if (state.available.like && likeKnown) {
      setLabel(like, state.like === "LIKE" ? "Remove like" : "Like");
    }
    if (state.available.dislike && likeKnown) {
      setLabel(dislike, state.like === "DISLIKE" ? "Remove dislike" : "Dislike");
    }

    // Shuffle: lit while on. Plain "Shuffle" otherwise, not "off", because some
    // versions of YouTube Music don't report a state.
    showToggle(shuffle, "Shuffle", state.shuffle, state.available.shuffle, true);
    if (state.available.shuffle) setLabel(shuffle, state.shuffle ? "Shuffle: on" : "Shuffle");

    // Repeat: off / all / one
    setIcon(repeat, state.repeat === "ONE" ? "repeatOne" : "repeat");
    showToggle(repeat, "Repeat", state.repeat === "ALL" || state.repeat === "ONE",
      state.available.repeat, state.repeat !== null);
    if (state.available.repeat && state.repeat !== null) {
      setLabel(repeat, { NONE: "Repeat: off", ALL: "Repeat: all", ONE: "Repeat: one" }[state.repeat]);
    }

    // Volume and mute
    if (!adjustingVolume && state.volume !== null) volumeBar.value = String(state.volume);
    volumeBar.disabled = !state.volumeControl;
    volumeBox.classList.toggle("muted", Boolean(state.muted));
    setIcon(mute, state.muted ? "muted" : "volume");
    mute.classList.toggle("unknown", !state.volumeControl);
    setLabel(
      mute,
      state.volumeControl ? (state.muted ? "Unmute" : "Mute") : "YouTube Music volume control not found",
    );
  }

  // ---------- errors ----------

  let errorTimer = 0;
  function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
    win.clearTimeout(errorTimer);
    errorTimer = win.setTimeout(() => (errorBanner.hidden = true), 4000);
  }

  return { render, showError };
}
