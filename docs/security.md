# Security

## Trust model

- **Public site**: reads the public Sanity dataset anonymously through the CDN. It holds no token and has no write path.
- **`/admin`**: a static single-page app. Nothing in the app grants access. Sanity checks the token on every request against the signed-in user's project role, and that is the only real gate.
- **Secrets**: none in the repo or the bundle. `projectId` and `dataset` are public identifiers.

## Admin sign-in data flow

| Step | Detail |
|---|---|
| Entry | The user picks a provider on `/admin` and goes to `https://api.sanity.io/v1/auth/login/<provider>` with `projectId`, and `origin` set to the current admin URL |
| Validation | Sanity returns 403 for an `origin` outside the project's CORS list |
| Return | Sanity redirects back with a single-use `sid`, which `auth.js` removes from the URL straight away |
| Exchange | `GET /auth/fetch?sid=` returns the session token |
| Authorization | `GET /users/me` must return a user. Sanity then enforces roles on every read and write |
| Storage | Token in memory only (module state and React state). It is never written to browser storage or logged |
| Exposure | Sent only as a bearer token to Sanity. User name, email and picture are shown in the admin sidebar |
| Retention | Gone on reload. Sign-out also calls `POST /auth/logout`. A reload without sign-out leaves the server session open until Sanity expires it |

`sanity.io/login` only accepts `localhost` and Sanity's own domains, so it's avoided on purpose. API calls use the project host because `api.sanity.io` rejects this origin, but the login redirect has to start on `api.sanity.io`: providers return there, and its state cookie isn't shared with the project host. The SDK receives the token through its documented `auth.token` option.

## Experience photos data flow

| Step | Detail |
|---|---|
| Entry | A signed-in editor uploads images in `/admin` (Experience > Photos, Projects > Photos) or the Studio, with alt text and an optional caption |
| Validation | Max 8 photos and required alt in the Studio. `/admin` hides "Add photo" at 8 and shows alt errors inline but never blocks publishing. File type and size are checked only by the picker |
| Authorization | Sanity project roles on every write |
| Storage | Image assets in the Sanity dataset, referenced from `experience.photos` or `project.photos` |
| Exposure | Published photos, alt and captions are public through the CDN, with resize parameters on `cdn.sanity.io` URLs. Original files are reachable at the asset URL |
| Retention | Until the photo is removed from the entry and the asset is deleted under Studio Media. Removing it from the entry alone does not delete the asset |

Consent: photos can show people other than the owner. Only publish photos of people who have agreed to appear on a public site. Image metadata such as location can remain in the original file.

## Controls

- Project CORS list with credentials allowed: `http://localhost:5173` and `https://fr3dsz-portfolio.vercel.app`. Keep it to exact origins, never a wildcard.
- `/admin` sends `X-Frame-Options: DENY`. All paths send `X-Content-Type-Options: nosniff` and a strict referrer policy.
- Links from Sanity render only as `http(s):` or `mailto:` (`isSafeUrl` in `src/lib/content.js`).
- A project with `status` "coming-soon" renders no link, even if `href` is set (`src/sections/Projects.jsx`). Unknown status values count as live.
- Project screenshots are public once published. Check them for personal data, secrets, and internal paths first (`docs/workflows/projects-sanity.md`).
- The IDRIS showcase (`public/idris/`) is public and shows agent names, counts and step order on purpose. It has no link to the private repository, clone or install instruction, local path, email address, employer or client name, work-machine note, internal backlog reference, pull request number, commit id or work code host name (`docs/workflows/idris-showcase.md`). `/done-means-proven` redirects to it.
- Text about work projects stays generic: no company, client, colleague or internal product name, figure, outcome, data or screenshot.
- The content script `backend/my-portfolio/scripts/refresh-content.ts` is a dry run unless `--apply` is passed. Writing needs the signed-in user's Sanity token from the CLI; no token is stored in the repo. It saves a local, gitignored backup before it writes.
- Admin code loads in its own chunk, only on `/admin`.

## Known gaps

- Sign-in has no `state` value, so a crafted `/admin?sid=` link could sign someone into the sender's Sanity account. Sanity's roles still apply and the sidebar shows the account name.
- The `sid` is in the first request URL after sign-in, so it can appear in Vercel's request logs. It's single-use.
- A failed sign-out request is ignored, and the session stays open on the server until Sanity expires it.
- There is no Content-Security-Policy.
- The SDK's project lookup on `api.sanity.io` fails from this origin. The admin still renders without it. Its other auth client calls use the project host through `clientFactory`.
- Upload size and file type are checked only by the file picker. Uploading needs a write-capable Sanity account.
- Admin link validation warns but doesn't block publishing. The public site rechecks links.
- `npm audit` reports advisories in build-time packages (`vite`, `postcss`, `source-map-js`), which aren't shipped to visitors.
