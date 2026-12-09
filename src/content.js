// SPIKE 1 (SPEC.md "To check during setup"): open a Document Picture-in-Picture
// window from a button on music.youtube.com and answer:
//   - does it stay on top of other apps?
//   - how is it dragged (title bar or anywhere)?
//   - can its shape be kept when resizing (can we snap it back to RATIO:1)?
//   - can it be moved to the centre of the screen (window.moveTo)?
//   - does a volume set on <video> survive a song change?
// This is test scaffolding, not the mini-player. It gets replaced once the
// results are in. Uses SELECTORS from selectors.js (loaded first).

(() => {
  "use strict";

  const TAG = "[ytmp-spike]";
  const BUTTON_ID = "ytmp-spike-open";
  // Width:height ratio under trial. 2:1 in SPEC.md; Maciej asked to try 4:1.
  const RATIO = 4;
  const PIP_SIZE = { width: 600, height: 150 };

  // ---------- log (shown in the PiP window and in the page console) ----------

  const logLines = [];
  let logView = null; // <pre> inside the PiP window, when open

  function log(message) {
    const t = new Date().toTimeString().slice(0, 8);
    const line = `${t}  ${message}`;
    logLines.push(line);
    console.log(TAG, message);
    if (logView) {
      logView.append(logView.ownerDocument.createTextNode(line + "\n"));
      logView.scrollTop = logView.scrollHeight;
    }
  }

  // ---------- in-page button ----------

  function makeIcon(doc) {
    // "Pop-out window" symbol: outer frame with a smaller filled box in the corner.
    const ns = "http://www.w3.org/2000/svg";
    const svg = doc.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "24");
    svg.setAttribute("height", "24");
    svg.setAttribute("fill", "currentColor");
    const frame = doc.createElementNS(ns, "path");
    frame.setAttribute(
      "d",
      "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5zm2 0v14h14V5H5z",
    );
    const inner = doc.createElementNS(ns, "rect");
    for (const [k, v] of Object.entries({ x: 11, y: 11, width: 7, height: 5, rx: 1 })) {
      inner.setAttribute(k, String(v));
    }
    svg.append(frame, inner);
    return svg;
  }

  function makeButton(floating) {
    const btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.type = "button";
    btn.title = "Open mini-player (spike)";
    btn.setAttribute("aria-label", "Open mini-player (spike)");
    btn.append(makeIcon(document));
    // Styled through CSSOM (element.style), which page CSP doesn't block.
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
    btn.addEventListener("click", () => openPip("in-page button"));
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
      if (buttonPlacement !== "player bar") log("Button added to the player bar.");
      buttonPlacement = "player bar";
    } else {
      document.body.append(makeButton(true));
      if (buttonPlacement !== "floating") {
        log(
          `Player bar not found (selector "${SELECTORS.playerBarRightControls}"). ` +
            "Showing a floating red button bottom-right instead.",
        );
      }
      buttonPlacement = "floating";
    }
  }

  // ---------- opening the PiP window ----------

  // Firefox content scripts see the page through "Xray" wrappers. The API is
  // normally visible directly; if not, reach into the page world.
  function getDocPipApi() {
    if (window.documentPictureInPicture) {
      return { api: window.documentPictureInPicture, world: "content script" };
    }
    const pageApi = window.wrappedJSObject?.documentPictureInPicture;
    if (pageApi) return { api: pageApi, world: "page (wrappedJSObject)" };
    return null;
  }

  // Returns { opened: true } or { opened: false, error }. `via` says what
  // triggered it, for the log. Alerts only for the in-page button, since the
  // toolbar path shows its own message.
  async function openPip(via) {
    const fail = (error) => {
      log(`Open via ${via} failed: ${error}`);
      if (via === "in-page button") alert(`Mini-player spike: could not open the window.\n${error}`);
      return { opened: false, error };
    };
    const found = getDocPipApi();
    if (!found) return fail("documentPictureInPicture is NOT available in this Firefox.");
    let options = { ...PIP_SIZE };
    if (found.world !== "content script") options = cloneInto(options, window);
    let pip;
    try {
      // Needs user activation: a recent click or key press inside this page.
      pip = await found.api.requestWindow(options);
    } catch (err) {
      return fail(`${err?.name}: ${err?.message}`);
    }
    log(`PiP window opened via ${via} (API reached from: ${found.world}).`);
    buildPipUi(pip);
    return { opened: true };
  }

  // ---------- spike 2: requests from the toolbar button (background.js) ----------

  // Fallback from SPEC.md: if the toolbar can't open the window, point at the
  // in-page button instead.
  function highlightButton(reason) {
    const btn = document.getElementById(BUTTON_ID);
    const toast = document.createElement("div");
    toast.textContent =
      `Toolbar button couldn't open the mini-player (${reason}). ` +
      (btn ? "Click the highlighted button." : "In-page button not found either.");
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
    log(`Toolbar button clicked (YouTube Music tab was ${message.tabWasActive ? "already active" : "in the background"}).`);
    return openPip(`toolbar (${message.tabWasActive ? "tab active" : "tab focused first"})`).then(
      (result) => {
        if (!result.opened) highlightButton(result.error);
        return result;
      },
    );
  });

  // ---------- PiP window contents ----------

  const PIP_CSS = `
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; }
    body { font: 12px/1.4 system-ui, sans-serif; background: #111; color: #eee;
           display: flex; flex-direction: column; gap: 6px; padding: 6px; overflow: auto; }
    .stage { flex: 0 0 auto; display: flex; justify-content: center; }
    .box { width: min(100%, 440px); aspect-ratio: ${RATIO} / 1; border: 2px dashed #f55;
           display: flex; align-items: center; justify-content: center; text-align: center;
           padding: 4px; }
    .row { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
    button { font: inherit; padding: 3px 8px; }
    input[type=range] { flex: 1; min-width: 80px; }
    pre { flex: 1 0 80px; margin: 0; background: #000; padding: 4px; overflow: auto;
          white-space: pre-wrap; font-size: 11px; }
  `;

  function buildPipUi(win) {
    const doc = win.document;
    const el = (tag, props = {}, ...children) => {
      const node = doc.createElement(tag);
      Object.assign(node, props);
      node.append(...children);
      return node;
    };

    const style = el("style", { textContent: PIP_CSS });
    doc.head.append(style);
    doc.title = "Mini-player spike";

    const sizeInfo = el("div");
    const box = el("div", { className: "box" }, sizeInfo);

    const centreBtn = el("button", { textContent: "Centre window" });
    const snapBtn = el("button", { textContent: `Snap to ${RATIO}:1 now` });
    const autoSnap = el("input", { type: "checkbox" });
    const autoSnapLabel = el("label", {}, autoSnap, ` auto-snap to ${RATIO}:1 after resize`);

    const volSlider = el("input", { type: "range", min: "0", max: "100", step: "1" });
    const volInfo = el("span");

    const copyBtn = el("button", { textContent: "Copy log" });
    logView = el("pre");
    logView.append(doc.createTextNode(logLines.join("\n") + "\n"));

    doc.body.append(
      el("div", { className: "stage" }, box),
      el("div", { className: "row" }, centreBtn, snapBtn, autoSnapLabel),
      el("div", { className: "row" }, el("span", { textContent: "Volume:" }), volSlider, volInfo),
      el("div", { className: "row" }, copyBtn, el("span", { textContent: "Log:" })),
      logView,
    );

    // If the page's security policy blocked our <style>, say so.
    if (win.getComputedStyle(doc.body).display !== "flex") {
      log("WARNING: styles in the PiP window did not apply (blocked?).");
    }

    // --- live size / position readout ---
    const showSize = () => {
      const ratio = (win.innerWidth / win.innerHeight).toFixed(2);
      sizeInfo.textContent =
        `This box should stay ${RATIO}:1.\n` +
        `Window content ${win.innerWidth}×${win.innerHeight} (ratio ${ratio}), ` +
        `outer ${win.outerWidth}×${win.outerHeight}, at x=${win.screenX} y=${win.screenY}. ` +
        `Screen ${win.screen.availWidth}×${win.screen.availHeight}.`;
    };
    showSize();
    log(
      `Window: content ${win.innerWidth}×${win.innerHeight}, outer ${win.outerWidth}×${win.outerHeight}, ` +
        `at x=${win.screenX} y=${win.screenY}.`,
    );

    // --- centre (window.moveTo) ---
    centreBtn.addEventListener("click", () => {
      const s = win.screen;
      const x = Math.round((s.availLeft ?? 0) + (s.availWidth - win.outerWidth) / 2);
      const y = Math.round((s.availTop ?? 0) + (s.availHeight - win.outerHeight) / 2);
      const before = `x=${win.screenX} y=${win.screenY}`;
      try {
        win.moveTo(x, y);
      } catch (err) {
        log(`Centre: moveTo threw ${err?.name}: ${err?.message}`);
        return;
      }
      setTimeout(() => {
        const after = `x=${win.screenX} y=${win.screenY}`;
        const moved = before !== after;
        log(`Centre: asked for x=${x} y=${y}. Before ${before}, after ${after}. ${moved ? "MOVED" : "DID NOT MOVE"}.`);
        showSize();
      }, 400);
    });

    // --- snap to RATIO:1 (window.resizeTo) ---
    let snapping = false;
    const snap = (why) => {
      const chromeH = win.outerHeight - win.innerHeight;
      const wantOuterH = Math.round(win.innerWidth / RATIO) + chromeH;
      if (Math.abs(wantOuterH - win.outerHeight) <= 3) return;
      const before = `${win.innerWidth}×${win.innerHeight}`;
      snapping = true;
      try {
        win.resizeTo(win.outerWidth, wantOuterH);
      } catch (err) {
        snapping = false;
        log(`Snap (${why}): resizeTo threw ${err?.name}: ${err?.message}`);
        return;
      }
      setTimeout(() => {
        snapping = false;
        const after = `${win.innerWidth}×${win.innerHeight}`;
        log(`Snap (${why}): content ${before} → ${after}. ${before !== after ? "RESIZED" : "DID NOT RESIZE"}.`);
        showSize();
      }, 400);
    };
    snapBtn.addEventListener("click", () => snap("button"));

    let resizeTimer = 0;
    win.addEventListener("resize", () => {
      showSize();
      if (snapping || !autoSnap.checked) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => snap("auto"), 300);
    });

    // --- volume test ---
    const volume = startVolumeWatch(volSlider, volInfo);

    // --- copy log ---
    copyBtn.addEventListener("click", async () => {
      const text = logLines.join("\n");
      try {
        await win.navigator.clipboard.writeText(text);
        copyBtn.textContent = "Copied!";
      } catch {
        // Fall back: select the text so it can be copied with Ctrl+C.
        const range = doc.createRange();
        range.selectNodeContents(logView);
        win.getSelection().removeAllRanges();
        win.getSelection().addRange(range);
        copyBtn.textContent = "Selected, press Ctrl+C";
      }
      setTimeout(() => (copyBtn.textContent = "Copy log"), 2000);
    });

    win.addEventListener("pagehide", () => {
      volume.stop();
      logView = null;
      log("PiP window closed.");
    });
  }

  // ---------- volume: does a value set on <video> survive a song change? ----------

  function startVolumeWatch(slider, info) {
    let video = null;
    let lastSetByUs = null; // volume (0..1) we last set, or null
    let lastSong = null;

    const pct = (v) => `${Math.round(v * 100)}%`;
    const songTitle = () => navigator.mediaSession?.metadata?.title || "(unknown)";
    const ytmSlider = () => {
      const s = document.querySelector(SELECTORS.volumeSlider);
      if (!s) return "not found";
      return s.getAttribute("aria-valuenow") ?? s.getAttribute("value") ?? "?";
    };
    const refreshInfo = () => {
      if (!video) {
        info.textContent = "no <video> yet";
        return;
      }
      info.textContent = `video ${pct(video.volume)}${video.muted ? " (muted)" : ""} · YTM slider ${ytmSlider()}`;
      slider.value = String(Math.round(video.volume * 100));
    };

    const onVolumeChange = () => {
      const v = video.volume;
      let note = "";
      if (lastSetByUs !== null && Math.abs(v - lastSetByUs) > 0.005) {
        note = `  <-- CHANGED BY SOMETHING ELSE (we set ${pct(lastSetByUs)})`;
        lastSetByUs = null; // report each override once
      }
      log(`volumechange: video ${pct(v)}${video.muted ? " muted" : ""}, YTM slider ${ytmSlider()}, song "${songTitle()}"${note}`);
      refreshInfo();
    };

    const onLoadStart = () => {
      log(`New track loading (loadstart). video volume ${pct(video.volume)}, song "${songTitle()}"`);
    };

    const attachVideo = () => {
      const v = document.querySelector(SELECTORS.video);
      if (v === video) return;
      if (video) {
        video.removeEventListener("volumechange", onVolumeChange);
        video.removeEventListener("loadstart", onLoadStart);
      }
      if (!v) {
        if (video) log(`<video> element disappeared (selector "${SELECTORS.video}").`);
        video = null;
        return;
      }
      log(video ? "A NEW <video> element replaced the old one." : `Found <video>, volume ${pct(v.volume)}.`);
      video = v;
      video.addEventListener("volumechange", onVolumeChange);
      video.addEventListener("loadstart", onLoadStart);
      refreshInfo();
    };

    slider.addEventListener("input", () => {
      if (!video) return;
      lastSetByUs = Number(slider.value) / 100;
      video.volume = lastSetByUs;
    });
    slider.addEventListener("change", () => {
      if (video) log(`We set video volume to ${slider.value}%.`);
    });

    if (document.querySelector(SELECTORS.volumeSlider) === null) {
      log(`YouTube Music volume slider not found (selector "${SELECTORS.volumeSlider}").`);
    }

    const tick = () => {
      attachVideo();
      const song = songTitle();
      if (song !== lastSong) {
        if (lastSong !== null) {
          log(`Song changed to "${song}". video volume now ${video ? pct(video.volume) : "?"}, YTM slider ${ytmSlider()}`);
        }
        lastSong = song;
      }
      refreshInfo();
    };
    tick();
    const timer = setInterval(tick, 500);

    return {
      stop() {
        clearInterval(timer);
        if (video) {
          video.removeEventListener("volumechange", onVolumeChange);
          video.removeEventListener("loadstart", onLoadStart);
        }
      },
    };
  }

  // ---------- start ----------

  log("Spike loaded on music.youtube.com.");
  // The player bar is built by the page after load, and the page may rebuild
  // it, so keep checking that our button is there.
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
