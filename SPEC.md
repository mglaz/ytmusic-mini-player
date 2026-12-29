# Mini-Player for YouTube Music: Spec (v1.5, 2026-12-29)

Status: **approved by Maciej, 2026-12-09**. Building can start. The open question at the bottom uses the proposal until Maciej changes it.

v1.1 (2026-12-09): updated with the spike results and Maciej's decisions after them: 5:1 layout, black bars on resize, volume through YouTube Music's own control, title bar / Alt+drag for moving. Details in DECISIONS.md.

v1.2 (2026-12-09): toolbar button dropped from v1 (Firefox won't open the window from it). MVP agreed done by Maciej; released as 0.1.0.

v1.3 (2026-12-09): shuffle has no on/off state to show; pre-publishing task list; macOS/Windows check.

v1.4 (2026-12-15): 1.0.0 release prepared for addons.mozilla.org: new name, extension icon, in-page note instead of alert(), CI, build script, CHANGELOG, store listing draft.

v1.5 (2026-12-29): shuffle shows as on or off, now that YouTube Music reports it.

## Goal
A Firefox extension that "unpins" the YouTube Music player bar into a small floating window that stays above every other window, like Firefox's video picture-in-picture, so music can be controlled without switching back to the YouTube Music tab.

## Scope
- In: Firefox desktop (151 or newer), music.youtube.com only.
- Out for v1: youtube.com videos, Chrome (likely works later with small changes, not tested in v1), mobile, customising which controls show (planned for v2). Publishing on addons.mozilla.org is in scope from v1.4 (release 1.0.0).

## How it works (technical approach)
- **Floating window:** the browser's Document Picture-in-Picture API. Firefox shipped it in version 151 (May 2026). It opens an always-on-top window that can hold any HTML, which is exactly what this needs. Chrome has had it since 2023.
- **Reading state:** a content script on music.youtube.com reads the now-playing state from the page: the `<video>` element (time, duration, volume, mute), the Media Session metadata (title, artist, album, artwork), and the player bar (like/dislike and repeat state).
- **Controlling playback:** YouTube Music stays the source of truth and its own UI stays in sync. Per control:
  - Play/pause and seek: through the `<video>` element (a standard browser API; YouTube Music follows it).
  - Next, previous, like, dislike, shuffle, repeat: click YouTube Music's real buttons. They're found by their HTML (selectors in `src/selectors.js`), never by screen position. Prefer YouTube Music's element and class names, not text labels (those change with the UI language) or button order.
  - Volume and mute: through YouTube Music's own volume control (its player's volume methods). Spike 1 showed that setting volume on the `<video>` element does survive song changes, but YouTube Music's volume slider doesn't follow it, so the two would disagree.
  - If a button can't be found, the mini-player says so (for example "Shuffle button not found") instead of silently doing nothing.
- **Shown state is confirmed state:** the mini-player shows what YouTube Music reports, not what it assumes a click did.
- **Updates:** time and progress refresh every second, everything else updates on change.

## Ways to open it
1. **Button in the YouTube Music player bar** (next to the volume/repeat/shuffle icons), with a picture-in-picture icon. Primary.
2. ~~Toolbar button~~: dropped from v1 (Maciej, 2026-12-09). Firefox only opens the window after a click inside the page, and a toolbar click doesn't count (spike 2: "requires user activation"). A fallback that flashed the in-page button worked, but Maciej preferred no toolbar button for now.

## Mini-player contents
- Album cover, song title, artist, album name
- Progress bar with elapsed / total time, updated every second; click to seek
- Previous, play/pause, next
- Like, dislike (state shown, toggles)
- Shuffle (lit while YouTube Music reports it as on), repeat (state shown, cycles off / all / one like YouTube Music)
- Mute toggle and volume slider (vertical)

## Layout (agreed 2026-12-09, made 5:1 the same day)
Five times as wide as tall (Maciej tried 4:1 and asked for flatter, so it covers less of the screen):

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ┌──────┐  Song title                                                  ┃  │
│ │album │  Artist · Album                                              ●  │
│ │cover │  1:23 ━━━━━━━━━━━━━━━━━━●──────────────────────────── 3:45   ┃  │
│ └──────┘   👎  👍              ⏮   ⏯   ⏭              🔀  🔁         🔈  │
└──────────────────────────────────────────────────────────────────────────┘
```

- Left: cover, full height.
- Middle, top to bottom: title; "artist · album" (long text is cut off with "…"); progress bar with elapsed and total time, click to seek; three groups of buttons: dislike, like | previous, play/pause, next | shuffle, repeat.
- Right edge: vertical volume bar with the mute button under it.

## Window behaviour
- **Resizing:** the whole layout scales as one piece, both axes at the same rate, like zooming a picture. No rearranging at different sizes. If the window is dragged to a different shape, the content stays in proportion, centred, with black bars filling the extra space (like video picture-in-picture). The window's shape can't be locked: Firefox only lets a page reshape its PiP window within a few seconds of a click inside it (spike 1).
- **Moving:** by the title bar Firefox gives the window, or Alt+drag anywhere (a desktop feature on Linux Mint). The window can't be borderless and page content can't move it (spike 1).
- **Opening:** always asks Firefox for the default size and place, not the last window's (since 2026-12-29: it sometimes reopened filling the screen).
- **Lost window:** "Reopen": clicking the in-page button while the mini-player is open closes it and opens it again, asking Firefox for its default place. The extension can't move or centre the window itself (`moveTo` is ignored, spike 1).

## Icons
- Inside the mini-player: Google's Material Symbols (Apache 2.0, the style YouTube Music uses), bundled in the extension, never loaded from the network.
- In-page button: a "pop-out window" symbol (a rectangle with a smaller one in the corner) with a music note.
- Extension icon (Add-ons page and store, 48 and 96 px): a dark rounded square with a progress bar and previous / pause / next, made by Maciej with Google Gemini. Source at 512 px in `assets/icon-512.png`, outside `src` so it doesn't ship.
- If the window can't open, a note appears on the page next to the in-page button (not an `alert()`), saying what to do in plain words. It stays until clicked, or until the window opens.

## Definition of done (v1)
A demo, on Maciej's machine, in Firefox, playing YouTube Music:
1. The mini-player opens from the in-page button and floats above other apps (checked with another app focused on top).
2. It shows cover, title, artist, album, progress and time, all matching YouTube Music, and they update when the song changes.
3. Every control works and its state matches YouTube Music both ways (change it in the mini-player, YouTube Music updates; change it in YouTube Music, the mini-player updates): prev, play/pause, next, seek, like, dislike, shuffle, repeat, mute, volume. Shuffle's state comes from the player bar's `shuffle-on` attribute; where YouTube Music doesn't set it, shuffle never shows as on.
4. Resizing the window scales the whole layout evenly and keeps it usable at small and large sizes.
5. Closing the mini-player or the YouTube Music tab leaves nothing broken; it can be reopened.
6. The extension asks only for access to music.youtube.com.
7. A short manual test checklist in the repo, run and ticked before calling it done.

## Guardrails
- Permissions: music.youtube.com only. No data leaves the browser, no analytics, no external requests.
- Don't touch YouTube Music beyond adding one button.

## Decided
- Repo: `mglaz/ytmusic-mini-player`, public, MIT licence.
- Tooling: plain JavaScript, no framework or build step. Node is used only for dev tools (`web-ext` to run, lint and package; a test runner). This is the JavaScript version of a Python venv: dev tools are installed into the project folder, not globally.

## To check during setup (Claude Code does this on Maciej's machine)
- Firefox version is 151 or newer.
- Operating system, and on Linux whether the desktop session is X11 or Wayland. On Wayland, some desktops don't let apps keep a window on top. **First build step is a spike:** open a Document Picture-in-Picture window from a button on music.youtube.com and confirm it stays above another app. If it doesn't, stop and rethink before building the rest.
- Whether the toolbar icon can open the window (second spike). Result: no, Firefox requires a click in the page; the fallback (focus tab, flash in-page button) works.
- In the first spike, also check: does the window have a title bar, or can it be dragged from anywhere? Can its shape (aspect ratio) be kept when resizing? Can it be moved to the centre of the screen (for "Reopen")?
- **Spike 1 results (2026-12-09, Firefox 162, X11/Cinnamon):** stays on top of other apps; has a Firefox title bar; Alt+drag works; shape can't be locked; can't be moved from code; `<video>` volume survives song changes but YouTube Music's slider doesn't follow it.

## Open questions
- ~~Default window size and position~~: 600 x 120 (5:1), placed by the browser. Used through the MVP test without complaint.

## Before publishing on addons.mozilla.org
- [x] A build command that produces the installable file (`npm run build`), and extension icons (48 and 96 px) in the manifest.
- [x] Automatic checks on GitHub (`npm run check` on every pull request and push to main).
- [x] A CHANGELOG, and a short privacy statement for the listing (in `docs/amo-listing.md`).
- [x] Recheck the `npm audit` warnings in the dev tools (2026-12-15: now 8 moderate, all inside web-ext's own dependencies, still dev-only; left as is).
- [x] A test that `package.json` and `manifest.json` carry the same version.
- [ ] Tests for the page-button code (`src/content.js`). Only the new page note is tested so far; the rest is left for later.
- [x] A name ("Mini-Player for YouTube Music") and a logo.
- [ ] Find out what Mozilla's review checks (reviewer notes drafted in `docs/amo-listing.md`).

## To check later
- (Maciej, 2026-12-09) macOS and Windows. Firefox extensions are cross-platform, so no port should be needed, but it has only been tested on Linux (X11). Check that the window stays on top, the layout scales, and the controls work. Alt+drag is a Linux desktop feature and won't apply there.
- (Maciej, 2026-12-09) Does it work signed out of YouTube Music? Expected: playback controls work, like/dislike make YouTube Music ask you to sign in. Test in a private window with the extension allowed there. Not tested yet.

## Future ideas (not v1)

### Planned for v2 (Maciej, 2026-12-09)
Goal: YouTube Music without a visible tab, so the mini-player is all you see.
- **The tab becomes the mini-player.** Instead of a separate floating window next to a full tab, the YouTube Music tab itself is turned into the compact player, with a button to pop it back out into a normal browser window. Needs a spike: an extension can move a tab into its own small window, but that window isn't always on top by itself, and the floating Document PiP window closes if its tab closes.
- **Choose music without the YouTube Music page:** playlist bookmarks, and a box to paste a playlist link, in the extension's menu. Play with or without shuffle.
- **Start a mix from a song you like:** a button in the mini-player that starts YouTube Music's mix (radio) based on the current song.

### Other ideas
- (Maciej, 2026-12-09) Different layouts to choose from: even wider, square, tall.
- Customise which controls the mini-player shows.
- (Maciej, 2026-12-09) Clicking the cover or title jumps back to the YouTube Music tab.
- (Maciej, 2026-12-09) Run YouTube Music out of sight, in a separate hidden or minimal browser window, so the music tab isn't a distraction. Keep bookmarked playlists, or paste a playlist link, and play it with or without shuffle from the mini-player, with all the other controls.
- (Maciej, 2026-12-09) Designable, dynamic backgrounds for the mini-player: flowing red motion (colour selectable), cursor-reactive, music-reactive, and colours taken from the album cover.
- (Maciej, 2026-12-09) A toolbar button that does something useful (for example a quick-controls menu). It can't open the floating window itself.
- (Maciej, 2026-12-09) Optional one-line text: title, artist and album on the same row, scrolling sideways (like a news ticker) when they don't fit.
- (Maciej, 2026-12-09) Borderless look: hide Firefox's address strip and the title bar. Not possible from the extension; possible as an optional personal tweak (`userChrome.css` for the strip, removing the window manager's title bar on X11), with documented trade-offs. Maciej decided not to try the personal tweak (2026-12-09).
