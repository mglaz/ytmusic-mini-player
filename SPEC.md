# YouTube Music Mini-Player: Spec (draft v0.2, 2026-12-09)

Status: **draft, not yet agreed**. Open questions at the bottom. No code until Maciej signs off on this file.

## Goal
A Firefox extension that "unpins" the YouTube Music player bar into a small floating window that stays above every other window, like Firefox's video picture-in-picture, so music can be controlled without switching back to the YouTube Music tab.

## Scope
- In: Firefox desktop (151 or newer), music.youtube.com only.
- Out for v1: youtube.com videos, Chrome (likely works later with small changes, not tested in v1), mobile, customising which controls show (planned for v2), publishing on addons.mozilla.org.

## How it works (technical approach)
- **Floating window:** the browser's Document Picture-in-Picture API. Firefox shipped it in version 151 (May 2026). It opens an always-on-top window that can hold any HTML, which is exactly what this needs. Chrome has had it since 2023.
- **Reading state:** a content script on music.youtube.com reads the now-playing state from the page: the `<video>` element (time, duration, volume, mute), the Media Session metadata (title, artist, album, artwork), and the player bar (like/dislike, shuffle, repeat state).
- **Controlling playback:** the mini-player's buttons trigger YouTube Music's own controls (clicks the real buttons, or sets volume on the player), so YouTube Music stays the source of truth and its own UI stays in sync.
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
- Mute toggle and volume slider
- Layout adapts to the window size (Maciej resizes the window; it scales from a compact strip to a larger cover-first view)

## Definition of done (v1)
A demo, on Maciej's machine, in Firefox, playing YouTube Music:
1. The mini-player opens from the in-page button and floats above other apps (checked with another app focused on top).
2. It shows cover, title, artist, album, progress and time, all matching YouTube Music, and they update when the song changes.
3. Every control works and its state matches YouTube Music both ways (change it in the mini-player, YouTube Music updates; change it in YouTube Music, the mini-player updates): prev, play/pause, next, seek, like, dislike, shuffle, repeat, mute, volume.
4. Resizing the window keeps the layout usable at small and large sizes.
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

## Open questions
- Default window size and position (proposal: 360 x 160, let the browser place it; Firefox remembers the size).

## Future ideas (not v1)
- Customise which controls the mini-player shows.
- (Maciej, 2026-12-09) Clicking the cover or title jumps back to the YouTube Music tab.
- (Maciej, 2026-12-09) Run YouTube Music out of sight, in a separate hidden or minimal browser window, so the music tab isn't a distraction. Keep bookmarked playlists, or paste a playlist link, and play it with or without shuffle from the mini-player, with all the other controls.
