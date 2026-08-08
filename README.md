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
→ pick your repo, then set:

| Setting | Value |
|---|---|
| Build command | `BUILD_TARGET=static npx next build` |
| Build output directory | `out` |
| Deploy command | *(leave empty)* |

Save and deploy. You get `https://texting-now.<your-subdomain>.workers.dev`,
free, with automatic HTTPS and redeploys on every push.

**Prefer the CLI?**

```bash
BUILD_TARGET=static npx next build
npx wrangler deploy          # uses wrangler.jsonc
```

**Prefer GitHub Actions?** `.github/workflows/deploy-cloudflare.yml` is ready —
just add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repo secrets.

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
| Cloudflare build fails on `next build` | Missing `BUILD_TARGET=static`. Without it Next emits a server build and no `out/` directory. |
| `/api/*` returns 404 in production | Expected on the static build — API routes are excluded by design. Use the Vercel path if you need them. |
| `Module not found: route.js` after editing routes | Stale generated types. `rm -rf .next && npx next typegen`. |
| `drizzle-kit push` hangs on a cloud database | Use the **direct/unpooled** connection string, not the pooled one. |
| `@opennextjs/cloudflare` refuses to install | It requires `next >=16.2.11`; this project pins `16.2.6`. Not needed — the static path is better here anyway. |

---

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
