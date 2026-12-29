# Manual test checklist

Run in Firefox (151+), signed in to YouTube Music, before each release (SPEC.md, "Definition of done").
Tick each box; write what went wrong next to any that fail.

## Setup
- [ ] `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → `src/manifest.json` (or **Reload** if already loaded).
- [ ] Open or reload https://music.youtube.com and play a song from a playlist or album (so next/previous have somewhere to go).

## Opening
- [ ] A pop-out icon (window with a music note) is in the player bar, near volume/repeat/shuffle. Not a red round button in the corner.
- [ ] Pressing Space afterwards pauses/plays the music and does NOT reopen the mini-player.
- [ ] Clicking it opens the mini-player (wide, short, 5:1), and YouTube Music's page stays as it was (the full player doesn't unroll).
- [ ] Clicking the player-bar icon while the mini-player is open closes it and opens a new one ("Reopen"). Note where it appears.

## Floating
- [ ] Click into another app (terminal, file manager) and make it large: the mini-player stays on top.
- [ ] Drag it by its title bar. Alt+drag from anywhere also moves it.

## Shows the right thing (compare with YouTube Music)
- [ ] Cover, title, artist and album match.
- [ ] Elapsed time counts up every second; total time matches.
- [ ] Skip to the next song in YouTube Music: cover, title, artist, album, time all update within about a second.
- [ ] Long titles are cut off with "…", not wrapped.

## Controls: mini-player → YouTube Music
- [ ] Play/pause: YouTube Music pauses and plays; icon matches.
- [ ] Click and drag on the progress bar: playback jumps there.
- [ ] Previous / next: YouTube Music changes song.
- [ ] Like: YouTube Music shows liked; click again removes it.
- [ ] Dislike: same.
- [ ] Shuffle: YouTube Music shuffles the queue. The mini-player's shuffle button lights up when YouTube Music's does and goes dark when it's turned off, whichever of the two you click.
- [ ] Repeat: cycles off → all → one → off, matching YouTube Music's repeat button.
- [ ] Volume bar: YouTube Music's volume slider moves with it, and the sound changes.
- [ ] Mute: YouTube Music mutes; icon changes; unmute restores.

## Controls: YouTube Music → mini-player
- [ ] Pause/play in YouTube Music: mini-player icon follows.
- [ ] Seek in YouTube Music: mini-player time follows.
- [ ] Like/dislike in YouTube Music: mini-player follows.
- [ ] Repeat in YouTube Music: mini-player follows.
- [ ] Volume and mute in YouTube Music: mini-player follows.

## Resizing
- [ ] Make the window bigger and smaller: everything scales together, nothing rearranges.
- [ ] Make it tall and narrow, then short and wide: layout stays 5:1, black bars fill the rest.
- [ ] Still usable when small (buttons clickable).

## Closing
- [ ] Maximize the mini-player (double-click its title bar), close it and open it again: it opens small, at its default size.
- [ ] Close the mini-player: YouTube Music keeps playing normally; the button reopens it.
- [ ] Close the YouTube Music tab: the mini-player closes too; reopening YouTube Music and the mini-player works.

## Errors
- [ ] No red error bar appeared during the tests above. (If one did, note its text: it names what wasn't found.)

## Permissions
- [ ] `about:addons` → Mini-Player for YouTube Music → Permissions: only music.youtube.com.

## Runs
- 2026-12-09, Maciej, Firefox 162 / Linux Mint (X11): all pass except: toolbar icon can't open the window directly (Firefox needs a click in the page; fallback message + flashing button works, as the spec allows), and the in-page button also opened YouTube Music's full player (fixed after this run, needs a recheck). Shuffle works.
- 2026-12-09, Maciej: shuffle confirmed working. MVP agreed done; toolbar button removed afterwards (not in this checklist any more).
- 2026-12-09: post-MVP fixes (PR #6) merged without a Firefox recheck. Still to check: Space after opening the mini-player pauses the music and doesn't reopen it.
