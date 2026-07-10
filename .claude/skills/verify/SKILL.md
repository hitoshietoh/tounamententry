---
name: verify
description: Build, launch, and drive this Next.js + Supabase tournament-entry app to verify changes at the browser surface.
---

# Verifying tounamententry

Next.js 16 app (App Router) backed by a **remote hosted Supabase** project
(`.env.local`). There is no local database — pages read/write live data, so
keep verification read-only unless the user says otherwise. Do not create,
seat, or bust players as a probe.

## Launch

```bash
npm run dev -- --port <port> &   # ready in ~1s; poll http://localhost:<port>/
```

No build step needed for verification; dev mode compiles on demand.

## Drive (GUI surface)

Playwright works headless. It is not a repo dependency — install it in the
scratchpad (`npm init -y && npm install playwright && npx playwright install
chromium`) and script against `chromium`.

Routes worth driving:
- `/` — dashboard (MAIN/SIDE event stat cards link to `/tables/<EVENT>`)
- `/tables/MAIN`, `/tables/SIDE` — table layout view (ovals, 9 seats);
  invalid event types 404; lowercase is accepted (uppercased server-side)
- `/players/<id>` — player detail, linked from own-event seats
- エントリー登録 (scan page) — needs a camera; not drivable headless

Gotchas:
- `a[href="/"]` + text ダッシュボード matches 3 elements (sidebar, bottom
  nav, back-link). Use `getByRole("link", { name: "ダッシュボードへ" })` for
  the back-link.
- `npm run lint` lints the whole tree including generated files (thousands of
  pre-existing errors). Lint only the changed paths: `npx eslint <paths>`.
- Buttons rendered as links via Base UI `nativeButton={false} render={<Link/>}`
  (e.g. 詳細 in the players table) expose `role="button"`, not `link` — locate
  them with `getByRole("button")` or `a[href^=...]`.
- The seat-move dialog's 使用中 markers come from a client query; wait ~2s
  after opening the dialog before asserting on them.
- Writes to the live DB (e.g. clicking 保存 in seat dialogs) are blocked by
  the permission classifier — script drives must stay cancel-only.

## Logs

Dev-server stdout shows per-request lines (`GET /tables/MAIN 200 in …`);
grep it for `error|⨯` after driving.
