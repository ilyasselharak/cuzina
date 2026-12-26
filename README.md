# CUZINA — L'électroménager autrement

Premium Moroccan home-appliance showroom and store: Next.js 16 (App Router, Cache Components),
React 19, Tailwind CSS 4, Three.js / React Three Fiber / Drei, GSAP ScrollTrigger, Motion,
Convex (database + backend) and Better Auth.

> The catalogue shipped here is a **clearly labelled demo**: fictional brands (Nordvik, Aurel,
> Maison Volta, Kelvio, Sora, Atlas Home) and fictional products, flagged `demo: true`, badged
> "Démo" in the UI and excluded from the Google Merchant feed. Replace it through Admin → Import.

## Quick start

```bash
npm install
cp .env.example .env.local          # or let `npx convex dev` write the Convex URLs
npx convex dev                       # creates/uses CUZINA's own deployment, pushes functions
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set SITE_URL http://localhost:3000
npm run seed                         # loads the demo catalogue (no-op if products exist)
npm run dev                          # http://localhost:3000 (Arabic) · /fr (French)
```

Create the first administrator: sign up at `/fr/connexion`, then

```bash
npx convex run seed:promote '{"email":"you@example.ma","role":"admin"}'
```

Roles: `admin` (everything), `manager` (orders, catalogue, stock, customers, promotions,
delivery, content), `editor` (product content, media, blog, SEO, reviews), `customer`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` | route types + app + Convex TypeScript |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript) |
| `npm test` | Vitest unit tests (search, Darija, phone, genuine discounts) |
| `npm run test:e2e` | Playwright on desktop, Android (Pixel 7) and iPhone 14 viewports |
| `npm run seed` | Seed the demo catalogue |
| `npm run render:assets` | Re-render catalogue imagery from the 3D models (needs `next dev -p 3100`) |

## Architecture

```
src/app/[lang]/…        Storefront. Arabic served at "/" (proxy rewrite to /ar), French under /fr.
src/app/admin/…         Back office (French, own root layout, client-side Convex with auth).
src/app/studio          Dev-only render studio (404 in production) used to produce imagery.
src/proxy.ts            Locale routing, /ar → / 308, auth gates, noindex on filter URLs, admin redirects.
src/server/catalog.ts   Cached ("use cache", tag "catalog", 5 min) Convex reads; demo fallback.
src/components/three/   CinematicHero scene, ProductViewer3D, ProductScene, ProductHotspots,
                        InteractiveKitchen, ProductRotation (360°), ModelLoadingFallback,
                        parametric appliance library, PBR materials, studio lighting.
convex/                 Schema, public queries, order pipeline, admin API (RBAC + audit log).
src/data/demo-catalog.ts Single source for the seed and the no-database fallback.
```

**3D**: every scene is lazy-loaded (`next/dynamic`, `ssr:false`), gated by WebGL support,
`prefers-reduced-motion`, Save-Data and low CPU/memory; device pixel ratio capped at 1.5–1.75;
product viewers render on demand only, the hero pauses off-screen and renders its shadow map
once. Every 3D view has a static image fallback, and essential shopping never needs WebGL.
GLB/GLTF uploads load with Draco + Meshopt and KTX2 (self-hosted decoders in `public/draco`,
`public/basis`). A model is displayed only if an editor ticks **verified**.

**Prices and stock** are always recomputed by Convex at checkout (cart prices are display-only).
A previous price can only be saved if it is higher than the current price.

**SEO**: self-referencing canonicals, reciprocal `ar-MA`/`fr-MA` hreflang (+ x-default),
dynamic sitemap with alternates and images, robots.txt (Googlebot, Bingbot, OAI-SearchBot
allowed; private pages and filter parameters disallowed), Product/Offer, BreadcrumbList,
Organization, WebSite and Article JSON-LD. AggregateRating is emitted only from real,
approved reviews. Google Merchant feed: `/feeds/google-merchant.xml`.

**Analytics**: GA4 / GTM / Meta Pixel IDs from Admin → Paramètres (env fallback), loaded only
after consent. Events: view_item, view_item_list, select_item, add_to_cart, remove_from_cart,
begin_checkout, purchase (deduped by order number), search, whatsapp_click. A whitelist strips
anything personal.

## Deploying to Vercel

Live: **https://cuzina.vercel.app** (Vercel project `cuzina`, Convex production deployment
`keen-bear-215`, separate from the dev deployment used by `npx convex dev`).

1. Backend changes: `npx convex deploy` (pushes functions/schema to production Convex).
2. Frontend: `npx vercel deploy --prod` (or connect the GitHub repo in Vercel for deploy-on-push).
   `vercel.json` runs a plain `npm run build`; to deploy Convex from Vercel's build instead,
   add a `CONVEX_DEPLOY_KEY` and set the build command to `npx convex deploy --cmd 'npm run build'`.
3. Vercel env (production): `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONVEX_URL`,
   `NEXT_PUBLIC_CONVEX_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`.
   Convex prod env: `BETTER_AUTH_SECRET`, `SITE_URL` (`npx convex env set … --prod`).
   To send each new order to the Electro Darna admin, also set `ELECTRODARNA_ORDERS_URL` and
   `ELECTRODARNA_ORDERS_KEY` there (Convex, not Vercel). Orders missed before that:
   `npx convex run darnaOrders:resend '{"since":<ms>}' --prod`.
4. Custom domain: add it in Vercel, then update `NEXT_PUBLIC_SITE_URL` (Vercel) and `SITE_URL`
   (Convex prod) and redeploy. Submit `/sitemap.xml` in Search Console and
   `/feeds/google-merchant.xml` in Merchant Center (real products only).

## Replacing demo imagery

Demo images are renders of the parametric models (`npm run render:assets`). Real products use
uploaded photography (Admin → Médias or the product editor). Recommended: WebP/AVIF, 1200×1500
for studio shots, 1600×1200 for lifestyle; the first image is the front view used for
image hotspots.
