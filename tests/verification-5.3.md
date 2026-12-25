# Task 5.3 — Local server verification run notes

Date: task 5.3 execution. Server: `python -m http.server 8123 --bind 127.0.0.1`
served from the workspace root `d:\coba`, then stopped and removed afterwards.

## HTTP availability (all returned 200)

- `index.html` (12646 B), `css/style.css` (21078 B), `js/main.js` (15445 B)
- `data/portfolio.json` (2861 B, application/json)
- `cv.pdf` (588 B, application/pdf; GET body starts with `%PDF-`), so the
  Download CV anchor (`href="cv.pdf" download="cv.pdf"`) has a real target
- Images referenced by markup/JSON/CSS: `hero.png`, `foto3.JPG`,
  `mhs_logo.png`, `music.png`, `kom.png`, `ig.png`, `line.png`, `link.png`,
  `future_of_work_concept_illustration.jpg`
- The stylesheet's only `url()` asset reference, `url('../foto3.JPG')` on the
  hero section background, resolves to `/foto3.JPG` with status 200

## Anchor targets (Req 1.3, 2.4, 2.5)

Every `href="#..."` in `index.html` resolves to an existing element id:
`home`, `about`, `services`, `projects`, `contact`. This covers the five
navbar menu items, Hire Me, hero "View My Work" (#projects), hero "Contact Me"
and the CTA button (#contact footer).

## Navbar and smooth scrolling (Req 1.2, 1.3)

`css/style.css` declares `html { scroll-behavior: smooth; scroll-padding-top:
90px; }` and `.navbar { position: fixed; top: 0; width: 100%; z-index: 999; }`.
Combined with the resolving anchor targets above, the markup/CSS contract for
smooth anchor navigation below the fixed bar is in place. Actual viewport
scrolling cannot be asserted without a browser (see residual checks).

## Seed data / filters / modal (Req 5.3–5.6)

A jsdom pass booted the real `index.html` + `js/main.js` with the seed JSON
fetched over HTTP from the running server. Results (all PASS):

- Seed JSON: 8 entries, field contract intact, 4 distinct categories
  (web, mobile, design, backend), 2 projects per category.
- Rendered filter buttons in order: `all, web, mobile, design, backend`,
  matching the categories `deriveCategories` derives from the seed.
- Selecting each category re-rendered exactly its 2 matching cards; "All"
  restored all 8 cards.
- Clicking a seed card ("Brand Identity System") opened the modal with the
  correct image, title, description, full tech stack, and link; the × control
  closed it and restored body scrolling. Escape and backdrop close were
  covered by the fixture-based DOM tests below.

## Regression pass (final)

`node tests/dom.test.js` — 116 assertions passed, exit code 0. Includes the
Req 5.7 fetch-failure fallback (inline message, hidden filter bar, page
intact) and Req 6.3 footer anchors (`target="_blank"`, `rel="noopener"`).

## Residual human-in-browser checks

- Visual confirmation that the navbar stays visible while scrolling and that
  anchor jumps animate smoothly and land below the bar.
- That clicking Download CV triggers the browser's file-download flow.
- That footer social icons open their (placeholder) URLs in a new tab.
