// Entry point on music.youtube.com: adds the "open mini-player" button to the
// player bar, opens the Document Picture-in-Picture window, keeps it updated
// and runs its button presses against the page. Owns all state; the PiP
// window has no extension APIs (CLAUDE.md).

/* global SELECTORS, readState, pageActions, PageError, createMiniPlayer, MINI_PLAYER_SIZE, showPageNote, hidePageNote, cloneInto */

(() => {
  "use strict";

  const TAG = "[ytmusic-mini-player]";
  const BUTTON_ID = "ytmusic-mini-player-open";

  // ---------- in-page button ----------

  // "Pop-out window" with a music note.
  function makeOpenIcon() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    for (const d of [
      "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5zm2 0v14h14V5H5z",
      "M12 11h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z",
      "M9 6v4.3a1.8 1.8 0 1 0 1 1.6V8h2V6H9z",
    ]) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      svg.append(path);
    }
    return svg;
  }

  function makeButton(floating) {
    const btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.type = "button";
    btn.title = "Open mini-player (click again to reopen it in the default place)";
    btn.setAttribute("aria-label", "Open mini-player");
    btn.append(makeOpenIcon());
    // Styled through element.style (CSSOM), which page security policy doesn't block.
    Object.assign(btn.style, {
      background: "none",
      border: "none",
      color: "inherit",
      cursor: "pointer",
      padding: "8px",
      display: "inline-flex",
      alignItems: "center",
    });
    if (floating) {
      btn.title = "Open mini-player (its usual spot in the player bar wasn't found)";
      Object.assign(btn.style, {
        position: "fixed",
        right: "16px",
        bottom: "90px",
        zIndex: "9999",
        background: "#c00",
        color: "#fff",
        borderRadius: "50%",
      });
    }
    // Clicks on the player bar's background open YouTube Music's full player.
    // Keep our button's clicks from reaching it.
    for (const type of ["click", "mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend"]) {
      btn.addEventListener(type, (event) => event.stopPropagation());
    }
    btn.addEventListener("click", () => {
      // A clicked button keeps keyboard focus, and Space or Enter would then
      // "click" it again (reopening the mini-player). Let go of the focus.
      btn.blur();
      openMiniPlayer();
    });
    return btn;
  }

  let buttonPlacement = null; // "player bar" | "floating"

  function ensureButton() {
    const existing = document.getElementById(BUTTON_ID);
    const target = document.querySelector(SELECTORS.playerBarRightControls);
    if (existing && (buttonPlacement === "player bar" || !target)) return;
    existing?.remove();
    if (target) {
      target.prepend(makeButton(false));
      buttonPlacement = "player bar";
    } else {
      document.body.append(makeButton(true));
      if (buttonPlacement !== "floating") {
        console.warn(TAG, `Player bar not found ("${SELECTORS.playerBarRightControls}"); using a floating button.`);
      }
      buttonPlacement = "floating";
    }
  }

  // ---------- opening ----------

  // Firefox content scripts usually see the API directly; if not, use the page's.
  function getDocPipApi() {
    if (window.documentPictureInPicture) return { api: window.documentPictureInPicture, page: false };
    const pageApi = window.wrappedJSObject?.documentPictureInPicture;
    return pageApi ? { api: pageApi, page: true } : null;
  }

  let current = null; // { win, ui, stop, scheduleRender } while a window is open

  async function openMiniPlayer() {
    // A note on the page in plain words; the technical detail goes to the console.
    const fail = (message, detail) => {
      console.warn(TAG, "Opening failed:", detail ?? message);
      showPageNote(message, document.getElementById(BUTTON_ID));
    };
    const found = getDocPipApi();
    if (!found) {
      return fail("Couldn't open the mini-player: Document Picture-in-Picture is turned off or missing in this Firefox.");
    }

    // Always ask for the default size and place. Otherwise Firefox may bring back
    // the last window's, so one that was once maximized reopens filling the screen.
    let options = { ...MINI_PLAYER_SIZE, preferInitialWindowPlacement: true };
    if (found.page) options = cloneInto(options, window);

    let win;
    try {
      // Needs user activation: a recent click or key press inside this page.
      win = await found.api.requestWindow(options);
    } catch (err) {
      const message =
        err?.name === "NotAllowedError"
          ? "Firefox didn't allow the mini-player to open. Click the pop-out button again."
          : "Couldn't open the mini-player. Click the pop-out button to try again.";
      return fail(message, `${err?.name}: ${err?.message}`);
    }
    hidePageNote();
    current?.stop();
    current = attach(win);
  }

  // ---------- keeping the window up to date ----------

  function attach(win) {
    const instance = { win, ui: null, stop: null, scheduleRender: null };
    const ui = createMiniPlayer(win, (name, arg) => runAction(instance, name, arg));
    instance.ui = ui;

    let renderTimer = 0;
    const render = () => {
      renderTimer = 0;
      try {
        ui.render(readState());
      } catch (err) {
        console.error(TAG, "render failed:", err);
      }
    };
    const scheduleRender = () => {
      if (!renderTimer) renderTimer = setTimeout(render, 50);
    };
    instance.scheduleRender = scheduleRender;

    // <video> events, re-attached if YouTube Music swaps the element.
    const videoEvents = ["play", "pause", "volumechange", "durationchange", "loadedmetadata", "seeked", "emptied"];
    let video = null;
    const watchVideo = () => {
      const v = document.querySelector(SELECTORS.video);
      if (v === video) return;
      for (const e of videoEvents) video?.removeEventListener(e, scheduleRender);
      video = v;
      for (const e of videoEvents) video?.addEventListener(e, scheduleRender);
    };

    // Player bar changes: like, shuffle and repeat state, buttons appearing or going.
    const observer = new MutationObserver(scheduleRender);
    let observedBar = null;
    const watchBar = () => {
      const bar = document.querySelector(SELECTORS.playerBar);
      if (bar === observedBar) return;
      observer.disconnect();
      observedBar = bar;
      if (bar) observer.observe(bar, { attributes: true, subtree: true });
    };

    // Time and progress refresh every second (SPEC.md).
    const tick = () => {
      watchVideo();
      watchBar();
      scheduleRender();
    };
    tick();
    const timer = setInterval(tick, 1000);

    instance.stop = () => {
      clearInterval(timer);
      clearTimeout(renderTimer);
      observer.disconnect();
      for (const e of videoEvents) video?.removeEventListener(e, scheduleRender);
      if (current === instance) current = null;
    };
    win.addEventListener("pagehide", () => instance.stop());
    return instance;
  }

  function runAction(instance, name, arg) {
    try {
      pageActions[name](arg);
    } catch (err) {
      const message = err instanceof PageError ? err.message : `Couldn't ${name}: ${err?.message}`;
      console.warn(TAG, message, err);
      instance.ui.showError(message);
    }
    // Show what YouTube Music reports afterwards, not what we assume happened.
    setTimeout(instance.scheduleRender, 150);
    setTimeout(instance.scheduleRender, 600);
  }

  // ---------- start ----------

  // The player bar is built after load and may be rebuilt, so keep checking.
  let tries = 0;
  const waitForBar = setInterval(() => {
    tries += 1;
    if (document.querySelector(SELECTORS.playerBarRightControls) || tries >= 10) {
      clearInterval(waitForBar);
      ensureButton();
      setInterval(ensureButton, 2000);
    }
  }, 1000);
})();
