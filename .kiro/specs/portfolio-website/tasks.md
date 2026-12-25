# Implementation Plan

## Overview

This plan implements the static portfolio website from the approved requirements and design: fixed navbar, hero, two-column about, four service cards, projects rendered dynamically from `data/portfolio.json` with category filtering and a detail modal, and a closing CTA plus footer. All work happens inside the workspace root and reuses the existing image assets.

## Tasks

Build the static portfolio page inside the workspace root, reusing existing image assets and the visual language of the existing prototype (`taruh.css`/`style.css`).

- [x] 1. Scaffold page structure and base stylesheet
  - [x] 1.1 Create `index.html` with the full section skeleton (nav, hero, about, services, projects mount points, CTA, footer) and a fixed Navbar: logo/name on the left, menu items Home, About, Services, Projects, Contact, and a Hire Me button on the right, each linking to its section id. _Requirements: 1.1, 1.3_
  - [x] 1.2 Create `css/style.css` with the global reset, Poppins font, dark palette, `position: fixed` navbar styling, and `scroll-behavior: smooth` plus `scroll-padding-top` so anchors land below the fixed bar. _Requirements: 1.2, 1.3_
- [x] 2. Build the static content sections
  - [x] 2.1 Build the Hero Section: profile photo (`hero.png`) on the right over the dark mountain background (`foto3.JPG`), greeting, name, profession, Lorem Ipsum description, View My Work button (`#projects`) and Contact Me button (`#contact`), and the Trust Logos Row using existing logo images. _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_
  - [x] 2.2 Build the About Section as a two-column grid: left column with Lorem Ipsum description, experience bullet list, and a Download CV anchor pointing at a placeholder `cv.pdf` with the `download` attribute; right column with the four Info Cards (Location, Email, Phone, Languages). _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [x] 2.3 Build the Services Section as a responsive grid of exactly four Service Cards, each with a blue accent icon, title, and Lorem Ipsum description. _Requirements: 4.1, 4.2_
- [x] 3. Implement dynamic project rendering
  - [x] 3.1 Create `data/portfolio.json` with at least six project entries spanning at least three categories, following the field contract in the design document (id, title, image, category, techStack, description, link). _Requirements: 5.1, 5.2_
  - [x] 3.2 Create `js/main.js` with `loadProjects()` (fetch + JSON parse) and `renderProjects(projects, container)` emitting one card per project (image, title, tech-stack chips) with a data attribute mapping the card to its project. _Requirements: 5.1_
  - [x] 3.3 Implement `renderFilters(categories, container, onSelect)` deriving buttons from distinct categories plus an All button, and the pure `filterProjects(projects, category)` function re-rendering the card grid on selection. _Requirements: 5.2, 5.3, 5.4_
- [x] 4. Implement modal, CTA, and footer
  - [x] 4.1 Implement the Detail Modal: clicking a card opens an overlay populated with the project's large image, title, description, tech stack, and link; closing via the × control, backdrop click, and Escape key restores page scrolling. _Requirements: 5.5, 5.6_
  - [x] 4.2 Build the CTA Banner ("Let's Work Together") above the footer and the Footer with the three social anchors wrapping `ig.png`, `line.png`, and `link.png`, each opening its URL in a new tab with `rel="noopener"`. _Requirements: 6.1, 6.2, 6.3_
- [x] 5. Harden failures and verify behavior
  - [x] 5.1 Add the catch path around project initialization that renders the inline fallback message in the Projects Section and hides the filter bar without throwing. _Requirements: 5.7_
  - [x] 5.2 Write example-based DOM tests using a fixture JSON array covering: navbar menu/Hire Me links, hero content, about columns and Info Cards, four service cards, one-card-per-project rendering, filter buttons derived from categories, `filterProjects` selection and All behavior, modal open/close population, fetch-failure fallback, and footer social anchors. _Requirements: 1.1, 1.3, 2.1, 2.2, 2.3, 2.6, 3.1, 3.2, 3.3, 4.1, 4.2, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 6.2, 6.3_
  - [x] 5.3 Serve the workspace with a local static server and manually verify smooth-scroll anchors, the navbar staying visible during scroll, the CV download, filter/modal interactions with the seed data, and the footer links. _Requirements: 1.2, 1.3, 2.4, 2.5, 3.4, 5.3, 5.4, 5.5, 5.6, 5.7, 6.3_
- [x] 6. Visual and data revision pass
  - [x] 6.1 Add `certification` category support: append at least two Certification Entries to `data/portfolio.json` following the existing field contract and confirm the derived filter buttons, card rendering, and modal path treat them like any other category. _Requirements: 5.1, 5.2, 5.8_
  - [x] 6.2 Swap hero imagery: create `assets/images/bg-icon.jpg` (copy the existing `icon.png`), point the Hero background in `css/style.css` and the Icon Photo `src` in `index.html` at that path, add the black downward gradient behind the Icon Photo and the bottom `mask-image` fade-out so the photo blends into the hero background. _Requirements: 2.1_
  - [x] 6.3 Blend the Contact CTA into the Footer: replace the separate `#cta` and footer backgrounds/borders with one continuous gradient that resolves to pure black at the page bottom, removing any hard cut line between the sections. _Requirements: 6.1, 6.4_
  - [x] 6.4 Update the DOM tests: extend the fixture with Certification Entries and add assertions for the `certification` filter option and matching-only filtering, the Icon Photo asset path, the presence of the hero mask-image/gradient rules, and the continuous CTA-to-Footer gradient; rerun `node tests/dom.test.js` and record the results. _Requirements: 2.1, 5.2, 5.3, 5.4, 5.8, 6.4_
- [x] 7. Hero visual revision pass
  - [x] 7.1 Replace the Hero background in `css/style.css` with a full-black dark blue gradient (for example `radial-gradient(circle at 75% 40%, #0d2b45 0%, #08121f 45%, #05080f 100%)` or `linear-gradient(135deg, #05080f 0%, #091e33 50%, #05080f 100%)`) and remove every background-image photograph reference from the Hero rule. _Requirements: 2.1_
  - [x] 7.2 Restyle the Icon Photo in `css/style.css`: remove the rigid black backdrop box, present the photo as a circle (`border-radius: 50%`) or soft-rounded card in the cyan accent family, crop with `object-fit: cover; object-position: center top`, add the thin blue glow `box-shadow: 0 0 35px rgba(29, 139, 241, 0.25)`, and keep the bottom `mask-image` fade or `mix-blend-mode: lighten`/`screen` only where it improves blending. _Requirements: 2.7_
  - [x] 7.3 Remove the hero bottom icon row (`kom.png`, `music.png`, `mhs_logo.png`) from `index.html` together with its styles, rebalancing hero padding/margin so the content stays centered and evenly spaced against the gradient bottom. _Requirements: 2.6_
  - [x] 7.4 Update the DOM tests: drop the trust-logo assertions, assert the Hero gradient rule with no background image, the circular/glow/object-fit Icon Photo rules, and the absence of the hero icon row; rerun `node tests/dom.test.js` and record the results. _Requirements: 2.1, 2.6, 2.7_

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "3.1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "3.2"] },
    { "id": 2, "tasks": ["3.3", "4.1"] },
    { "id": 3, "tasks": ["4.2", "5.1"] },
    { "id": 4, "tasks": ["5.2", "5.3"] },
    { "id": 5, "tasks": ["6.1", "6.2", "6.3"] },
    { "id": 6, "tasks": ["6.4"] },
    { "id": 7, "tasks": ["7.1", "7.2", "7.3"] },
    { "id": 8, "tasks": ["7.4"] }
  ]
}
```

## Notes

- `fetch('data/portfolio.json')` only works over HTTP, not from the `file://` protocol; run a local static server (for example `python -m http.server`) during tasks 5.2 and 5.3.
- The seed project images can reuse existing dummy assets such as `kom.png` and `future_of_work_concept_illustration.jpg`; placeholder social URLs in the footer are expected to be replaced with real profiles later.
- The live page files are `index.html`, `css/style.css`, and `js/main.js`; the prototype-era `taruh.css`, root `style.css`, and any `js/app.js` reference map to those live files and must not be edited for revisions.
- The former hero trust-logo images (`kom.png`, `music.png`, `mhs_logo.png`) stay in the workspace as unused assets after their hero row is removed; `kom.png` remains live as project card imagery.

