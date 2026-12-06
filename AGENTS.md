<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Setup

- **Package manager**: `pnpm` (not npm/yarn). The lockfile is `pnpm-lock.yaml`.
- **Env**: Copy `.env.local.example` to `.env.local` and set `PEXELS_API_KEY` (the app won't work without it).

## Commands

| Command          | Does                                   |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Start dev server (localhost:3000)      |
| `pnpm build`     | Production build                       |
| `pnpm lint`      | Run ESLint                             |
| `pnpm typecheck` | Generate route types + `tsc --noEmit`  |
| `pnpm format`    | Prettier (with Tailwind class sorting) |

There is no test suite. Run `lint`, `typecheck` and `build` before committing.

## Architecture

- **Next.js 16 App Router** with React 19, TypeScript strict mode, Tailwind CSS v4, TanStack Query v5.
- Path alias: `@/*` → project root (`./*`).

```
app/            routes only: thin pages, layouts, API routes, providers.tsx
components/
  layout/       Header, Footer, AppBar (detail-page top bar), Logo, Page/PageHeading
  ui/           generic pieces: ErrorState, EmptyState, PaginatedList, MasonryGrid, skeletons…
features/<name>/  everything for one domain: components/, queries.ts (client),
                server.ts (server-only helpers), stores and hooks
  photos, videos, collections, favorites, lightbox, search, media (shared by photos+videos),
  home, theme
lib/
  pexels/       server-only Pexels client (client.ts) + one file per resource
  api/          route-helpers (server), api-client + usePaginatedQuery (browser)
  load.ts       attempt / loadOrNotFound / parseMediaId for server pages
  create-store  tiny useSyncExternalStore store (+ localStorage-persisted variant)
  errors, format, og, url
config/site.ts  site name/title/URL, PER_PAGE, REVALIDATE
types/pexels.ts Pexels response types
```

- `app/api/*/route.ts` — proxies for client components. Most are one line built from `listRoute`, `searchRoute` or `detailRoute` in `lib/api/route-helpers.ts`.
- `app/(detail)/` — route group (parens don't affect URL). Its `layout.tsx` wraps detail pages with `data-detail-page=""`, which via CSS removes the sidebar margin on XL screens. The Header detects detail paths via regex and renders `null`; detail pages render `AppBar` instead.
- `stock-media-platform-main/` — legacy reference. Excluded from lint and git. Do not modify.

## Styling (Tailwind CSS v4)

- No `tailwind.config.*` file. All theme tokens are defined in `globals.css` via `@theme inline { … }`.
- **Important**: The `@theme inline` block maps CSS custom properties (e.g. `--color-primary: var(--_primary)`) to Tailwind utilities, so classes like `bg-primary`, `text-on-surface`, `border-outline-variant` work.
- Custom utility classes (`.icon-btn`, `.card`, `.btn-primary`, `.banner-card`, etc.) are defined with `@layer components { … }` in `globals.css`.
- Dark mode uses `data-theme="dark"` attribute (not Tailwind's `dark:` variant). Three themes exist: `.primary`, `.secondary`, `.tertiary` for banner cards.

## Conventions

- **Server data**: import from `@/lib/pexels` (marked `server-only`). Functions take option objects: `searchPhotos({ query, page, perPage, filters })`. Wrap calls with `attempt()` (sections) or `loadOrNotFound()` (detail pages) from `lib/load.ts` and render `<ErrorState error={…} />` on failure — see `app/(detail)/photos/[id]/page.tsx`.
- **Client data**: client components never call Pexels. Add a hook in `features/<name>/queries.ts` built on `usePaginatedQuery` (TanStack `useInfiniteQuery` over an `/api/*` route) and render it with `<PaginatedList>`, which handles loading, error/retry, empty and infinite scroll — see `features/photos/components/PhotoGallery.tsx`.
- Keep `app/**/page.tsx` thin: params, metadata, loading data, then render a component from `features/`.
- Client components must start with `"use client"`.
- Client state (favorites, search history, lightbox) lives in stores made with `lib/create-store.ts`, read with `useStore`. Persisted stores use `localStorage` and sync across tabs.
- Theme: `features/theme/ThemeProvider.tsx` (localStorage + system preference, sets `data-theme`); use `<ThemeToggle />` for the button.
- Site name, page size and cache times come from `config/site.ts`; don't hard-code "Pixstock".
- Icons come from `lucide-react`.
- Images are plain `<img>` tags (`@next/next/no-img-element` is off), loaded from `images.pexels.com`.
- Route params are `Promise<{ id: string }>` (Next.js 16 convention: must `await params`).
