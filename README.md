# Countdown Timer — Shopify App

A Shopify app that lets merchants create scheduled countdown timers for promotions and renders them on product pages. Built per the [Helixo Countdown Timer PRD](https://helixo.notion.site/Countdown-Timer-Basic-Shopify-App-Sample-Project-PRD-2c61877ac1508100821bdba669a206af).

## Architecture

Three parts as the PRD requires:

| Part | Tech | Location |
|---|---|---|
| Admin app (merchant UI) | React + Polaris + App Bridge (Remix) | `app/` |
| Backend API + auth | Node + Remix loaders/actions, Mongoose | `app/routes/`, `app/models/` |
| Storefront widget | Preact (~16 kB / ~7 kB gzipped) | `extensions/countdown-timer-widget/` |

**Storage**: MongoDB (Atlas) — both Shopify sessions and Timer documents in one DB, scoped per shop.

**Storefront ↔ Backend**: Uses Shopify [App Proxy](https://shopify.dev/docs/apps/build/online-store/display-data) so the widget calls a relative URL (`/apps/shpy/timers/active`) — no CORS, no app URL leak.

## Project Structure

```
shpy/
├── app/
│   ├── shopify.server.ts            # Shopify app config (MongoDB session storage)
│   ├── db.server.ts                 # Mongoose connection
│   ├── models/timer.server.ts       # Timer schema + serializer
│   ├── lib/timer-utils.ts           # Shared types/helpers (client + server)
│   ├── components/
│   │   ├── TimerForm.tsx            # Polaris form (matches wireframe)
│   │   └── colors.ts                # HSB ↔ hex helpers
│   └── routes/
│       ├── app._index.tsx           # Timer manager page (list + modal)
│       ├── app.tsx                  # App shell
│       └── proxy.timers.active.ts   # App proxy endpoint for widget
├── extensions/
│   └── countdown-timer-widget/      # Theme app extension
│       ├── shopify.extension.toml
│       ├── blocks/countdown.liquid  # App block, mounts widget
│       ├── widget-src/              # Preact source
│       │   ├── main.tsx             # Mount entry
│       │   ├── Countdown.tsx        # Countdown component
│       │   └── widget.css
│       └── assets/                  # Built widget bundle
├── shopify.app.toml                 # App config (scopes, app proxy, webhooks)
└── shopify.web.toml                 # Web role config
```

## Prerequisites

- **Node.js** ≥ 20.19
- **Shopify CLI** ≥ 3.93 — `npm i -g @shopify/cli`
- **Shopify Partners account** + **development store** — https://partners.shopify.com
- **MongoDB Atlas free tier** (or local MongoDB) — get a connection string

## Setup

```bash
# 1. Clone & install
git clone <this-repo> shpy && cd shpy
npm install

# 2. Configure env
cp .env.example .env
# edit .env and set MONGODB_URI

# 3. Build the storefront widget once
npm run build:widget

# 4. Start dev (the predev hook also rebuilds the widget)
npm run dev
```

On first `shopify app dev`:
- It will ask you to log into Shopify Partners
- Pick / create the app in your Partners org
- Pick the dev store to install on
- It will print a URL — open it in browser, accept install, you'll land in the embedded admin

## Usage

### Admin
1. Open the app in your dev store admin
2. Click **Create timer** — fill in name, schedule, color, size, position, urgency notification
3. Saved timers appear in the **Countdown Timer Manager** list with status badges (Upcoming / Active / Expired)
4. Edit / delete via row actions

### Storefront
1. In the dev store admin, go to **Online Store → Themes → Customize**
2. Open a **Product** template
3. Add an **app block** → choose **Countdown Timer**
4. Save — the widget will fetch the active timer and render it on every product page

## How it works

- The widget calls `/apps/shpy/timers/active` (a Shopify app proxy URL)
- Shopify forwards that to `/proxy/timers/active` on the app
- `authenticate.public.appProxy` verifies the HMAC signature and gives us the shop domain
- We query MongoDB for a timer where `startAt ≤ now ≤ endAt`, scoped to that shop
- The widget ticks every second; when remaining time drops below the timer's urgency threshold (default 5 min), it triggers either a CSS pulse animation or a notification banner

## Development tips

- **Iterating on the widget**: in a second terminal, run `npm run dev:widget` for a Vite watch build
- **Schema/scope changes**: bump scopes in `shopify.app.toml` then restart dev — Shopify will prompt the merchant to re-approve
- **Multi-tenant verification**: install the app on a second dev store; only that store's timers should appear

## Tech notes

- **Why Remix instead of separate React + Express**: Remix on Node satisfies "React (client) + Node (backend)" while giving us first-class Shopify integration via `@shopify/shopify-app-remix`. The conceptual three-part architecture (admin, backend, widget) is preserved.
- **Why App Proxy instead of CORS**: cleaner storefront calls (relative URLs), built-in HMAC verification, no need to publish the app URL to the storefront.
- **Why Preact for the widget**: tiny bundle (~7 kB gzipped) keeps storefront fast — required by the PRD's performance criteria.

## Setup gotchas (encountered during this build)

A few things tripped us up on first-time setup that aren't obvious from the docs:

1. **Distribution must be set before install**: A new Dev Dashboard app refuses install with "This app can't be installed yet — the developer needs to select a distribution method first." Fix: in legacy Partners (`partners.shopify.com/<org>/apps/<app>/distribution`), pick **Custom distribution**, enter the dev store domain, generate the install link.

2. **Storefront password during dev**: `shopify app dev` prompts for the storefront password (because dev stores are password-protected by default). The CLI's interactive prompt requires a real TTY — running via wrappers/CI fails. Just answer the prompt the first time; the CLI caches the password locally for subsequent runs.

3. **Theme app extension needs a `locales/` folder**: The `theme check` step fails with `ENOENT: no such file or directory, scandir '.../locales'` if missing. Even an empty `en.default.json` is enough.

4. **DNS resolution for MongoDB Atlas**: On some local DNS setups (corporate / ISP), Node's c-ares can't resolve `mongodb+srv://` SRV records, throwing `ECONNREFUSED`. Fix: set `DNS_SERVERS=1.1.1.1,8.8.8.8` in `.env` — `app/dns.server.ts` overrides Node's resolver at boot.

5. **Dev preview vs legacy stores**: If your dev store was created in legacy Partners and your app lives in the new Dev Dashboard, `shopify app dev` may fail with "Shop is not configured for app development" during preview registration — even though install + distribution work. The proxy/widget servers still come up; you can verify the Mongo wiring + admin route logic by hitting `${tunnel}/app` directly. To get the embedded admin demo working, create the dev store under the same Dev Dashboard org.

## Submission

- GitHub: _<repo-url>_
- Loom demo: _<loom-url>_
