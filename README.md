# Mini-Player for YouTube Music

A Firefox extension that "unpins" the YouTube Music player bar into a small floating window that stays above every other window, like Firefox's video picture-in-picture, so music can be controlled without switching back to the YouTube Music tab.

**Status: 1.0.0, [available on addons.mozilla.org](https://addons.mozilla.org/en-US/firefox/addon/miniplayer-for-youtube-music/).** Repository name: ytmusic-mini-player.

Not affiliated with Google or YouTube. YouTube Music is a trademark of Google LLC.

## What it does
- Adds a pop-out button to YouTube Music's player bar (the strip at the bottom of the page with play/pause and the song info). Click it and a small, wide (5:1) window opens and stays on top of other apps.
- Shows the cover, title, artist, album, progress and time, updated live.
- Controls: previous, play/pause, next, seek, like, dislike, shuffle, repeat (off / all / one), volume and mute. Everything stays in sync with YouTube Music both ways.
- Resizing scales the whole player evenly; extra space becomes black bars.
- If YouTube Music changes its page and a control can't be found, the mini-player says which one.

## Try it
Needs Firefox 151 or newer (for Document Picture-in-Picture).

Install it from [addons.mozilla.org](https://addons.mozilla.org/en-US/firefox/addon/miniplayer-for-youtube-music/), then follow step 3.

To run it from source instead:

1. Clone this repo.
2. In Firefox, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on…** and pick `src/manifest.json`.
3. Open https://music.youtube.com, play something, and click the pop-out icon in the player bar at the bottom of the page, next to the volume control.

The extension only has access to music.youtube.com. It sends nothing anywhere and has no analytics.

## Known limits
- The window has Firefox's title bar and address strip. Browsers don't let pages or extensions remove them (it's a safety feature).
- Firefox only opens the window after a click inside the page, so there's no toolbar button.
- Moving the window: drag its title bar, or Alt+drag anywhere on Linux desktops that support it.

## Development
Plain JavaScript, no build step. Node is only for dev tools.

```
npm install
npm run check   # eslint + web-ext lint + tests
npm run dev     # opens a temporary Firefox profile with the extension
npm run build   # makes the zip for addons.mozilla.org in web-ext-artifacts/
```

- [SPEC.md](SPEC.md): what's being built and why.
- [DECISIONS.md](DECISIONS.md): decision log.
- [CHANGELOG.md](CHANGELOG.md): what changed in each version.
- [docs/manual-test.md](docs/manual-test.md): the manual test checklist.

## Plans
More to come: optional one-line scrolling titles, designable backgrounds, and more. See "Future ideas" in [SPEC.md](SPEC.md).

## Licence
[MIT](LICENSE). Player icons: Google Material Symbols, [Apache 2.0](src/icons/LICENSE-material-symbols.txt). Extension icon (`src/icons/icon-*.png`, source in `assets/`): made for this project with Google Gemini.
