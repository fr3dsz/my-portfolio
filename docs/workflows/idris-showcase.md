# Workflow: IDRIS showcase

`/idris/` is a reviewed, static copy of the showcase in the private Idris repository, served from `public/idris/` outside the React app. The Idris repository owns the source.

## Source

Tag `v4.3.0`. Read files with `git show <tag>:<path>`, never from the working folder, which can hold uncommitted notes.

| Source | Here |
|---|---|
| `docs/workflow.html` | `public/idris/index.html` |
| `docs/showcase/*.html`, `showcase.css`, `team.js`, `logo.svg`, `office.webp` | `public/idris/showcase/` |

## Publishing rules

Everything in `public/idris/` is public. It must not contain:

- a link to the private repository, a clone or install instruction, or an install button
- local paths (`/Users/`, `~/Dev`), email addresses, employer or client names, or notes about a work machine
- internal file references such as the backlog, pull request numbers, commit ids, or the name of a work code host

## Changes from the source

- Every internal URL is absolute under `/idris/`, so the pages also work at `/idris` without the trailing slash.
- Each page has its own description, canonical and Open Graph tags.
- The repository link in the header is a "Luis Conda" link back to `/`. In `showcase.css`, `.repo` is renamed `.back`, stays visible on phones, and the brand subtitle is hidden there to make room. No other CSS changes.
- Home: the Install section and its button are gone, "Follow one prompt" is the only hero button, and a note says the source is private with a "Get in touch" link to the LinkedIn profile in `src/constants/index.js`. `/#contact` does not reach Contact, because the page renders after the browser has handled the hash.
- History: the "work rebuild" entry and internal sources are removed, v4.2.0 and v4.3.0 are added from the changelog, and only v4.3.0 is marked "Now".
- Docs: the Windows answer no longer tells the reader to install.
- Footers name the sources without linking to them.

## Refresh the copy

1. Pick the new tag and compare: `git diff v4.3.0 <tag> -- docs/workflow.html docs/showcase`.
2. Copy the changes over and apply the list above again.
3. Search `public/idris` for everything under Publishing rules, then read each page once.
4. Check all five pages at 390 and 1280 px with `npm run build` and `npm run preview`: no failed request, no console error.
5. Update the tag in this file.

The dev server (`npm run dev`) does not serve `index.html` for folders, so check `/idris/` with the preview.
