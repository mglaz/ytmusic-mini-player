# 1.0.0 release: next steps

Where things stand (2026-12-15): all release work is done and committed on the branch `release-1.0.0`, which is **not pushed yet**. `npm run check` passes (46 tests), the reviewer subagent has run and its fixes are in. See DECISIONS.md, 2026-12-15 entries.

1. **Push and open the PR (Claude, after Maciej says yes).** Push `release-1.0.0` and open a pull request into main. The new GitHub check runs on it for the first time.
2. **Merge (Maciej).** Once the check is green, merge the PR on GitHub.
3. **Quick look in Firefox (optional, recommended).** Load `src/manifest.json` via `about:debugging`, open YouTube Music, and confirm the new name and icon show in `about:addons` and the mini-player still opens.
   - Open question from the review: the in-page note (when the window can't open) has never been seen in real Firefox. Maybe add a "note appears and closes on click" step to `docs/manual-test.md` later.
4. **Check the listing.** Send `docs/amo-listing.md` to the other chat for an accuracy check before pasting it into Mozilla's form.
5. **Mozilla account (Maciej).** Sign in at https://addons.mozilla.org/developers/ with a Mozilla account, turn on two-factor login, accept the developer agreement.
6. **Build the zip.** On main after the merge: `npm run build` makes `web-ext-artifacts/mini-player_for_youtube_music-1.0.0.zip`. That one file is what gets uploaded.
7. **Submit (Maciej).** Upload the zip, choose "On this site" (listed), fill in the fields from `docs/amo-listing.md`, including the reviewer notes. No source code upload needed: the code ships as written.
8. **After approval.** Mark 1.0.0 as released in `CHANGELOG.md`, update the README status line, add a DECISIONS.md entry, optionally tag `v1.0.0` on GitHub, and delete this file.
