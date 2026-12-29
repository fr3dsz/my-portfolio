# Architecture

## Overview

Monorepo-style layout: a Vite/React frontend at the repo root and a Sanity Studio backend under `backend/my-portfolio/`. The frontend is a single-page portfolio composed of page "sections" that mix CMS-driven data (Projects, Experiences) with hardcoded content (About, Footer).

```
repo root
├── index.html            # Vite entry, mounts #root
├── vite.config.js        # react + tailwindcss plugins
├── package.json          # frontend deps/scripts
├── eslint.config.js      # flat config
├── public/               # static assets served at /
│   ├── assets/           # SVG logos, copy icons, project images
│   ├── idris/            # static IDRIS showcase
├── src/
│   ├── main.jsx          # createRoot -> <App/>
│   ├── App.jsx           # section composition
│   ├── index.css         # Tailwind v4 @theme + custom utilities/animations
│   ├── sections/         # Navbar, Hero, About, Projects, Experiences, Contact, Testimonial, Footer
│   ├── components/       # reusable pieces (SectionHeading, Timeline, Project, Timezone, etc.)
│   ├── lib/              # sanity client + GROQ queries
│   └── constants/        # hardcoded socials/reviews/project data
└── backend/my-portfolio/ # Sanity Studio (TypeScript)
    ├── sanity.config.ts  # project cnu9hemn / dataset production
    ├── sanity.cli.ts
    └── schemaTypes/      # project.ts, experience.ts, techStack.ts
```

## Composition

The page is a page builder driven by the Sanity `homePage` singleton (`sections[]`):

1. `App.jsx` calls `fetchHomeSections(knownSectionTypes)` and renders nothing (an empty `min-h-screen` placeholder) until the layout is known, so a customized order never flashes the default one first. On fetch failure it uses `defaultSections`.
2. `normalizeSections` (`src/lib/content.js`) drops disabled and unknown types, fills blank fields from the type's entry in `defaultSections`, slugifies and de-duplicates anchors (`work`, `work-2`, …), and assigns `code` = position (`01`, `02`, …). If nothing visible remains, `defaultSections` is used.
3. Each section is looked up in `src/sections/registry.js` (`_type` → component) and rendered as `<Section section={…} />`. Components read `section.anchor` (element id), `section.code` and `section.title` (for `SectionHeading`), plus type-specific fields (`standfirst`, `goal`, `intro`, `body`).
4. Nav links are derived from sections with a non-blank `navLabel`; `Navbar` receives them as `links`. A blank `navLabel` deliberately keeps a section out of the nav.

`Navbar` is fixed; desktop links show from `md` up, a full-screen menu below. `Footer` is always last and not part of the builder.

Section types: `heroSection`, `aboutSection`, `projectsSection`, `experienceSection`, `contactSection`, `textSection`. `Testimonial.jsx` is not registered (placeholder data). Adding a type: `docs/workflows/page-sections.md`.

## Data layer

Two sources of truth:

1. **Sanity (CMS)** — `src/lib/sanity.js` exports a read-only `client` (`useCdn: true`). Queries live in `src/lib/queries.js` as GROQ. Consumers:
   - `src/sections/Projects.jsx` — fetches and transforms project documents, renders a row per project + preview modal.
   - `src/sections/Experiences.jsx` — fetches experience documents into `Timeline`.
   - **Singletons** (fixed ids `homePage`, `siteSettings`, `about`; layout is described above) are fetched through `src/lib/content.js`, which merges each field with the fallbacks in `src/constants/index.js` (`defaultSettings`, `defaultAbout`). A CMS value wins only when filled in, so missing or half-filled documents never blank the page, and a failed fetch leaves the fallbacks in place.
   - `SiteSettingsProvider` (wraps `<App/>` in `main.jsx`) fetches settings once and exposes them via `useSiteSettings()` (`src/lib/siteSettings.js`) to Hero, HeroText, About, Contact, Footer and `AvailabilityStatus`.
   - `About.jsx` fetches the `about` singleton itself (bio, photo, currently, education, tech groups).
2. **Hardcoded constants** — `src/constants/index.js`: the fallbacks above, plus `reviews` → `Testimonial.jsx` (section disabled).

Sanity schema types (`backend/my-portfolio/schemaTypes/`):
- `project` — title (required), description, subDescription[], href (url), status (live | coming-soon, missing = live), photos[] (image with hotspot, required `alt`, optional `caption`; max 8), image (hotspot, legacy: used only when photos is empty), tags[] (refs to techStack), orderRank (drag-and-drop), order (hidden, legacy).
- `experience` — title, job, employmentType (optional list), isCurrent, startDate and endDate ({month, year}), date (hidden, legacy fallback), contents[], orderRank (drag-and-drop), order (hidden, legacy).
- `experience` — also `photos[]` (image with hotspot, required `alt`, optional `caption`; max 8).
- `techStack` — name (required), icon (image, svg/png).
- `homePage` (singleton) — `sections[]` of the section object types in `schemaTypes/sections.ts`. Every section shares `enabled`, `title`, `navLabel`, `anchor` (regex-validated); hero adds `standfirst` (`*word*` → emphasis) and `goal` (the old `stackLine` is kept as a hidden legacy field and not read), contact adds `intro`, text adds `body[]`.
- `siteSettings` (singleton) — name, role, location, IANA timeZone (validated), availableForWork, availabilityLabel, email, resume (PDF file), socials[] {name, url}.
- `about` (singleton) — heading, bio[] (paragraphs), photo (+alt), currently[] {label, value}, education[] {school, credential, period}, techGroups[] {label, items[] → techStack}.

Studio (`sanity.config.ts`): a custom structure lists the singletons (`singletons` map in `schemaTypes/index.ts`: Home Page Layout, Site Settings, About) first as fixed documents, then the other types. Singletons are removed from "new document" templates and limited to publish / discard / restore actions. `scripts/seed-singletons.ts` creates all three with the current content and default layout (`createIfNotExists`).

Studio admin (phase 4):
- **Dashboard** (`dashboardTool`, first tool in the Studio): custom `dashboard/SiteOverviewWidget.tsx` (content counts, a checklist of missing content with "Fix" links into the document, hidden-section count, "Open site" button pointing at `SITE_URL` in `sanity.config.ts`), a "Recently edited" document list, and Sanity's project info/users widgets.
- **Drag-and-drop lists** for Projects and Experience (`@sanity/orderable-document-list`, `orderRank` field). `scripts/backfill-order-rank.ts` gives existing documents ranks matching their old `order`.
- **Icons**: `@sanity/icons` v5 has no named icon exports; `icons.tsx` wraps `<Icon symbol="…" />` for the few the Studio uses.
- The Studio declares its own `@types/react-dom`; without it TypeScript borrows the frontend's copy, which pulls in a second `@types/react` and breaks `@sanity/ui` component types.

## Rendering / visual systems

- **Hero**: typographic nameplate (`HeroText.jsx`) plus a mono facts list; facts read Role (site settings `role`), Goal (`heroSection.goal`, default "AI Engineer"), Status (`availableForWork` + `availabilityLabel`) and Base (`location`); the standfirst also comes from the `heroSection`.
- **About**: 12-col grid in reading order lead, facts, supporting detail (a single column below `md`). Left: heading, role and bio, then optional education and grouped tech stack (`Frameworks.jsx`). Right: a facts column with availability and `Get in touch`, `Timezone`, optional "Currently" list and optional photo. Optional blocks render only when filled in. `Timezone` shows the local time at `profile.timeZone`, its UTC offset, and the gap to the visitor's own time zone, all computed with `Intl` so DST is handled.
- **Contact**: `mailto:` link, `CopyEmailButton` (handles clipboard failure), optional résumé link.
- **Experiences**: `Timeline.jsx` draws a scroll-linked fill on the rail (motion `useScroll`/`useTransform`, `scaleY` only), in-view rail dots (`useInView`), and an optional photo strip per entry (`experience.photos[]`, max 8, normalised by `normalizeExperiencePhotos`). All of it is static under `prefers-reduced-motion`.
- **Projects**: row list (`Project` is memoised; images resized via CDN params and lazy-loaded) and a `ProjectDetails` modal with no backdrop blur. The modal shows `ProjectCarousel` (`motion/react`, reduced-motion aware) for photos. Projects with `status` "coming-soon" show a text badge and never render a live link.

## Styling

Tailwind v4 theme defined in `src/index.css` under `@theme`: warm-charcoal editorial tokens (`canvas`, `surface`, `elevated`, `line`, `ink`, `stone`, `accent`, `aubergine`, `status`) and three type roles (Fraunces display, Instrument Sans body, JetBrains Mono metadata). See `DESIGN-SPEC.md`. `#root` sets `overflow-x: hidden` (deliberately not on `body` — see `DECISIONS.md`).

## Admin (`/admin`)

A custom admin panel modelled on the Bedazzled project, built on the Sanity App SDK (`@sanity/sdk-react`) inside the same Vite app. The Studio stays available for anything it doesn't cover.

- **Entry split**: `src/Root.jsx` renders the public site, or for `/admin*` lazy-loads `src/admin/AdminApp.jsx`, so the SDK, `lucide-react` and `lexorank` live in their own chunk that visitors never download.
- **Auth**: `components/AuthGate.jsx` and `auth.js` sign in through `api.sanity.io` with the project id and make API calls on the project host (`sanity.io/login` rejects non-Sanity origins), keep the token in memory, and pass it to `<SDKProvider>` as `auth.token`. Sign-in uses the Sanity account (project members only; roles decide what can be edited). Requires the site origin in Sanity CORS **with credentials**.
- **Routing**: `src/admin/router.js`, a ~40-line History-API router (`usePath`, `navigate`, `matchPath`); routes are listed in `AdminApp.jsx`.
- **Editing model**: each field binds one document path, reading with `useDocument` and writing the draft with `useEditDocument` (`components/fields.jsx`). `PublishBar` shows draft state and publishes, discards or deletes through `useApplyDocumentActions`. The public site reads only published data.
- **Lists**: `components/CollectionList.jsx` + GROQ via `useQuery` (`perspective: "drafts"`; `_originalId` tells drafts apart). Projects and experience are ordered by `orderRank`; `useCollection.js` creates new documents at the end and reorders by patching LexoRank values onto the published document and its draft directly, matching the Studio's orderable-list plugin, so order changes need no publish.
- **Uploads**: `client.assets.upload` from `useClient`; image previews are built from asset refs (`imageUrl`/`fileUrl` in `src/admin/lib.js`).
- **Pages**: Dashboard (counts, content checklist, recent edits), Page layout (`homePage.sections`: reorder, show/hide, nav label, anchor, per-type copy, add sections), Projects, Experience, Tech stack (list + editor each), About, Site settings.
- **Styling**: the site's own tokens (`src/index.css`); one admin-only semantic token, `--color-danger`. Shared class strings in `src/admin/styles.js`.

## Static showcase and icons

`public/idris/` is a static copy of the IDRIS showcase, outside the React app (`docs/workflows/idris-showcase.md`).

The fallback tech stack in `src/constants/index.js` uses the icons in `public/assets/logos/`. Added icons and their sources:

| Files | Source | Change |
|---|---|---|
| `bash`, `nextjs`, `springboot`, `postgresql`, `sanity`, `claudecode`, `googleappsscript`, `vercel` | [Simple Icons](https://simpleicons.org) 16.42.0 (CC0-1.0) | fill color added |
| `python`, `java`, `typescript`, `angular` | [Devicon](https://devicon.dev) 2.17.0 (MIT) | TypeScript and Angular (`angularjs` mark) colors adjusted |

The marks remain trademarks of their owners.

## Content scripts

`backend/my-portfolio/scripts/site-content.ts` holds the copy sent to the CMS, used by `seed-singletons.ts` and `refresh-content.ts`. The defaults in `src/constants/index.js` are a hand-kept mirror of it.

## Configuration highlights

- `vite.config.js`: `@vitejs/plugin-react` + `@tailwindcss/vite`.
- `vercel.json`: Vite framework preset; rewrites `/admin` and `/admin/*` to `index.html` so the custom admin's client-side routes load, and permanently redirects `/done-means-proven` (and below) to `/idris/`.
- `eslint.config.js`: `@eslint/js` recommended + `react-hooks` + `react-refresh`, browser globals, ignores `dist`, allows unused vars matching `^[A-Z_]` or `motion`.
- Sanity studio uses `dashboardTool` + `structureTool` + `visionTool`; CLI sets `studioHost`/`appId` and enables auto-updates.
