# Decision log (for the blog post)
Only what actually happened, with dates.

- 2026-12-08: Idea: floating mini-player for YouTube Music, like Firefox picture-in-picture. Maciej sent a screenshot of the YouTube Music player bar as the reference.
- 2026-12-08: Practice "plan first" applied: spec written before any code (SPEC.md).
- 2026-12-08: Scope: Firefox first, YouTube Music only, music only. Customising visible controls deferred to v2.
- 2026-12-08: Must float above every window, not just inside the browser.
- 2026-12-08: Research: Firefox 151 (May 2026) shipped the Document Picture-in-Picture API, so the always-on-top window can be done without a native helper app.
- 2026-12-08: "Done" defined by Maciej: a working demo that controls YouTube Music and shows all listed info, with every action working, scaling to screen size. Claude added: two-way state sync, resize behaviour, close/reopen, permissions check, manual test checklist.
- 2026-12-08: Two ways to open: button in the YouTube Music player bar, and the toolbar icon (toolbar needs a spike).
- 2026-12-09: Future idea logged: YouTube Music in a hidden/separate browser, with bookmarked or pasted playlists played from the mini-player. Not in v1.
- 2026-12-09: Cover/title click-to-return moved to future ideas. Repo name ytmusic-mini-player and MIT licence agreed.
- 2026-12-09: Firefox version and X11/Wayland left for Claude Code to detect on his machine, since Maciej didn't know them. First build step made a spike that tests always-on-top before anything else.
- 2026-12-09: Stack: plain JavaScript extension, Node only for dev tools (web-ext, tests). No Python venv needed; npm dev dependencies play that role.
- 2026-12-09: Practice check against his article before building. Build moves to Claude Code on his machine (needs his Firefox and signed-in YouTube Music). Setup and build are separate sessions: setup first, then a fresh session builds from the spec.
- 2026-12-09: Setup session (Claude Code, following SETUP.md). Machine: Linux Mint 22.3 (Ubuntu 24.04 base), X11 session, Cinnamon desktop, Firefox 162. X11 means the always-on-top spike shouldn't hit Wayland's window-stacking limits.
- 2026-12-09: Node wasn't installed. Maciej chose nvm (user-level, no sudo) over apt, whose Node 18 is too old. Installed Node 26.15.0 LTS, npm 11.21.3.
- 2026-12-09: Dev tooling: web-ext, eslint (flat config), vitest + jsdom, all as dev dependencies. `npm run check` = eslint + `web-ext lint` + tests. First test guards the manifest: MV3, host access to music.youtube.com only, no other permissions.
- 2026-12-09: Manifest given a Gecko ID (`ytmusic-mini-player@mglaz`), `strict_min_version` 151.0 (Document PiP), and `data_collection_permissions: none`, so `web-ext lint` passes with zero warnings and the no-data promise is declared in the manifest itself.
- 2026-12-09: Stop hook adjusted from SETUP.md: nvm only puts npm on PATH in interactive shells, so the hook as written would have failed and blocked every stop. Added a guard that loads nvm when npm isn't found.
- 2026-12-09: `npm audit` reports 3 moderate advisories in minimatch, pulled in by web-ext (dev-only, never shipped). The suggested fix downgrades web-ext, so left as is.
- 2026-12-09: Public repo created at https://github.com/mglaz/ytmusic-mini-player and the setup commit pushed to main. Later work goes through branches and PRs.
- 2026-12-09: Control approach discussed. Maciej asked whether to press the real buttons or send the "signal" directly. Agreed a mix: play/pause and seek through the `<video>` element (standard, stable), next/previous/like/dislike/shuffle/repeat by clicking the real buttons (no stable alternative), volume decided by an early test. Buttons are found by their HTML, not screen position, and not by text labels, which change with UI language.
- 2026-12-09: Resizing changed from "layout adapts" to "scales as one piece, both axes evenly" (Maciej). Finding: the Document PiP API can't lock the window's shape, so extra space becomes plain background; locking it is a spike question.
- 2026-12-09: Maciej wanted drag-to-move and a "find me" button that centres the window. Finding: the extension can't move the window, and it's unknown whether Firefox's Document PiP window has a title bar or drags from anywhere. Agreed "Reopen" instead of "find me"; dragging and centring added to the first spike.
- 2026-12-09: Layout agreed (Maciej's changes to Claude's draft: shuffle moved next to repeat, volume made a vertical bar, like/dislike fitted into the bottom row). Icons: Material Symbols bundled in the extension; a pop-out-window-with-note icon for the in-page and toolbar buttons.
- 2026-12-09: Spec approved by Maciej (v1.0). Default window size still open; building starts with the 360 x 180 proposal.
- 2026-12-09: Build started with spike 1 only (Maciej: stop after it and wait for results). The spike adds a button to the player bar that opens a Document PiP window. Inside it: a 2:1 box with live window size and position, "Centre window" (tries `window.moveTo`) and "Snap to 2:1" (tries `window.resizeTo`, optionally after every resize), a volume slider that sets `<video>.volume`, and a log of every volume and song change. Results to be recorded once Maciej has tested it.
- 2026-12-09: Spike window opens at 480 x 300, not the proposed 360 x 180, so the test controls and log fit. The real default size is still open.
- 2026-12-09: Content scripts are plain (non-module) scripts sharing one scope, `selectors.js` loaded first, because Firefox doesn't load content scripts as ES modules.
