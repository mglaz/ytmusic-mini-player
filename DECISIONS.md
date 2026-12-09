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
