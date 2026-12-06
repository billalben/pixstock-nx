# Pixstock

**A fast, modern stock media library for browsing, searching and downloading free photos and videos, powered by the [Pexels API](https://www.pexels.com/api/).**

[Live demo](https://stockmedia.billalbenz.com) · [Getting started](#getting-started) · [Features](#features)

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![TanStack Query](https://img.shields.io/badge/TanStack_Query-v5-FF4154?logo=reactquery&logoColor=white)

![Pixstock home page](docs/screenshots/home.jpg)

## What is it?

Pixstock is a web app for finding high-quality, free-to-use stock content. You can browse curated photos, popular videos and featured collections; search with filters; open any item in a detail page or a fullscreen lightbox; download it in the size you need; and save favorites for later. It works in light and dark mode on desktop and mobile.

All media comes from Pexels. The API key stays on the server: the browser only talks to the app's own `/api/*` routes.

## Screenshots

| Photo search with filters                              | Video search                                                          |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| ![Photo search](docs/screenshots/photos-search.jpg)    | ![Video search](docs/screenshots/videos.jpg)                          |
| **Photo detail with download menu and similar photos** | **Featured collections**                                              |
| ![Photo detail](docs/screenshots/photo-detail.jpg)     | ![Collections](docs/screenshots/collections.jpg)                      |
| **Dark mode**                                          | **Mobile**                                                            |
| ![Dark mode](docs/screenshots/home-dark.jpg)           | <img src="docs/screenshots/mobile.jpg" alt="Mobile view" width="240"> |

## Features

- **Home feed**: banner carousel plus previews of curated photos, popular videos and featured collections.
- **Search**: photos and videos, with **orientation**, **size** and **color** filters (color for photos only). Query and filters live in the URL, so results can be shared and bookmarked.
- **Search history**: recent searches are remembered locally.
- **Infinite scroll**: masonry galleries that load more as you scroll, with skeletons, retry on error and empty states.
- **Collections**: browse Pexels featured collections and their photos and videos.
- **Detail pages**: full-size photo or video player, photographer credit, "more like this" suggestions and a download menu with every available size or resolution.
- **Fullscreen lightbox** for photos and videos.
- **Favorites**: save any photo or video. Stored in `localStorage` and synced across open tabs.
- **Light and dark theme**: follows the system preference, can be toggled, and is applied before first paint (no flash).
- **Responsive**: sidebar on desktop, drawer menu on mobile.
- **Friendly errors**: clear messages for API failures and Pexels rate limits.
- **SEO**: per-page metadata and generated Open Graph images for detail pages.
- **Caching**: Pexels responses are cached on the server (search 1 min, lists 5 min, details 24 h).

## Tech stack

| Area          | Choice                                                                                 |
| ------------- | -------------------------------------------------------------------------------------- |
| Framework     | [Next.js 16](https://nextjs.org) (App Router), React 19                                |
| Language      | TypeScript (strict)                                                                    |
| Styling       | Tailwind CSS v4 (theme tokens in `app/globals.css`)                                    |
| Data fetching | Server Components + [TanStack Query v5](https://tanstack.com/query) for infinite lists |
| Icons         | [lucide-react](https://lucide.dev)                                                     |
| Data source   | [Pexels API](https://www.pexels.com/api/documentation/)                                |
| Tooling       | pnpm, ESLint, Prettier (with Tailwind class sorting)                                   |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20 or newer
- [pnpm](https://pnpm.io/installation)
- A free Pexels API key: create an account and request one at <https://www.pexels.com/api/>

### 1. Clone and install

```bash
git clone https://github.com/billalben/stock-media-platform-next.git
cd stock-media-platform-next
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.local.example .env.local
```

Then edit `.env.local`:

| Variable               | Required | Description                                                                                                           |
| ---------------------- | -------- | --------------------------------------------------------------------------------------------------------------------- |
| `PEXELS_API_KEY`       | Yes      | Your Pexels API key. The app cannot load any media without it.                                                        |
| `NEXT_PUBLIC_SITE_URL` | No       | Public origin of the site, used for canonical URLs and Open Graph images. For local work use `http://localhost:3000`. |

### 3. Run the dev server

```bash
pnpm dev
```

Open <http://localhost:3000>.

### Production build

```bash
pnpm build
pnpm start
```

## Scripts

| Command             | What it does                                |
| ------------------- | ------------------------------------------- |
| `pnpm dev`          | Start the dev server on `localhost:3000`    |
| `pnpm build`        | Create a production build                   |
| `pnpm start`        | Serve the production build                  |
| `pnpm lint`         | Run ESLint                                  |
| `pnpm typecheck`    | Generate route types and run `tsc --noEmit` |
| `pnpm format`       | Format all files with Prettier              |
| `pnpm format:check` | Check formatting without writing            |

## Pages

| Route               | Page                                      |
| ------------------- | ----------------------------------------- |
| `/`                 | Home: banners and feed previews           |
| `/photos`           | Curated photos, or search with `?query=…` |
| `/videos`           | Popular videos, or search with `?query=…` |
| `/collections`      | Featured collections                      |
| `/favorites`        | Your saved photos and videos              |
| `/photos/[id]`      | Photo detail                              |
| `/videos/[id]`      | Video detail                              |
| `/collections/[id]` | Collection contents                       |

## Project structure

```
app/              routes only: pages, layouts, API routes, providers
  (detail)/       photo, video and collection detail pages
  api/            proxy routes used by client components
components/
  layout/         Header, Footer, AppBar, Logo, Page
  ui/             generic UI: ErrorState, EmptyState, PaginatedList, MasonryGrid, skeletons
features/         one folder per domain (components, queries, server helpers, stores)
  photos/ videos/ collections/ favorites/ lightbox/ search/ media/ home/ theme/
lib/
  pexels/         server-only Pexels client
  api/            route helpers (server) and API client + usePaginatedQuery (browser)
config/site.ts    site name, URL, page size, cache times
types/pexels.ts   Pexels response types
```

### How data flows

- **Server pages** call the Pexels client in `lib/pexels` directly (marked `server-only`, so the API key is never bundled for the browser).
- **Client components** (infinite scroll, search) fetch from `/api/*` routes, which proxy to Pexels with the same server-side client and caching.
- **Client state** (favorites, search history, lightbox) lives in small stores built on `useSyncExternalStore`, persisted to `localStorage` where needed.

## Deployment

The app deploys to any platform that runs Next.js. On [Vercel](https://vercel.com/new):

1. Import the repository.
2. Add `PEXELS_API_KEY` and `NEXT_PUBLIC_SITE_URL` (your production URL) as environment variables.
3. Deploy.

## Credits

Photos and videos are provided by [Pexels](https://www.pexels.com) and belong to their photographers and videographers. Each detail page credits the creator and links to their Pexels profile. Please follow the [Pexels license](https://www.pexels.com/license/) and [API guidelines](https://www.pexels.com/api/documentation/#guidelines) when using this project.
