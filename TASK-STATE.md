# TheoShift Task State

**Last updated:** 2026-11-30  
**Branch:** `main` (`f9f1fa35`)  
**Production:** **LIVE** **GREEN** `10.92.3.22` healthy, version label **4.45.1**, commit `15c6d86a`. **STANDBY** **BLUE** `10.92.3.24` healthy, same commit. Switch #121 (2026-11-21). `main` is one docs commit ahead and is not deployed.

---

## Current Task

Phone store upload is still blocked. Both nodes run the Nov 20 stack (Next 16, React 19, Prisma 7, Tailwind 4) at `15c6d86a`. No app commits today. FB-036 still blocked.

### What I'm doing right now

End of day. Working tree was clean. Context last written 2026-11-09, so this pass records the Nov 20–27 commits and the live node check.

### Recent completions

- ✅ **Stack upgrade** — Next 16, React 19, Prisma 7, Tailwind 4 (`64b97d16`, 2026-11-20). LIVE and STANDBY are both `15c6d86a`.
- ✅ **Tests** — Hook and export tests match toast and assignment calls (`15c6d86a`, 2026-11-20).
- ✅ **Windsurf cleanup** — Links removed on `main` (`f9f1fa35`, 2026-11-27). Not on either node.
- ✅ **v4.45.0** — Phone Tools opens the website. Chat can alert the lock screen (`a2840643`, 2026-11-08). Package version is still 4.45.1.

### Next steps

1. Get the iOS archive past the thinned `actool` compile, then upload the next TestFlight build and the next Play internal build. Do not switch traffic for that upload.
2. FB-036 stays blocked until age format, visibility, and photo storage are chosen.
3. Deploy `f9f1fa35` only if the nodes should match `main`. It removes Windsurf files and does not change the app.

## Exact next command

Do not start `npm run release:ios` until the thinned `actool` compile can finish. TestFlight is still build 13.

---

## Known issues

**Current**

- iOS archive hangs in `CompileAssetCatalogVariant thinned`. Adding `--bundle-identifier` makes that `actool` command finish. Installing a wrapper over Xcode’s `actool` failed: Operation not permitted.
- STANDBY BLUE had been up 1 hour 34 minutes at 21:59 UTC on 2026-11-30. Commit is still `15c6d86a` and `/api/health` is healthy. GREEN has been up 9 days. The reboot cause was not investigated.
- New production feedback: 0.

**Infrastructure**

- Blue-green via HAProxy; do not assume container color without `get_deployment_status`.
- If MCP `haproxy.backend` is `error`, read `use_backend … if is_theoshift` before `/release` (D-TS-047).
- Color hostnames must stay on their node: `blue.theoshift.com` → BLUE, `green.theoshift.com` → GREEN (D-TS-048). After a switch, set qa-01 `STANDBY_URL=` to the new STANDBY color host.
- After switch #121, STANDBY is BLUE. qa-01 `STANDBY_URL` should be `https://blue.theoshift.com` if HAProxy detection falls back. D-069: the next `/ship` also uploads phone builds when `mobile/` changed, and that upload must start from Terminal.
- qa-01 clone can be left dirty on `package-lock.json` after `npm install`. `git checkout -- package-lock.json` before the gate if the script reports a dirty tree.
