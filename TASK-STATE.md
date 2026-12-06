# TheoShift Task State

**Last updated:** 2026-12-06  
**Branch:** `main` (`da16e581`)  
**Production:** **LIVE** **GREEN** `10.92.3.22` healthy, version label **4.45.1**, commit `15c6d86a`. **STANDBY** **BLUE** `10.92.3.24` is **down** (`blue.theoshift.com` returns 502; health check failed). Switch #121 (2026-11-21). `main` is ahead of LIVE. The extra commits are context and a Cloudy-Work pin, not an app change.

---

## Current Task

STANDBY BLUE is down. Phone store upload is still blocked on the thinned `actool` compile. FB-036 still blocked. Urgent feedback: 0.

### What I'm doing right now

Checkpoint. No app code this session. LIVE is still `15c6d86a`. `main` is `da16e581` (Cloudy-Work pin so `/checkpoint` is in this repo).

### Recent completions

- ✅ **Cloudy-Work pin** — Submodule synced so `/checkpoint` is available (`da16e581`, 2026-12-06). Not deployed.
- ✅ **Stack upgrade** — Next 16, React 19, Prisma 7, Tailwind 4 (`64b97d16`, 2026-11-20). LIVE is `15c6d86a`.
- ✅ **Tests** — Hook and export tests match toast and assignment calls (`15c6d86a`, 2026-11-20).
- ✅ **Windsurf cleanup** — Links removed on `main` (`f9f1fa35`, 2026-11-27). Not on either node.
- ✅ **v4.45.0** — Phone Tools opens the website. Chat can alert the lock screen (`a2840643`, 2026-11-08). Package version is still 4.45.1.

### Next steps

1. Bring STANDBY BLUE back. `https://blue.theoshift.com` returns 502 and the container health check failed. SSH to `10.92.3.24` was unreachable from this machine.
2. Get the iOS archive past the thinned `actool` compile, then upload the next TestFlight build and the next Play internal build. Do not switch traffic for that upload.
3. FB-036 stays blocked until age format, visibility, and photo storage are chosen.

## Exact next command

Restore STANDBY BLUE (`10.92.3.24`, https://blue.theoshift.com) before any deploy or `/release`. Do not start `npm run release:ios` until the thinned `actool` compile can finish. TestFlight is still build 13.

---

## Known issues

**Current**

- iOS archive hangs in `CompileAssetCatalogVariant thinned`. Adding `--bundle-identifier` makes that `actool` command finish. Installing a wrapper over Xcode’s `actool` failed: Operation not permitted.
- STANDBY BLUE is down (2026-12-06). `blue.theoshift.com` returns 502. Direct SSH to `10.92.3.24` was unreachable. LIVE GREEN is healthy at `15c6d86a`.
- New production feedback: 0. Urgent: 0.

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After a switch, set qa-01 `STANDBY_URL=` to the new STANDBY color host.
- After switch #121, STANDBY is BLUE, and that node is down. qa-01 `STANDBY_URL` should be `https://blue.theoshift.com` only after BLUE answers. D-069: the next `/ship` also uploads phone builds when `mobile/` changed, and that upload must start from Terminal.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree.
