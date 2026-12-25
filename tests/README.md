# Portfolio Website — DOM tests (task 5.2)

Example-based DOM tests for the portfolio page. They load the real
`index.html` into jsdom, evaluate the real `js/main.js` inside that window,
and drive the page with a fixture project array that mirrors the
`data/portfolio.json` field contract.

## Coverage

- Navbar menu items, Hire Me button, and anchor targets (Req 1.1, 1.3)
- Hero photo, greeting/name/profession/description, both action buttons,
  and the Trust Logos Row (Req 2.1, 2.2, 2.3, 2.6)
- About two-column grid, description/experience list, Download CV anchor,
  and the four Info Cards (Req 3.1, 3.2, 3.3)
- Exactly four Service Cards with icon, title, description (Req 4.1, 4.2)
- One project card per fixture entry, derived filter buttons,
  `filterProjects` selection and All behavior (Req 5.1–5.4)
- Detail Modal open/populate plus close via x, Escape, and backdrop
  click (Req 5.5, 5.6)
- Fetch-failure inline fallback with the rest of the page intact (Req 5.7)
- Footer social anchors opening in a new tab with `rel="noopener"`
  (Req 6.2, 6.3)

## Running

Install the single dev-time dependency once (already present under
`node_modules/`; it does not modify any package manifest):

```
npm.cmd install jsdom --no-save --no-package-lock --no-audit --no-fund
```

Then run, from the workspace root (`d:\coba`):

```
node tests/dom.test.js
```

The script prints one `PASS` line per assertion and exits with code 0 on
success, 1 with a `FAILED: <message>` line otherwise.

The manual browser/server verification is tracked separately as task 5.3.
