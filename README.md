# Texting Now — A Text-Based MMORPG

A deep, original browser MMORPG rendered entirely in text. Create a character,
explore the Verge, fight wardens, enhance gear, and refuse the succession.

> *"The map ends in a margin, not a coastline. Something is eating the paper."*

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Drizzle ORM · PostgreSQL (optional)

---

## Content

| | | | |
|---|---|---|---|
| Classes **8** | Regions **10** | Locations **41** | Dungeons **10** |
| Monsters **90** | Wardens/Bosses **11** | Equipment **658** | Items **102** |
| Skills **56** | Quests **88** | Achievements **43** | Titles **20** |

Run `/api/codex` (server build) or open `out/api/codex` (static build) for a live
content census and data-integrity report.

---

## Local development

```bash
npm install
cp .env.example .env      # optional — only needed for cloud saves
npm run dev               # http://localhost:3000
```

If you set `DATABASE_URL`, create the tables once:

```bash
npx drizzle-kit push
```

---

## The one thing to understand before deploying

**The game does not need a server.** Every character, inventory, quest, skill and
save lives in the browser's `localStorage`.

PostgreSQL backs exactly two optional extras:

* the **cloud-save slot** (Settings → Sync to Server)
* the cross-player **Hall of Renown** leaderboard

With no `DATABASE_URL`, those quietly switch off and everything else is identical.
That gives you two deploy targets from one codebase:

| Build | Command | Output | Hosting |
|---|---|---|---|
| **Static** | `BUILD_TARGET=static npx next build` | `out/` | Cloudflare — **free forever** |
| **Server** | `npm run build` | `.next/` | Vercel / Render / Fly / VPS |

The switch is `pageExtensions` in `next.config.ts`: server-only handlers are named
`route.server.ts`, so the static build never picks them up.

---

## Deploy: GitHub → Cloudflare (recommended, free)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Texting Now — initial commit"
git branch -M main
git remote add origin https://github.com/<you>/texting-now.git
git push -u origin main
```

`.gitignore` already excludes `node_modules/`, `.next/`, `out/` and **`.env`** —
your database credentials are never committed.

### 2. Connect Cloudflare

Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository**
→ pick your repo. Make sure you land on a **Workers** project (not the classic
**Pages** product — the two are separate products with different config
formats; if the wizard offers a choice, pick Workers).

`wrangler.jsonc` builds itself: it contains a `build.command` that runs
`next build` automatically every time Cloudflare deploys, so you can leave the
dashboard's **Build command** field empty and its **Deploy command** at the
default `npx wrangler deploy`. Nothing else needs to be configured.

Save and deploy. You get `https://texting-now.<your-subdomain>.workers.dev`,
free, with automatic HTTPS and redeploys on every push.

**Prefer the CLI?**

```bash
npx wrangler deploy          # builds via wrangler.jsonc's build.command, then ships ./out
```

**Prefer GitHub Actions?** `.github/workflows/deploy-cloudflare.yml` is ready —
just add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets.

**If you already created the Cloudflare project before this fix:** open its
**Settings → Build**, clear the Build command field (or leave it — it's
harmless either way now), keep Deploy command as `npx wrangler deploy`, and
push again. The commit alone will trigger a corrected redeploy.

### 3. Custom domain

> **Cloudflare does not give away domain names.** The *free plan* covers DNS,
> CDN, SSL and DDoS protection — not registration. Your genuinely-free option is
> the `*.workers.dev` subdomain above. To use your own name you must own one
> (Cloudflare Registrar sells at wholesale, ~$10/yr, no markup).

Once you own a domain:

1. Add the site to Cloudflare (**Add a site** → Free plan) and repoint the
   nameservers at your registrar.
2. Worker → **Settings** → **Domains & Routes** → **Add custom domain**.

DNS and certificates are issued automatically, usually within a minute.

---

## Deploy: keeping the leaderboard (Vercel + Neon + Cloudflare DNS)

Cloudflare Workers cannot open raw TCP sockets, so the `pg` driver can't reach
Postgres from the edge. If you want the online features, run the **server build**
on a Node host and keep Cloudflare in front for DNS:

1. Create a free Postgres at [neon.tech](https://neon.tech) and copy the
   connection string.
2. Import the repo at [vercel.com/new](https://vercel.com/new) (framework
   auto-detects; no build overrides needed).
3. Add `DATABASE_URL` in **Settings → Environment Variables**.
4. Create the tables: `DATABASE_URL="postgres://…" npx drizzle-kit push`
5. Point your Cloudflare-managed domain at Vercel with a `CNAME` to
   `cname.vercel-dns.com` (set that record to **DNS only**, grey cloud, so
   Vercel can issue its certificate).

---

## Troubleshooting

| Symptom | Cause & fix |
|---|---|
| Cloudflare build fails, log path is `.../.wrangler/logs/...` | Almost always means `./out` didn't exist when Wrangler tried to upload it — check the actual error text a few lines above that path in the Cloudflare build log. `wrangler.jsonc`'s `build.command` now builds it automatically on every deploy, so this should no longer happen; if it still does, confirm the project is a **Workers** project, not classic **Pages** (they read config differently). |
| `Error: Missing entry-point to Worker script or to assets directory` | The `assets.directory` in `wrangler.jsonc` doesn't exist yet. Run `npx wrangler deploy` locally — its `build.command` should print `[custom build]` lines and generate `./out` before uploading. If it doesn't, your Wrangler version predates custom-build support; run `npm i -D wrangler@latest`. |
| `A wrangler.toml/json file was found but it does not appear valid... pages_build_output_dir` | Your Cloudflare project is classic **Pages**, which uses a different config shape than the **Workers** `assets` field this repo uses. Recreate the project as a **Workers** project (Workers & Pages → Create → Import a repository → Workers), or just set Pages' dashboard **Build command** to `BUILD_TARGET=static npx next build` and **Build output directory** to `out` and delete `wrangler.jsonc`. |
| `/api/*` returns 404 in production | Expected on the static build — API routes are excluded by design. Use the Vercel path if you need them. |
| `Module not found: route.js` after editing routes | Stale generated types. `rm -rf .next && npx next typegen`. |
| `drizzle-kit push` hangs on a cloud database | Use the **direct/unpooled** connection string, not the pooled one. |
| `@opennextjs/cloudflare` refuses to install | It requires `next >=16.2.11`; this project pins `16.2.6`. Not needed — the static path is better here anyway. |

---

## ASCII art pipeline

Portraits are **not hand-typed**. They are produced the way real ASCII portraits
are made — by mapping pixel brightness to character density (the `jp2a`
technique):

```
art-src/*.png            source artwork, laid out as sprite sheets
  └─ tools/img2ascii.mjs   sharp → greyscale → normalise → density ramp
       └─ tools/bake-ascii.mjs   slices each sheet cell, writes TS
            └─ src/data/generated/ascii-art.ts   36 baked sprites
```

Regenerate after changing any source image:

```bash
node tools/bake-ascii.mjs
```

Tune a single cell while iterating:

```bash
node tools/img2ascii.mjs art-src/monsters-a.png \
  --grid 2x2 --cell 0,0 --cols 62 --gamma 1.2 --floor 0.15 --edges 0
```

`--edges` adds a Sobel contour pass (0 = pure tonal, which reads cleanest).
The PNGs live outside `public/` so the 10 MB of source art is never shipped to
Cloudflare — only the baked text.

Character portraits stay **composable**: the head sprite is chosen by hair /
hood / mask, the body sprite by outfit, build and gender rescale the body
horizontally, and hair / skin / eye colours are applied as per-row tints.

## Project layout

```
src/
  app/            routes; `route.server.ts` = server-only, excluded from static
  components/     UI shell, panels, tooltips
  data/           pure content: classes, monsters, regions, items, quests…
  game/           pure logic: formulas, combat, engine, state, store
  db/             Drizzle schema + optional connection
```

Data is fully separated from logic: `src/data` describes the world, `src/game`
decides what happens in it.

## Licence

Original setting, characters, lore, monsters, items and UI. MIT.
