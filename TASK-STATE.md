# TheoShift Task State

**Last updated:** 2026-12-15  
**Branch:** `main` (`2e6f4a6a`)  
**Production:** **LIVE** **BLUE** `10.92.3.24` healthy, version **4.47.1** (`9bf56906`). **STANDBY** **GREEN** `10.92.3.22` healthy, with the event menu (`912e639f`) and chat emoji/GIF (`2e6f4a6a`). Switch #125 (2026-12-14).

---

## Current Task

Event chat on the website and phone can send an emoji or a GifJif picture. That code is on STANDBY GREEN. LIVE is still v4.47.1. The installed apps are iOS build 17 and Android version code 11 and do not include the hamburger or the phone GIF composer. FB-036 still blocked. Urgent feedback: 0 (not rechecked this session).

### What I'm doing right now

Checkpoint after emoji and GIF chat.

### Recent completions

- ✅ **Chat emoji and GIF** — Staff chat, volunteer chat, and the phone channel. GIF stored as a URL and shown through a signed-in proxy. Deployed to STANDBY GREEN (`2e6f4a6a`, migration applied). Not on LIVE. Not in a store build.
- ✅ **Event menu** — Hamburger follows the page. Events returns to the list. iPad uses a sidebar. Website chrome hides in the app. Deployed to STANDBY GREEN (`912e639f`). Not on LIVE.
- ✅ **v4.47.1** — One phone bar. Open an event from the event list. Shipped and synced (`9bf56906`, 2026-12-14). Switch #125. LIVE BLUE, STANDBY was GREEN.
- ✅ **v4.47.0** — Oversight phone navigation matches the website. Shipped and synced (`637a8dfc`).
- ✅ **Store builds** — iOS build 17 in TestFlight. Android version code 11 on the Play internal track. Neither was submitted for review. Do not upload 17 or 11 again.

### Next steps

1. On the next `/ship`, release the menu and chat from `2e6f4a6a`, then upload the next iOS and Android builds. Do not upload build 17 or version code 11 again.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.
3. QR print still calls `window.open` and stays blocked inside the phone web view.

## Exact next command

`/ship` when the menu and chat on https://green.theoshift.com are accepted. Do not upload iOS build 17 or Android version code 11 again.

---

## Known issues

**Current**

- New production feedback: 0. Urgent: 0 (not rechecked 2026-12-15).
- QR print inside the phone web view is blocked (`window.open`, multiple windows off).

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After switch #125, qa-01 `STANDBY_URL` should be `https://green.theoshift.com`.
- Agent Android uploads need `JAVA_HOME` from Android Studio's JBR and `ANDROID_HOME=~/Library/Android/sdk`. The lane bumps the version code before Gradle runs.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree. Keep `package.json` and both lockfile version fields together.
