# addons.mozilla.org listing (draft)

Draft for the 1.0.0 submission. Paste each part into the matching field of Mozilla's form.

## Name
Mini-Player for YouTube Music

## Summary
(Max 250 characters. This one: 216.)

A small window that stays on top of your other apps, so you can see and control YouTube Music without switching tabs. Open it from the player bar at the bottom of YouTube Music. Not affiliated with Google or YouTube.

## Description
Mini-Player for YouTube Music unpins the player bar into a small, wide window that floats above every other window, like Firefox's picture-in-picture for videos. Keep working in another app and still see what's playing and control it.

**How to use it**
Open music.youtube.com, play something, and click the pop-out button in the player bar at the bottom of the page, where the play/pause button and song info are. The button looks like a window with a music note and sits next to the volume control. Click it again to reopen the window in its default place.

**What it shows**
- Cover, title, artist and album
- Progress bar and time, updated live

**What you can control**
- Previous, play/pause, next, and seek
- Like and dislike, shuffle, repeat (off / all / one)
- Volume and mute

Everything stays in sync both ways: change something in the mini-player and YouTube Music follows, and the other way round. Resizing the window scales the whole player evenly.

**Requirements and limits**
- Firefox 151 or newer (it uses Document Picture-in-Picture).
- The window only opens from a click on the YouTube Music page, so there is no toolbar button.
- The window has Firefox's title bar and address strip; extensions can't remove them.
- If YouTube Music changes its page and a control can't be found, the mini-player says which one instead of silently doing nothing.

**Privacy**
The extension only has access to music.youtube.com. It collects no data, makes no network requests and has no analytics.

Open source (MIT): https://github.com/mglaz/ytmusic-mini-player

Not affiliated with, endorsed by or sponsored by Google or YouTube. YouTube Music is a trademark of Google LLC.

## Categories
Photos, Music & Videos

## Support
- Support site / issues: https://github.com/mglaz/ytmusic-mini-player/issues
- Support email: leave empty, or fill in yourself.

## License
MIT

## Privacy policy
Not needed: the extension collects and sends no data, and the manifest declares `data_collection_permissions: none`. Leave the field empty.

## Release notes for 1.0.0
First public release.
- New name: Mini-Player for YouTube Music. Not affiliated with Google or YouTube.
- Extension icon.
- The shuffle button lights up while shuffle is on.
- The mini-player always opens at its default size, instead of sometimes filling the screen.
- If the mini-player can't open, a note on the YouTube Music page says so, instead of a pop-up box. Click the note to close it.

## Notes for reviewers
- **No build step, no minification, no third-party libraries.** The uploaded zip is the `src` folder of https://github.com/mglaz/ytmusic-mini-player as written (zipped with `web-ext build`). No source code upload is needed.
- **Permissions:** host access to `https://music.youtube.com/*` only. No other permissions, no background script, no remote code, no network requests.
- **Files** (content scripts, loaded in this order on music.youtube.com):
  - `selectors.js`: every YouTube Music selector and player method name used, in one place.
  - `icons.js`: SVG path data for Google Material Symbols (Apache 2.0, licence in `icons/`), bundled, not fetched.
  - `util.js`: small helpers (time formatting, picking the largest cover image).
  - `page.js`: reads the playback state from the page (`<video>`, Media Session metadata, player bar) and runs actions (clicks YouTube Music's own buttons; volume through YouTube Music's player via `wrappedJSObject`).
  - `mini-player.js`: builds the mini-player's DOM inside the Picture-in-Picture window. All text is set with `textContent`; no `innerHTML`.
  - `page-note.js`: a small note on the page if the window can't be opened.
  - `content.js`: adds the pop-out button to the player bar, opens the window with `documentPictureInPicture.requestWindow()` and keeps it updated.
- **How to test:**
  1. Firefox 151 or newer. Open https://music.youtube.com and play any song. Tested signed in; signed out should work for playback (like/dislike would ask to sign in) but hasn't been tested yet.
  2. Click the pop-out button in the player bar (window-with-music-note icon, near the volume control).
  3. A small 5:1 window opens and stays on top of other windows. Try play/pause, next, seek and volume; YouTube Music follows.
- `wrappedJSObject` is used for two things only: to call YouTube Music's own player volume methods (`getVolume`, `setVolume`, `mute`, `unMute`, `isMuted`), so YouTube Music's volume slider stays in sync; and as a fallback to reach `documentPictureInPicture` if the content script can't see it directly.
