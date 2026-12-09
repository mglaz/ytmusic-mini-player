// Entry point on music.youtube.com: adds the "open mini-player" button to the
// player bar, opens the Document Picture-in-Picture window, keeps it updated
// and runs its button presses against the page. Owns all state; the PiP
// window has no extension APIs (CLAUDE.md).

/* global SELECTORS, readState, pageActions, PageError, createMiniPlayer, MINI_PLAYER_SIZE, cloneInto */

(() => {
  "use strict";

  const TAG = "[ytmusic-mini-player]";
  const BUTTON_ID = "ytmusic-mini-player-open";

  // ---------- in-page button ----------

  // "Pop-out window" with a music note; same drawing as icons/popout-note.svg.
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
    btn.addEventListener("click", () => openMiniPlayer("in-page button"));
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

  // Returns { opened: true } or { opened: false, error }.
  async function openMiniPlayer(via) {
    const fail = (error) => {
      console.warn(TAG, `Opening via ${via} failed:`, error);
      if (via === "in-page button") alert(`Mini-player: could not open the window.\n${error}`);
      return { opened: false, error };
    };
    const found = getDocPipApi();
    if (!found) return fail("This Firefox doesn't support Document Picture-in-Picture (needs 151+).");

    let options = { ...MINI_PLAYER_SIZE };
    // "Reopen": if one is already open, ask for the default place, not the remembered one.
    if (current) options.preferInitialWindowPlacement = true;
    if (found.page) options = cloneInto(options, window);

    let win;
    try {
      // Needs user activation: a recent click or key press inside this page.
      win = await found.api.requestWindow(options);
    } catch (err) {
      return fail(`${err?.name}: ${err?.message}`);
    }
    current?.stop();
    current = attach(win);
    return { opened: true };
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

    // Player bar changes: like, repeat, shuffle state.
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

  // ---------- toolbar button (background.js) ----------

  // If the toolbar click can't open the window, point at the in-page button (SPEC.md).
  // Firefox only opens the window after a click inside the page, and a toolbar
  // click doesn't count (spike 2, 2026-12-09), so this is the usual outcome.
  function highlightButton(reason) {
    const btn = document.getElementById(BUTTON_ID);
    const toast = document.createElement("div");
    const userActivation = /user activation/i.test(reason);
    toast.textContent = userActivation
      ? "Firefox only opens the mini-player from a click on this page. " +
        (btn ? "Click the flashing button in the player bar." : "The player-bar button wasn't found either.")
      : `The mini-player couldn't open (${reason}). ` +
        (btn ? "Try the flashing button in the player bar." : "The player-bar button wasn't found either.");
    Object.assign(toast.style, {
      position: "fixed",
      right: "16px",
      bottom: "140px",
      maxWidth: "360px",
      zIndex: "10000",
      background: "#222",
      color: "#fff",
      border: "2px solid #f33",
      borderRadius: "8px",
      padding: "10px 14px",
      font: "14px/1.4 system-ui, sans-serif",
    });
    document.body.append(toast);
    let flashes = 0;
    const timer = setInterval(() => {
      flashes += 1;
      if (btn) btn.style.outline = flashes % 2 ? "3px solid #f33" : "none";
      if (flashes >= 16) {
        clearInterval(timer);
        if (btn) btn.style.outline = "none";
        toast.remove();
      }
    }, 500);
  }

  browser.runtime.onMessage.addListener((message) => {
    if (message?.type !== "toolbar-open") return undefined;
    const via = `toolbar (tab ${message.tabWasActive ? "was active" : "focused first"})`;
    return openMiniPlayer(via).then((result) => {
      if (!result.opened) highlightButton(result.error);
      return result;
    });
  });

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
