import type { NextConfig } from "next";

/**
 * Two build targets from one codebase:
 *
 *   npm run build                     → full Node server (API routes + Postgres
 *                                       cloud saves + Hall of Renown).
 *                                       Deploy to Vercel / Render / Fly / a VPS.
 *
 *   BUILD_TARGET=static next build    → fully static site in ./out, no server.
 *                                       Deploy free to Cloudflare Workers/Pages.
 *                                       The game is 100% playable this way;
 *                                       only the online leaderboard is dropped.
 *
 * The switch is `pageExtensions`: server-only route handlers are named
 * `route.server.ts`, so the static build simply never picks them up.
 */
const isStatic = process.env.BUILD_TARGET === "static";

const nextConfig: NextConfig = {
  pageExtensions: isStatic ? ["tsx", "ts"] : ["server.ts", "tsx", "ts"],
  ...(isStatic
    ? {
        output: "export",
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BUILD_TARGET: isStatic ? "static" : "server",
  },
};

export default nextConfig;
