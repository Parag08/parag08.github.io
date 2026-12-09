# parag08.github.io

Personal site for **Parag Rahangdale** — INSEAD MBA candidate in Singapore, targeting product manager
and program manager roles.

Live at **https://parag08.github.io** (GitHub Pages, built from the root of `main`).

Static HTML/CSS/JS. No build step, no bundler, no package manager — the files in this repo *are* the
site. The only runtime dependency is THREE.js, **vendored locally** under `mountain-demo/vendor/` and
loaded through an import map in `index.html`, so nothing is fetched from a CDN.

> **Note for AI Agents:** Ignore `misc/` completely during normal work — it holds only archived, unlinked, or test-only files not shown to users. Do not load `misc/` into memory unless the user explicitly asks to run experimental tests or inspect archived pages.

## Pages

| Path | What it is |
|---|---|
| `index.html` | Home — scroll-driven mountain journey through career history, experience and education |
| `about.html` | Redirect to `index.html` (preserves legacy bookmarks) |
| `work.html` | Case-study index, styled as game save slots (gaming theme, Three.js cartridges) |
| `work/nutanix-files-migration/index.html` | Files migration at Nutanix — first case study in the gaming "results screen" layout |
| `work/nutanix-esxi-to-ahv/index.html` | In-place ESXi-to-AHV conversion at Nutanix (slot 02) |
| `work/valeo-health/index.html` | Route optimisation at Valeo Health |
| `work/everhaus/index.html` | AI-enabled investment platform (Strymin, formerly EverHaus Group) |
| `projects.html` | Projects: case studies, working demos and project summaries |
| `ideas.html` | Ideas index: product ideas not yet built (field-notebook theme, `ideas.css`) |
| `ideas/rehearsal-market/index.html` | Idea 01: market research on a simulated population, with a toy model (`ideas-toy.js`) |
| `ideas/idea-arena/index.html` | Idea 02: 15-day rounds where startup ideas are voted on, winner sold for ~$1 |
| `ideas/scam-shield/index.html` | Idea 03: on-device scam call and message shield that deletes data after the call |
| `valeohealth.html` | Standalone Valeo Health case page |
| `contact.html` | Email, LinkedIn, résumé |
| `misc/` | Archived / unused / test-only files (not shown to users; ignored by AI agents unless asked) |

Two self-contained sub-apps:

- `setld/` — "Settld" mobile product demo (relocation concierge). Own `styles.css`, `app.js`,
  `assets/`. See [`setld/README.md`](setld/README.md).
- `mountain-demo/` — the THREE.js scene that powers the home-page journey: `landscape.mjs`,
  `avatar.mjs`, `descent.js`, `models/`, `assets/`, and a pinned `vendor/` (three.module.js,
  GLTFLoader, RoundedBoxGeometry, SkeletonUtils, BufferGeometryUtils — see `THREE-LICENSE.txt`).
  See [`mountain-demo/README.md`](mountain-demo/README.md).

## Styles and scripts

| File | Role |
|---|---|
| `style.css` | Base site styling and layout |
| `about-journey.css` | Scroll-driven career journey on `index.html` |
| `projects-japan.css` | Recent-builds section with Japanese accents |
| `arcade.css` | Gaming accents for the case-study pages: save slots, boss bars, inventory, scoreboard |
| `arcade-scenes.js` | THREE.js scenes for the case-study pages (save-slot cartridges, data-flow) |
| `script.js` | Shared page behaviour (nav, reveals, motion) |
| `journey-loader.js` | Journey loading state / readiness handshake |
| `analytics.js` | Page-view analytics across live pages |

## Machine-readable bits

- `llms.txt` — LLM-facing description of the site and its pages
- `sitemap.xml` — canonical page list
- `robots.txt`
- `favicon-32.png`, `apple-touch-icon.png`, `assets/og-image.jpg` (social preview)
- `BingSiteAuth.xml`, `google3877fb22c60a10f1.html` — search-engine ownership verification files; do not rename or delete them

## Local preview

Serve over HTTP — ES modules, the import map and the `.mjs` scene files will not load from `file://`:

```bash
python3 -m http.server 5177 -b 127.0.0.1
```

Then open <http://127.0.0.1:5177/>.

## Deploying

Push to `main`; GitHub Pages rebuilds from the repository root.

```bash
git add -A && git commit -m "…" && git push
```

Check <https://parag08.github.io> a minute later. When you add or rename a page, update `sitemap.xml`
and `llms.txt` to match.

## Editing notes

- Every page is standalone HTML: header, nav and footer markup are repeated per page, so a nav change
  means touching each page in scope.
- `assets/fonts` and `assets/projects` hold ~7 MB of static media; keep large video out of the repo
  where possible.
- `work/` pages and `projects.html` cards share a layout — copy an existing one as a starting point.
