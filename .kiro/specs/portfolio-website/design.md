# Design Document

## Overview

The Portfolio Website is delivered as a static single page: one `index.html`, one stylesheet, and one vanilla JavaScript module. No build step, framework, or server-side code is used. Project entries live in `data/portfolio.json` and are fetched at runtime, rendered as cards, filtered by category, and inspected through a detail modal.

The workspace already contains a working prototype (`akhir_perang.html`, `anjay.html`, `taruh.css`, `style.css`) and the required imagery (`icon.png`, `hero.png`, `foto3.JPG`, `kom.png`, `mhs_logo.png`, `music.png`, `ig.png`, `line.png`, `link.png`). The hero revision places a copy of `icon.png` at `assets/images/bg-icon.jpg` and uses that path for the Icon Photo only; the Hero background is a pure-black-to-dark-blue CSS gradient with no photograph behind it. The design reuses the existing visual language (dark background, blue gradient accents, Poppins font) rather than inventing new ones.

### Key Decisions

1. **Static HTML + CSS + vanilla JS** over a framework. The site is content-only, and `fetch` of local JSON works when served over HTTP; the tasks include a note to run a local static server during testing.
2. **Single source of truth for projects.** `data/portfolio.json` drives card rendering, filter buttons, and the modal, so no project data is duplicated in HTML.
3. **Derive filter options from data.** Filter buttons are generated from the distinct `category` values present in the JSON, plus a fixed "All" button, keeping requirement 5.2 automatically satisfied.
4. **Progressive degradation.** If `data/portfolio.json` fails to load, an inline fallback message is shown and every other section keeps working (requirement 5.7).
5. **Anchor navigation with CSS smooth scroll.** `scroll-behavior: smooth` and `scroll-padding-top` (already present in the existing stylesheets) implement the navbar and hero button scrolling criteria.
6. **Gradient hero with circular icon photo.** The Hero background is a full-black surface with a smooth dark blue gradient (for example `radial-gradient(circle at 75% 40%, #0d2b45 0%, #08121f 45%, #05080f 100%)`); the Icon Photo (`assets/images/bg-icon.jpg`) is presented as a circle or soft-rounded element in the cyan accent family, cropped via `object-fit: cover; object-position: center top`, finished with a thin blue glow (`box-shadow: 0 0 35px rgba(29, 139, 241, 0.25)`), and may blend into the gradient through `mix-blend-mode` plus a bottom `mask-image` fade instead of sitting in a framed black box.
7. **Continuous bottom gradient.** The CTA Banner and Footer share one background gradient that resolves to pure black at the page bottom, replacing any section border that would read as a hard cut line.

## Architecture

```mermaid
flowchart TD
  subgraph Client["Browser (static hosting)"]
    HTML["index.html\nNavbar / Hero / About / Services\nProjects mount / CTA / Footer"]
    CSS["css/style.css"]
    JS["js/main.js"]
    JSON["data/portfolio.json"]
  end
  HTML --> CSS
  HTML --> JS
  JS -->|"fetch on DOMContentLoaded"| JSON
  JS -->|"render cards + filters"| HTML
  JS -->|"open/close detail modal"| HTML
```

## Components and Interfaces

### Navbar (Requirements 1.1–1.3)

- Structure: `nav.navbar > div.nav-container` with site logo/name on the left and, on the right, `ul.nav-menu` (Home, About, Services, Projects, Contact) followed by an anchor-styled `a.btn-hire` ("Hire Me") linking to `#contact`.
- Fixed positioning: `position: fixed; top: 0; width: 100%` with `scroll-padding-top` compensation on `html`, so the bar stays visible during scroll (1.2).
- Each menu item is `<a href="#section-id">`; CSS smooth scrolling provides the jump behavior (1.3). The Hire Me button scrolls to the Contact target at the footer.

### Hero Section (Requirements 2.1–2.6)

- Two-column layout: text block (greeting, `h1` name, profession line, Lorem Ipsum paragraph, buttons) on the left and the Icon Photo on the right (2.1, 2.2, 2.7). The section background is the Hero Gradient — full black with a smooth dark blue radial or linear gradient — and references no background image. The Icon Photo uses `assets/images/bg-icon.jpg`, rendered as a circle (`border-radius: 50%`) or soft-rounded card harmonized with the cyan accent, cropped with `object-fit: cover; object-position: center top`, given a thin blue glow (`box-shadow: 0 0 35px rgba(29, 139, 241, 0.25)`), and either left unframed with `mix-blend-mode: lighten`/`screen` plus the bottom `mask-image` fade or kept as the rounded glowing element; no rigid black backdrop box surrounds the photo.
- Buttons: `.btn-primary` "View My Work" targeting `#projects` (2.4) and `.btn-secondary` "Contact Me" targeting `#contact` in the footer area (2.5).
- Hero bottom spacing (2.6): the former Trust Logos Row markup is removed; hero content stays centered with balanced padding/margin against the bottom of the gradient.

### About Section (Requirements 3.1–3.4)

- CSS grid with two columns (3.1).
- Left column: Lorem Ipsum paragraphs, a bulleted experience list, and `a.btn-cv[href="assets/cv.pdf"][download]` (3.2, 3.4). A placeholder `cv.pdf` is created so the download attribute has a real target.
- Right column: four Info Cards, each with an icon, a label (Location, Email, Phone, Languages), and placeholder value text (3.3).

### Services Section (Requirements 4.1–4.2)

- A responsive grid (`grid-template-columns: repeat(2, 1fr)` on desktop, collapsing to one column on narrow screens) holding exactly four Service Cards (4.1).
- Each card: an icon rendered in the blue accent color (`#4facfe`/`#00f2fe` gradient family already used by the prototype), an `h3` title, and a Lorem Ipsum paragraph (4.2).

### Projects Section (Requirements 5.1–5.7)

JavaScript module `js/main.js` exposes this internal structure:

- `loadProjects(): Promise<Project[]>` — `fetch('data/portfolio.json')`, then `response.json()`; throws on non-OK responses or invalid JSON.
- `renderProjects(projects, container)` — builds one card element per project (dummy image, title, tech-stack chips) and attaches a `data-index` attribute pointing back into the loaded array (5.1).
- `renderFilters(categories, container, onSelect)` — emits an "All" button plus one button per distinct category (5.2).
- `filterProjects(projects, category)` — pure function returning all projects when category is `"all"`, otherwise only entries whose `category` equals the selection (5.3, 5.4). Certification Entries flow through the same card rendering, filter derivation, and modal path as every other category (5.2, 5.8).
- `openModal(project)` / `closeModal()` — populate and toggle a dialog overlay showing the large image, title, description, tech stack, and project link; close via an × button, backdrop click, or Escape key (5.5, 5.6).
- Card clicks delegate to `openModal(projects[index])`.

### CTA Banner and Footer (Requirements 6.1–6.3)

- CTA Banner: full-width band above the footer with the heading "Let's Work Together" and a contact button (6.1).
- Footer: three anchor elements wrapping the social icons `ig.png`, `line.png`, and `link.png`, each with `target="_blank" rel="noopener"` and a placeholder `href` to be replaced with the owner's real profiles (6.2, 6.3).
- Gradient continuity (6.4): the CTA Banner and Footer share one continuous background gradient that darkens to pure black at the page bottom; borders or per-section backgrounds that would create a hard cut line between `#cta` and `#contact` are removed.

## Data Models

`data/portfolio.json` is a top-level array of project objects:

```json
[
  {
    "id": "project-1",
    "title": "Project One",
    "image": "assets/kom.png",
    "category": "web",
    "techStack": ["HTML", "CSS", "JavaScript"],
    "description": "Lorem ipsum dolor sit amet.",
    "link": "https://example.com/project-1"
  }
]
```

Field contracts used by the renderer:

| Field | Type | Purpose |
| --- | --- | --- |
| `id` | string | Stable identifier for the modal lookup |
| `title` | string | Card and modal heading |
| `image` | string | Relative path to the card/modal image |
| `category` | string | Filter key; distinct values become filter buttons |
| `techStack` | string[] | Chips on the card and modal |
| `description` | string | Body text shown in the modal |
| `link` | string | External project link inside the modal |

The seed file contains at least six entries spanning at least three categories, including at least two Certification Entries (`category: "certification"`), so filtering — including the `certification` option — has visible effect.

## Error Handling

- **JSON fetch failure or invalid JSON (5.7):** `loadProjects` failure is caught in the initialization path; the Projects Section renders an inline message ("Project data could not be loaded.") and the filter bar is hidden. No `alert` is used, and no exception escapes to break the rest of the page.
- **Missing image assets:** cards and modal use `alt` text and degrade gracefully if an image path is absent.
- **Modal state:** Escape key and backdrop click always close the modal; body scrolling is re-enabled on close.

## Testing Strategy

Because the behavior is UI rendering over static data, property-based testing does not fit; the coverage plan uses example-based DOM tests plus manual verification in a browser.

- **Example DOM tests (jsdom or lightweight test harness):**
  - Navbar renders the five menu items and the Hire Me button, all pointing at existing section ids (1.1, 1.3).
  - Hero contains the Icon Photo sourced from `assets/images/bg-icon.jpg`, the greeting, name, profession, description, and both buttons, with no trust-logo icon row present in the markup; the stylesheet defines the full-black dark blue Hero Gradient with no background image on the hero rule, and the Icon Photo rules include the circular/soft-rounded treatment, `object-fit: cover`, `object-position: center top`, and the thin blue glow shadow (2.1–2.3, 2.6, 2.7).
  - About renders two columns, four Info Cards with the expected labels, and the Download CV anchor with a `download` attribute (3.1–3.3).
  - Services renders exactly four cards with icon, title, and description nodes (4.1, 4.2).
  - With a fixture JSON array, `renderProjects` emits one card per entry and `renderFilters` emits "All" plus one button per distinct category (5.1, 5.2).
  - `filterProjects(fixture, "web")` returns only matching entries; `filterProjects(fixture, "all")` returns every entry; a fixture containing Certification Entries yields a `certification` filter option and a matching-only filtered result (5.3, 5.4, 5.8).
  - Clicking a card opens the modal populated from that project; the close control closes it (5.5, 5.6).
  - A rejected fetch leaves the fallback message and the rest of the page intact (5.7).
  - Footer contains three social anchors with `target="_blank"` (6.2, 6.3), and the stylesheet defines one continuous CTA-to-Footer gradient ending in black with no hard cut border between the two sections (6.4).
- **Manual browser verification:** served via a local static server (for example `python -m http.server`), checking smooth-scroll anchors, the fixed navbar while scrolling, the CV download, and filter/modal interactions with the seed data.
