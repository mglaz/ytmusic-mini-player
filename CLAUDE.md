# ytmusic-mini-player

Firefox extension: a floating, always-on-top mini-player for YouTube Music. The spec is `SPEC.md`. Build from it; if something in the spec turns out to be wrong or impossible, stop and say so rather than quietly changing scope.

## What you can't see
- Maciej tests by hand in his own Firefox, signed in to YouTube Music. You don't have access to his account or his Firefox, on purpose, so you can't click through the real page yourself. When a step needs the real page, give him the exact steps to run and what to report back.
- YouTube Music's page structure isn't documented and changes without notice. Prefer stable sources first: the `<video>` element and `navigator.mediaSession` metadata. Use the DOM only for what those don't expose (like/dislike and repeat state, the buttons to click, YouTube Music's volume control). Keep every selector, attribute name and player method in one file (`src/selectors.js`), and fail visibly when one stops matching.
- Document Picture-in-Picture only opens in response to a click inside the page (user activation), only one window per tab, and it closes when the tab closes. The window has no access to extension APIs; the content script renders into it and owns all state.
- Firefox content scripts run in an isolated world. Page-world APIs may need `wrappedJSObject` or a main-world script.

## Conventions
- Plain JavaScript, no framework, no bundler. Extension files are classic scripts, not ES modules: content scripts share one scope in manifest order, and each file lists what it uses from earlier ones in a `/* global */` comment.
- Manifest V3. Permissions: `music.youtube.com` host access only. No network requests, no analytics.
- `npm run check` must pass before you say a task is done (lint + `web-ext lint` + tests).
- Small commits with clear messages. Work on a branch and open a PR; Maciej merges.
- Log real decisions, with the date, in `DECISIONS.md`. It feeds a blog post, so record only what actually happened.
