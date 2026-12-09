# ytmusic-mini-player

Firefox extension: a floating, always-on-top mini-player for YouTube Music. The spec is `SPEC.md`. Build from it; if something in the spec turns out to be wrong or impossible, stop and say so rather than quietly changing scope.

## What you can't see
- Maciej tests by hand in his own Firefox, signed in to YouTube Music. You can't log in to YouTube Music or click through it yourself. When a step needs the real page, give him the exact steps to run and what to report back.
- YouTube Music's page structure isn't documented and changes without notice. Prefer stable sources first: the `<video>` element and `navigator.mediaSession` metadata. Use DOM selectors only for what those don't expose (like/dislike, shuffle, repeat state), keep every selector in one file (`src/selectors.js`), and fail visibly when one stops matching.
- Document Picture-in-Picture only opens in response to a click inside the page (user activation), only one window per tab, and it closes when the tab closes. The window has no access to extension APIs; the content script renders into it and owns all state.
- Firefox content scripts run in an isolated world. Page-world APIs may need `wrappedJSObject` or a main-world script.

## Conventions
- Plain JavaScript (ES modules where Firefox allows), no framework, no bundler.
- Manifest V3. Permissions: `music.youtube.com` host access only. No network requests, no analytics.
- `npm run check` must pass before you say a task is done (lint + `web-ext lint` + tests).
- Small commits with clear messages. Work on a branch and open a PR; Maciej merges.
- Log real decisions, with the date, in `DECISIONS.md`. It feeds a blog post, so record only what actually happened.
