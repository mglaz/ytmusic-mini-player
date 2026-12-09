# YouTube Music Mini-Player: Spec (v1.0, 2026-12-09)

Status: **approved by Maciej, 2026-12-09**. Building can start. The open question at the bottom uses the proposal until Maciej changes it.

## Goal
A Firefox extension that "unpins" the YouTube Music player bar into a small floating window that stays above every other window, like Firefox's video picture-in-picture, so music can be controlled without switching back to the YouTube Music tab.

## Scope
- In: Firefox desktop (151 or newer), music.youtube.com only.
- Out for v1: youtube.com videos, Chrome (likely works later with small changes, not tested in v1), mobile, customising which controls show (planned for v2), publishing on addons.mozilla.org.

## How it works (technical approach)
- **Floating window:** the browser's Document Picture-in-Picture API. Firefox shipped it in version 151 (May 2026). It opens an always-on-top window that can hold any HTML, which is exactly what this needs. Chrome has had it since 2023.
- **Reading state:** a content script on music.youtube.com reads the now-playing state from the page: the `<video>` element (time, duration, volume, mute), the Media Session metadata (title, artist, album, artwork), and the player bar (like/dislike, shuffle, repeat state).
- **Controlling playback:** YouTube Music stays the source of truth and its own UI stays in sync. Per control:
  - Play/pause and seek: through the `<video>` element (a standard browser API; YouTube Music follows it).
  - Next, previous, like, dislike, shuffle, repeat: click YouTube Music's real buttons. They're found by their HTML (selectors in `src/selectors.js`), never by screen position. Prefer YouTube Music's element and class names, not text labels (those change with the UI language) or button order.
  - Volume and mute: to be decided by an early test. Setting it on the `<video>` element may get reset by YouTube Music when the song changes; if so, use YouTube Music's own volume control.
  - If a button can't be found, the mini-player says so (for example "Shuffle button not found") instead of silently doing nothing.
- **Shown state is confirmed state:** the mini-player shows what YouTube Music reports, not what it assumes a click did.
- **Updates:** time and progress refresh every second, everything else updates on change.

## Ways to open it
1. **Button in the YouTube Music player bar** (next to the volume/repeat/shuffle icons), with a picture-in-picture icon. Primary.
2. **Toolbar button** (extension icon, top right of Firefox). Needs a spike: the API only opens a window in response to a click *in the page*, so a toolbar click may not be allowed to open it directly. If it can't, the toolbar button focuses the YouTube Music tab and highlights the in-page button.

## Mini-player contents
- Album cover, song title, artist, album name
- Progress bar with elapsed / total time, updated every second; click to seek
- Previous, play/pause, next
- Like, dislike (state shown, toggles)
- Shuffle, repeat (state shown, repeat cycles off / all / one like YouTube Music)
- Mute toggle and volume slider (vertical)

## Layout (agreed 2026-12-09)
About twice as wide as tall:

```
┌───────────────────────────────────────────────┐
│ ┌────────┐  Song title                    ┃   │
│ │ album  │  Artist · Album                ┃   │
│ │ cover  │                                ●   │
│ └────────┘                                ┃   │
│ 1:23 ━━━━━━━━━━●────────────────── 3:45   ┃   │
│  👎  👍     ⏮   ⏯   ⏭     🔀  🔁         🔈   │
└───────────────────────────────────────────────┘
```

- Top: cover on the left, title and "artist · album" beside it. Long text is cut off with "…".
- Middle: progress bar with elapsed and total time; click to seek.
- Bottom row, three groups: dislike, like | previous, play/pause, next | shuffle, repeat.
- Right edge: vertical volume bar with the mute button under it.

## Window behaviour
- **Resizing:** the whole layout scales as one piece, both axes at the same rate, like zooming a picture. No rearranging at different sizes. If the window is dragged to a different shape, the content stays in proportion, centred, with plain background filling the extra space. Whether the window's shape can be locked is a spike question (see below).
- **Moving:** the user drags the window around the screen. Whether that's by a title bar or by click-and-drag anywhere depends on what Firefox gives this kind of window (spike question).
- **Lost window:** a "Reopen" action closes the mini-player and opens it again where Firefox places new windows. The extension can't move the window itself; whether centring it is possible is checked in the spike.

## Icons
- Inside the mini-player: Google's Material Symbols (Apache 2.0, the style YouTube Music uses), bundled in the extension, never loaded from the network.
- In-page button and toolbar icon: a "pop-out window" symbol (a rectangle with a smaller one in the corner) with a music note.

## Definition of done (v1)
A demo, on Maciej's machine, in Firefox, playing YouTube Music:
1. The mini-player opens from the in-page button and floats above other apps (checked with another app focused on top).
2. It shows cover, title, artist, album, progress and time, all matching YouTube Music, and they update when the song changes.
3. Every control works and its state matches YouTube Music both ways (change it in the mini-player, YouTube Music updates; change it in YouTube Music, the mini-player updates): prev, play/pause, next, seek, like, dislike, shuffle, repeat, mute, volume.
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
- Whether the toolbar icon can open the window (second spike).
- In the first spike, also check: does the window have a title bar, or can it be dragged from anywhere? Can its shape (aspect ratio) be kept when resizing? Can it be moved to the centre of the screen (for "Reopen")?

## Open questions
- Default window size and position (proposal: 360 x 180 to match the roughly 2:1 layout, let the browser place it; Firefox remembers the size).

## Future ideas (not v1)
- Customise which controls the mini-player shows.
- (Maciej, 2026-12-09) Clicking the cover or title jumps back to the YouTube Music tab.
- (Maciej, 2026-12-09) Run YouTube Music out of sight, in a separate hidden or minimal browser window, so the music tab isn't a distraction. Keep bookmarked playlists, or paste a playlist link, and play it with or without shuffle from the mini-player, with all the other controls.
