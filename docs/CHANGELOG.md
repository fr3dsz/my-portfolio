# Changelog

History derived from the git log (newest first). Future entries should be appended here following the same format: `[hash] <description>`.

## Unreleased

## v1.2.1 — 2026-12-29

- Fixed: `/done-means-proven/` with a trailing slash returned 404 instead of redirecting to `/idris/`.

## v1.2.0 — 2026-12-29

- The IDRIS showcase is published at `/idris/` and replaces the "Done Means Proven" page and card image. `/done-means-proven` redirects to it.
- The page title is "Luis Conda - Portfolio". The default copy introduces a Junior R&D Engineer aiming to be an AI Engineer.
- The tech stack lists four groups with full-color icons. "Microsoft" is removed.
- The navigation hides section numbers between 768 and 1023 px so six links fit.
- New content script `refresh-content.ts` (dry run by default) updates the CMS text and cards and adds a Work Projects section.

## v1.1.1 — 2026-11-03

- Mobile layout: sections sit closer together on phones (shared `.section-space` class), the hero fits its content instead of filling the screen, Contact's top spacing matches the other sections, and the hero's Status text stays beside its label and wraps in its own column. Desktop is unchanged.

## v1.1.0 — 2026-11-02

- Projects can have up to 8 photos (Studio and `/admin`, with alt text and optional captions). The project modal shows them as a carousel with buttons, dots, a counter, arrow keys, and swipe. The old single image still works when Photos is empty.

## v1.0.0 — 2026-11-02

First tagged release: the live portfolio with the Sanity-backed content, custom `/admin`, and everything below.

- Projects have a Status (Live or Coming soon) in the Studio and `/admin`. Coming-soon projects show a badge and no live link; existing projects stay live. The Done Means Proven page lost its specific numbers and internals, gained two generic diagrams, and has a card image at `public/assets/done-means-proven-card.png`.

- Experience entries can carry up to 8 photos (alt text required, caption optional), edited in the Studio and under Photos in `/admin`, and shown as a strip under the highlights.

- Hero facts now read Role, Goal, Status, Base; the Stack row is replaced by an editable Goal (default "AI Engineer"). The default role is "Junior R&D Engineer". Status reuses the availability toggle and label.

- The Experience rail reacts to scrolling again: an accent fill grows down it and each entry's dot activates when it is mid-viewport, both static with reduced motion.

- Project overlay: removed the backdrop blur and the "Case study" label; project images are resized and lazy-loaded and rows no longer re-render when one opens.

- Experience entries now have an employment type, an "I currently work here" toggle, and start and end dates picked by month and year, in both the Studio and `/admin`. The timeline shows "Jan 2023 – Dec 2024 · 2 yrs" and "Acme · Full-time". Old `date` strings still display until each entry is re-entered.

- Projects section defaults are now nav label "Projects" and anchor `#projects`, replacing "Work" and `#work`. Project detail paragraphs saved as plain text now display.

- Added "Done Means Proven", a standalone case study page at `/done-means-proven/`, served from `public/` outside the React app.

- Custom admin panel at `/admin` (Sanity App SDK): dashboard, page layout builder, projects/experience/tech stack lists and editors with drag-and-drop order, About and Site settings editors, drafts with publish/discard/delete, image and résumé uploads. `vercel.json` now rewrites `/admin*` to the app instead of redirecting to the Studio.

- Availability marker redrawn (olive ring with centre when available, stone ring with dash when not). A blank label while unavailable hides the Hero status row and About availability block; a blank label while available falls back to the default label. About reads lead, then facts (availability and `Get in touch` first), then education and tech stack; the role now shows under the heading and the photo moves to the end of the facts column.

- Projects section default title is now "Personal Projects". The live title is stored in Sanity (Home Page Layout), so it changes once edited there. Timeline entries no longer nest an `li` inside an `li`.

- Hardening from the admin review: social and project links only render as `http(s):` or `mailto:`; `/admin` can't be framed, and all paths send `nosniff` and a referrer policy.

- `/admin` uses `SDKProvider` instead of `SanityApp`, which redirects to sanity.io/welcome on any non-local host unless framed by the Sanity dashboard.

- `/admin` has its own sign-in page that logs in through `api.sanity.io` with the project id, because `sanity.io/login` rejects origins outside Sanity's domains. The session token is passed to the SDK as `auth.token`.

- Frontend live on Vercel at https://fr3dsz-portfolio.vercel.app; origin added to Sanity CORS; dashboard `SITE_URL`, canonical and `og:url` point at it.

- Add `vercel.json` (Vite preset; `/admin` → hosted Studio redirect) and deploy notes in `docs/workflows/dev-build.md`.

- Studio upgraded to Sanity 6.20 (react/react-dom 19.3.1) to fix schema extraction on deploy; first deploy to https://fr3dsz-portfolio.sanity.studio (`studioHost`, `appId` in `sanity.cli.ts`). Singletons seeded and order ranks backfilled in `production`.

- Phase 4 (branch `development`): Studio dashboard with a content-checklist overview widget, recently-edited list and project widgets; drag-and-drop ordering for projects and experience (`orderRank`) with a backfill script; frontend queries sort by `orderRank`; Studio gets its own `@types/react-dom` and an `icons.tsx` wrapper for `@sanity/icons` v5.

- Phase 3 (branch `development`): page builder — `homePage` singleton with reorderable, toggleable sections (hero, about, projects, experience, contact, text); `src/sections/registry.js`; derived nav links, anchors and section numbers; hero standfirst/stack line and contact intro editable; seed script includes the default layout.

- Phase 2 (branch `development`): `siteSettings` and `about` Sanity singletons with custom Studio structure and locked actions; frontend `SiteSettingsProvider` + `useSiteSettings`, `src/lib/content.js` fetch-and-merge with fallbacks; About gains photo, Currently, Education and CMS-driven tech groups; shared `AvailabilityStatus`; seed script for the singletons.

- Phase 1 polish (branch `development`): visitor-relative time zone in About, new Contact section (05) with `mailto:`, copy button and optional résumé link; nav adds Experience and Contact (desktop from `md`); GitHub added to socials, empty WhatsApp entry removed; readable tech-stack labels; meta description + Open Graph tags; copyright year computed.

- No tests exist yet; nothing automated in CI.

## `31f3288` — redesign: editorial-technical layout, drop 3D hero and parallax

- New token system and typography in `index.css`; removed Ghost/GLB hero, parallax layers, orbiting circles, dead code and unused assets.
- Added `SectionHeading`, favicon, and project docs.

## 2026-08-06 — `de9933d` feat: added backend using sanity, and improved to be more scalable

- Added Sanity Studio backend under `backend/my-portfolio/`.
- Schema types: `project`, `experience`, `techStack`.
- Frontend now fetches Projects and Experiences from Sanity (`src/lib/sanity.js`, `src/lib/queries.js`).

## `4106ca4` — updated ReadMe file

- Rewrote root `README.md` (tech stack, structure, sections, credits).

## `28bf0de` — minor adjustments

## `784923b` — added Projects, Experience, and Footer Section

- Added `Projects.jsx`, `Experiences.jsx`, `Footer.jsx`, and supporting components (`Project`, `ProjectDetails`, `Timeline`).

## `ba85d02` — added About Section

- Added `About.jsx` with timezone widget, copy-email button, and orbiting tech-stack icons.

## `9da4ed3` — added Ghost.jsx and small animations and effects

- Added the 3D ghost model component and entrance/wobble animations.

## `d99ab61` — added Parallax Background

- Added `ParallaxBackground.jsx` (layered scroll parallax).

## `32f12d4` — Desktop View in HeroText.jsx

- Added the desktop variant of the hero copy.

## `2505560` — Navbar Section

- Added `Navbar.jsx` with mobile menu.

## `90963fd` — Project Setup

- Vite + React scaffolding (`vite.config.js`, `eslint.config.js`, base deps).

## `0fde24d` — Fresh start

## `050dffd` — resolve README conflict

## `73e39ee` — Project Setup

## `034ee71` — Initial commit
