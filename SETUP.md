# One-time setup (for the first Claude Code session)

Goal: an empty, working project with the guardrails in place. No extension code yet.

1. **Check the machine and report back:** OS; on Linux, `echo $XDG_SESSION_TYPE` (x11 or wayland) and the desktop (`echo $XDG_CURRENT_DESKTOP`); `firefox --version` (needs 151+); `node --version` and `npm --version` (install Node LTS if missing, asking first); `git` and `gh` installed and `gh auth status` signed in as mglaz.
2. **Repo:** `git init`, add an MIT `LICENSE` (Maciej Glazek, 2026), a short `README.md` (one paragraph from SPEC.md's goal, plus "status: in development"), `.gitignore` for Node (`node_modules/`, `web-ext-artifacts/`, `.env*`).
3. **Dev tooling (the JavaScript equivalent of a venv):** `npm init -y`, then dev dependencies only: `web-ext`, `eslint`, and a test runner (`vitest` with `jsdom`). Scripts:
   - `npm run dev`: `web-ext run --firefox=firefox --start-url https://music.youtube.com` (opens a temporary Firefox profile; Maciej will need to sign in there once, or use `--firefox-profile` with a dedicated profile)
   - `npm run check`: eslint + `web-ext lint` + tests
   Create `src/` with a minimal `manifest.json` (MV3, name, version 0.0.1, host permission for music.youtube.com only) so `web-ext lint` has something to check. No features yet.
4. **Guarantees in configuration** (`.claude/settings.json`):
   ```json
   {
     "permissions": {
       "ask": ["Bash(git push *)", "Bash(gh repo *)"],
       "deny": ["Read(./.env*)", "Read(~/.mozilla/**)", "Read(~/snap/firefox/**)"]
     },
     "hooks": {
       "Stop": [{ "hooks": [{ "type": "command", "command": "npm run --silent check 1>&2 || exit 2" }] }]
     }
   }
   ```
   (The Firefox profile folders hold his cookies and logins; nothing in this project needs them.)
5. **Independent reviewer** (`.claude/agents/reviewer.md`):
   ```markdown
   ---
   name: reviewer
   description: Reviews a change against SPEC.md before it's called done. Use before opening a PR.
   tools: Read, Grep, Glob
   ---
   You're reviewing code you didn't write. Compare it with SPEC.md and CLAUDE.md.
   Check every "Definition of done" item the change claims, that permissions are only
   music.youtube.com, that selectors live in src/selectors.js, and that nothing sends data
   out. Report only gaps that affect correctness, safety or the spec. Skip style.
   ```
6. **Verify:** `npm run check` passes. Commit ("Project setup").
7. **GitHub:** create the public repo `mglaz/ytmusic-mini-player` with `gh repo create`, description "Floating always-on-top mini-player for YouTube Music (Firefox extension)", and push `main`. These commands will ask for approval, which is intended.
8. **Report:** the machine check results from step 1, the repo URL, and anything that didn't go to plan. Add the setup to DECISIONS.md. Then stop; building starts in a fresh session after Maciej approves the spec.
