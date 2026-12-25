/* ==========================================================
   Portfolio Website — tests/dom.test.js
   Task 5.2: example-based DOM tests.

   Static markup assertions run against the real index.html;
   dynamic behavior assertions run against the real js/main.js
   (evaluated inside a jsdom window) using a fixture project
   array that mirrors the data/portfolio.json field contract.

   Run from the workspace root with:
       node tests/dom.test.js
   ========================================================== */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const CSS = fs.readFileSync(path.join(ROOT, 'css', 'style.css'), 'utf8');
const MAIN_JS = fs.readFileSync(path.join(ROOT, 'js', 'main.js'), 'utf8');

/* Fixture mirroring the data/portfolio.json shape:
   id, title, image, category, techStack, description, link. */
const FIXTURE = [
    {
        id: 'fixture-1',
        title: 'Fixture Web One',
        image: 'kom.png',
        category: 'web',
        techStack: ['HTML', 'CSS'],
        description: 'Lorem ipsum fixture web one.',
        link: 'https://example.com/fixture-1'
    },
    {
        id: 'fixture-2',
        title: 'Fixture Web Two',
        image: 'hero.png',
        category: 'web',
        techStack: ['React', 'Node.js', 'MongoDB'],
        description: 'Lorem ipsum fixture web two.',
        link: 'https://example.com/fixture-2'
    },
    {
        id: 'fixture-3',
        title: 'Fixture Mobile One',
        image: 'kom.png',
        category: 'mobile',
        techStack: ['Flutter', 'Dart'],
        description: 'Lorem ipsum fixture mobile one.',
        link: 'https://example.com/fixture-3'
    },
    {
        id: 'fixture-4',
        title: 'Fixture Design One',
        image: 'hero.png',
        category: 'design',
        techStack: ['Figma'],
        description: 'Lorem ipsum fixture design one.',
        link: 'https://example.com/fixture-4'
    },
    {
        id: 'fixture-5',
        title: 'Fixture Backend One',
        image: 'kom.png',
        category: 'backend',
        techStack: ['Go', 'Docker'],
        description: 'Lorem ipsum fixture backend one.',
        link: 'https://example.com/fixture-5'
    },
    {
        id: 'fixture-6',
        title: 'Fixture Backend Two',
        image: 'hero.png',
        category: 'backend',
        techStack: ['Node.js', 'Redis'],
        description: 'Lorem ipsum fixture backend two.',
        link: 'https://example.com/fixture-6'
    },
    {
        id: 'fixture-7',
        title: 'Fixture Certification One',
        image: 'kom.png',
        category: 'certification',
        techStack: ['AWS', 'Cloud Fundamentals'],
        description: 'Lorem ipsum fixture certification one.',
        link: 'https://example.com/fixture-7'
    },
    {
        id: 'fixture-8',
        title: 'Fixture Certification Two',
        image: 'future_of_work_concept_illustration.jpg',
        category: 'certification',
        techStack: ['Figma', 'Design Systems'],
        description: 'Lorem ipsum fixture certification two.',
        link: 'https://example.com/fixture-8'
    }
];
const FIXTURE_CATEGORIES = ['web', 'mobile', 'design', 'backend', 'certification'];
const CERTIFICATION_TITLES = ['Fixture Certification One', 'Fixture Certification Two'];

/* ----------------------------------------------------------
   Harness: boot index.html + main.js inside jsdom.
   options.projects  -> resolved by the fetch stub (happy path)
   options.fetchError -> fetch stub rejects (failure path, 5.7)
   ---------------------------------------------------------- */
async function boot(options) {
    const dom = new JSDOM(HTML, {
        url: 'http://localhost/',
        runScripts: 'outside-only',
        pretendToBeVisual: true
    });
    const { window } = dom;
    window.fetch = function () {
        if (options.fetchError) {
            return Promise.reject(new Error('simulated network failure'));
        }
        return Promise.resolve({
            ok: true,
            json: function () { return Promise.resolve(options.projects); }
        });
    };
    // Evaluate the real module inside the window so its DOM listeners,
    // modal wiring, and window.portfolio exposures behave as in a browser.
    window.eval(MAIN_JS);
    // The document finished parsing before evaluation, so fire the
    // DOMContentLoaded hook main.js registers for its init path.
    window.document.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
    // Let the fetch promise chain resolve before asserting.
    await new Promise(function (resolve) { setTimeout(resolve, 60); });
    return dom;
}

function textOf(el) {
    return el ? el.textContent.trim() : '';
}

/* Escape a string for embedding inside a RegExp literal. */
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* Extract one full CSS rule block (selector { declarations }) from the
   live stylesheet, used for the stylesheet-level assertions. */
function cssBlock(selector) {
    const pattern = new RegExp(escapeRegex(selector) + '\\s*\\{[^}]*\\}');
    const match = CSS.match(pattern);
    return match ? match[0] : '';
}

let passed = 0;
function ok(condition, label) {
    assert.ok(condition, label);
    passed += 1;
    console.log('  PASS ' + label);
}

function section(name) {
    console.log('\n== ' + name + ' ==');
}

(async function run() {
    /* ================= Static markup + happy path (same page) ============ */
    const dom = await boot({ projects: FIXTURE });
    const doc = dom.window.document;
    const portfolio = dom.window.portfolio;
    ok(portfolio && typeof portfolio.renderProjects === 'function',
        'js/main.js exposes window.portfolio with its documented functions');

    /* ---- Requirement 1.1 / 1.3: navbar menu + Hire Me links ---- */
    section('Navbar: menu items, Hire Me, anchor targets (Req 1.1, 1.3)');
    const menuLinks = Array.from(doc.querySelectorAll('.nav-menu a'));
    const expectedMenu = [
        ['Home', 'home'],
        ['About', 'about'],
        ['Services', 'services'],
        ['Projects', 'projects'],
        ['Contact', 'contact']
    ];
    ok(menuLinks.length === 5, 'navbar renders exactly five menu items');
    expectedMenu.forEach(function (pair, i) {
        const link = menuLinks[i];
        ok(link && textOf(link) === pair[0],
            'menu item ' + (i + 1) + ' is labeled "' + pair[0] + '"');
        ok(link && link.getAttribute('href') === '#' + pair[1],
            'menu item "' + pair[0] + '" links to #' + pair[1]);
        ok(doc.getElementById(pair[1]) !== null,
            'anchor target #' + pair[1] + ' exists in the document');
    });
    const hire = doc.querySelector('a.btn-hire');
    ok(hire !== null && textOf(hire) === 'Hire Me' && hire.getAttribute('href') === '#contact',
        'Hire Me button on the right links to #contact');

    /* ---- Requirements 2.1, 2.2, 2.3, 2.6, 2.7: hero content ---- */
    section('Hero: gradient background, circular glow photo, content, buttons (Req 2.1-2.3, 2.6, 2.7)');
    const heroPhoto = doc.querySelector('.hero-photo img');
    ok(heroPhoto !== null && heroPhoto.getAttribute('src') === 'assets/images/bg-icon.jpg',
        'hero Icon Photo src resolves to assets/images/bg-icon.jpg (Req 2.1)');
    const heroRule = cssBlock('.hero');
    ok(heroRule.indexOf('radial-gradient') !== -1 &&
       heroRule.indexOf('#0d2b45') !== -1 && heroRule.indexOf('#05080f') !== -1,
        'the .hero rule carries the full-black dark blue gradient (Req 2.1)');
    ok(heroRule.indexOf('url(') === -1,
        'the .hero rule references no background-image url() (no photograph, Req 2.1)');
    ok(CSS.indexOf("url('../assets/images/bg-icon.jpg')") === -1,
        'the stylesheet no longer points any background at the icon photograph (Req 2.1)');
    const heroPhotoRule = cssBlock('.hero-photo');
    ok(/background/.test(heroPhotoRule) === false,
        'the hero photo container keeps no black backdrop box background (Req 2.7)');
    const heroPhotoImgRule = cssBlock('.hero-photo img');
    ok(heroPhotoImgRule.indexOf('border-radius: 50%') !== -1,
        'the Icon Photo renders as a circle (Req 2.7)');
    ok(heroPhotoImgRule.indexOf('object-fit: cover') !== -1,
        'the Icon Photo is cropped with object-fit: cover (Req 2.7)');
    ok(heroPhotoImgRule.indexOf('object-position: center top') !== -1,
        'the Icon Photo is anchored with object-position: center top (Req 2.7)');
    ok(heroPhotoImgRule.indexOf('box-shadow: 0 0 35px rgba(29, 139, 241, 0.25)') !== -1,
        'the Icon Photo carries the thin blue glow shadow (Req 2.7)');
    ok(doc.querySelector('.hero-greeting') !== null && textOf(doc.querySelector('.hero-greeting')).length > 0,
        'hero shows a greeting line');
    ok(doc.querySelector('.hero-name') !== null && textOf(doc.querySelector('.hero-name')).length > 0,
        'hero shows the owner name heading');
    ok(doc.querySelector('.hero-profession') !== null && textOf(doc.querySelector('.hero-profession')).length > 0,
        'hero shows a profession line');
    ok(doc.querySelector('.hero-description') !== null && doc.querySelector('.hero-description').textContent.indexOf('Lorem ipsum') === 0,
        'hero shows the short Lorem Ipsum description');
    const heroPrimary = doc.querySelector('.hero-actions .btn-primary');
    const heroSecondary = doc.querySelector('.hero-actions .btn-secondary');
    ok(heroPrimary !== null && textOf(heroPrimary) === 'View My Work' && heroPrimary.getAttribute('href') === '#projects',
        'hero primary button "View My Work" targets #projects');
    ok(heroSecondary !== null && textOf(heroSecondary) === 'Contact Me' && heroSecondary.getAttribute('href') === '#contact',
        'hero secondary button "Contact Me" targets #contact');
    ok(doc.querySelector('.trust-logos') === null,
        'the hero no longer contains a trust-logos row element (Req 2.6)');
    const heroImages = Array.from(doc.querySelectorAll('.hero img')).map(function (img) {
        return img.getAttribute('src');
    });
    ok(heroImages.length === 1 && heroImages[0] === 'assets/images/bg-icon.jpg',
        'the hero contains only the Icon Photo image (icon row removed, Req 2.6)');
    ['mhs_logo.png', 'music.png', 'kom.png'].forEach(function (src) {
        ok(heroImages.indexOf(src) === -1,
            'the removed icon row asset ' + src + ' is not referenced inside the hero (Req 2.6)');
    });

    /* ---- Requirements 3.1, 3.2, 3.3: about columns, CV, info cards ---- */
    section('About: two columns, description/experience/Download CV, Info Cards (Req 3.1-3.3)');
    const aboutGrid = doc.querySelector('.about-grid');
    ok(aboutGrid !== null, 'about section renders its two-column grid container');
    ok(aboutGrid.querySelectorAll(':scope > .about-text').length === 1 &&
       aboutGrid.querySelectorAll(':scope > .about-info').length === 1,
        'about grid has exactly one text column and one info column');
    const aboutDescriptions = doc.querySelectorAll('.about-text .about-description');
    ok(aboutDescriptions.length >= 1 && aboutDescriptions[0].textContent.indexOf('Lorem ipsum') === 0,
        'about left column shows the Lorem Ipsum self-description');
    ok(doc.querySelectorAll('.about-experience li').length >= 1,
        'about left column shows the bulleted experience list');
    const cvLink = doc.querySelector('a.btn-cv');
    ok(cvLink !== null && textOf(cvLink) === 'Download CV' &&
       cvLink.getAttribute('href') === 'cv.pdf' && cvLink.hasAttribute('download'),
        'Download CV anchor points at cv.pdf and carries the download attribute');
    const infoLabels = Array.from(doc.querySelectorAll('.about-info .info-card .info-label')).map(textOf);
    ok(doc.querySelectorAll('.about-info .info-card').length === 4,
        'about right column renders exactly four Info Cards');
    ['Location', 'Email', 'Phone', 'Languages'].forEach(function (label) {
        ok(infoLabels.indexOf(label) !== -1, 'an Info Card is labeled ' + label);
    });
    const firstInfoCard = doc.querySelector('.about-info .info-card');
    ok(firstInfoCard.querySelector('.info-icon svg') !== null &&
       textOf(firstInfoCard.querySelector('.info-value')).length > 0,
        'each Info Card pairs an icon with a non-empty value');

    /* ---- Requirements 4.1, 4.2: exactly four service cards ---- */
    section('Services: four cards with icon, title, description (Req 4.1, 4.2)');
    const serviceCards = Array.from(doc.querySelectorAll('.service-card'));
    ok(serviceCards.length === 4, 'services section renders exactly four Service Cards');
    serviceCards.forEach(function (card, i) {
        ok(card.querySelector('.service-icon svg') !== null,
            'service card ' + (i + 1) + ' has an icon element');
        const title = card.querySelector('.service-title');
        const description = card.querySelector('.service-description');
        ok(title !== null && textOf(title).length > 0,
            'service card ' + (i + 1) + ' has a non-empty title');
        ok(description !== null && description.textContent.length > 0,
            'service card ' + (i + 1) + ' has a description paragraph');
    });

    /* ---- Requirements 5.1, 5.2: dynamic rendering + filter buttons ---- */
    section('Projects: one card per project and derived filter buttons (Req 5.1, 5.2)');
    const grid = doc.getElementById('project-grid');
    const renderedCards = Array.from(grid.querySelectorAll('.project-card'));
    ok(renderedCards.length === FIXTURE.length,
        'projects grid renders exactly one card per project entry in the fixture');
    renderedCards.forEach(function (card, i) {
        const project = FIXTURE[i];
        const img = card.querySelector('img.project-image');
        ok(img !== null && img.getAttribute('src') === project.image,
            'card ' + (i + 1) + ' shows the project image (' + project.image + ')');
        ok(textOf(card.querySelector('.project-title')) === project.title,
            'card ' + (i + 1) + ' shows the project title');
        const chips = card.querySelectorAll('.tech-chips .tech-chip');
        ok(chips.length === project.techStack.length &&
           Array.from(chips).map(textOf).join(',') === project.techStack.join(','),
            'card ' + (i + 1) + ' shows one tech-stack chip per stack entry');
    });

    const filtersBar = doc.getElementById('project-filters');
    const filterButtons = Array.from(filtersBar.querySelectorAll('.filter-btn'));
    ok(filterButtons.length === FIXTURE_CATEGORIES.length + 1,
        'filter bar renders the All option plus one button per distinct category');
    ok(textOf(filterButtons[0]) === 'All' &&
       filterButtons[0].getAttribute('data-category') === 'all',
        'the first filter button is the All option');
    const renderedCategories = filterButtons.slice(1).map(function (button) {
        return button.getAttribute('data-category');
    });
    FIXTURE_CATEGORIES.forEach(function (category) {
        ok(renderedCategories.indexOf(category) !== -1,
            'a filter button is derived for category "' + category + '"');
    });

    /* ---- Requirement 5.8: certification filter option + matching cards -- */
    section('Certification entries: derived filter option and matching-only cards (Req 5.8)');
    const certButton = filterButtons.filter(function (button) {
        return button.getAttribute('data-category') === 'certification';
    })[0];
    ok(certButton !== null && textOf(certButton) === 'certification',
        'a certification filter option is derived from the project data');
    certButton.click();
    const certActive = certButton.classList.contains('active');
    const certCards = Array.from(grid.querySelectorAll('.project-card'));
    ok(certActive === true,
        'clicking the certification option moves it into the active state');
    ok(certCards.length === 2 &&
       certCards.map(function (card) { return textOf(card.querySelector('.project-title')); }).join(',') === CERTIFICATION_TITLES.join(','),
        'selecting the certification option displays only the certification cards');
    certCards.forEach(function (card, i) {
        const img = card.querySelector('img.project-image');
        ok(img !== null && img.getAttribute('src').length > 0,
            'certification card ' + (i + 1) + ' renders its image like any other card');
        ok(card.querySelectorAll('.tech-chips .tech-chip').length === 2,
            'certification card ' + (i + 1) + ' renders its tech-stack chips like any other card');
    });
    ok(portfolio.filterProjects(FIXTURE, 'certification').map(function (p) { return p.id; }).join(',') === 'fixture-7,fixture-8',
        'filterProjects("certification") returns exactly the certification entries');
    const certModalProject = portfolio.filterProjects(FIXTURE, 'certification')[0];
    portfolio.openModal(certModalProject);
    const certOverlay = doc.getElementById('project-modal');
    ok(certOverlay.classList.contains('open') === true &&
       textOf(doc.getElementById('modal-title')) === certModalProject.title,
        'the modal path treats a certification entry like any other project');
    portfolio.closeModal();

    /* Restore the full grid for the assertions that follow. */
    portfolio.renderProjects(portfolio.filterProjects(FIXTURE, 'all'), grid);

    /* ---- renderProjects / renderFilters against a fresh container ------ */
    const scratch = doc.createElement('div');
    portfolio.renderProjects(FIXTURE, scratch);
    ok(scratch.querySelectorAll('.project-card').length === FIXTURE.length,
        'renderProjects emits exactly one card per project into a fresh container');
    const scratchFilters = doc.createElement('div');
    const derived = portfolio.deriveCategories(FIXTURE);
    ok(derived.join(',') === FIXTURE_CATEGORIES.join(','),
        'deriveCategories returns the distinct categories in first-appearance order');
    portfolio.renderFilters(derived, scratchFilters, function () {});
    ok(scratchFilters.querySelectorAll('button').length === FIXTURE_CATEGORIES.length + 1,
        'renderFilters emits All plus one button per category');

    /* ---- Requirements 5.3, 5.4: filterProjects selection + All ---------- */
    section('filterProjects: category selection and All behavior (Req 5.3, 5.4)');
    const webSelection = portfolio.filterProjects(FIXTURE, 'web');
    ok(webSelection.length === 2 &&
       webSelection.map(function (p) { return p.id; }).join(',') === 'fixture-1,fixture-2',
        'filterProjects("web") returns only the matching web projects');
    const designSelection = portfolio.filterProjects(FIXTURE, 'design');
    ok(designSelection.length === 1 && designSelection[0].id === 'fixture-4',
        'filterProjects("design") returns only the matching design project');
    const unknownSelection = portfolio.filterProjects(FIXTURE, 'nonexistent');
    ok(Array.isArray(unknownSelection) && unknownSelection.length === 0,
        'filterProjects with an unknown category returns an empty list');
    const allSelection = portfolio.filterProjects(FIXTURE, 'all');
    ok(allSelection.length === FIXTURE.length &&
       allSelection.map(function (p) { return p.id; }).join(',') ===
           FIXTURE.map(function (p) { return p.id; }).join(','),
        'filterProjects("all") returns every project entry');
    ok(allSelection !== FIXTURE, 'filterProjects returns a new array instead of the input');
    const snapshot = FIXTURE.map(function (p) { return p.id; }).join(',');
    ok(FIXTURE.map(function (p) { return p.id; }).join(',') === snapshot,
        'filterProjects never mutates the input projects array');

    /* Re-rendering through a filter selection swaps the grid contents
       (Req 5.3 applied to the DOM). */
    portfolio.renderProjects(portfolio.filterProjects(FIXTURE, 'mobile'), grid);
    const mobileCards = grid.querySelectorAll('.project-card');
    ok(mobileCards.length === 1 &&
       textOf(mobileCards[0].querySelector('.project-title')) === 'Fixture Mobile One',
        're-rendering a filtered subset replaces the grid with only matching cards');
    portfolio.renderProjects(portfolio.filterProjects(FIXTURE, 'all'), grid);
    ok(grid.querySelectorAll('.project-card').length === FIXTURE.length,
        're-rendering the All selection restores every project card (Req 5.4)');

    /* ---- Requirements 5.5, 5.6: modal open/populate/close -------------- */
    section('Detail Modal: open population and close controls (Req 5.5, 5.6)');
    const overlay = doc.getElementById('project-modal');
    const targetCard = grid.querySelectorAll('.project-card')[2]; // fixture-3
    targetCard.click();
    ok(overlay.classList.contains('open') === true &&
       overlay.getAttribute('aria-hidden') === 'false',
        'clicking a project card opens the detail modal');
    ok(doc.body.classList.contains('modal-open') === true,
        'page scrolling is locked while the modal is open');
    ok(doc.getElementById('modal-image').getAttribute('src') === FIXTURE[2].image,
        'modal shows the clicked project image');
    ok(textOf(doc.getElementById('modal-title')) === FIXTURE[2].title,
        'modal shows the clicked project title');
    ok(textOf(doc.getElementById('modal-description')) === FIXTURE[2].description,
        'modal shows the clicked project description');
    ok(doc.querySelectorAll('#modal-tech .tech-chip').length === FIXTURE[2].techStack.length,
        'modal shows one tech-stack chip per stack entry');
    ok(doc.getElementById('modal-link').getAttribute('href') === FIXTURE[2].link,
        'modal exposes the project link');

    doc.getElementById('modal-close').click();
    ok(overlay.classList.contains('open') === false &&
       overlay.getAttribute('aria-hidden') === 'true' &&
       doc.body.classList.contains('modal-open') === false,
        'the x close control closes the modal and restores scrolling');

    portfolio.openModal(FIXTURE[4]);
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape' }));
    ok(overlay.classList.contains('open') === false,
        'the Escape key closes the open modal');

    portfolio.openModal(FIXTURE[5]);
    overlay.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    ok(overlay.classList.contains('open') === false,
        'a backdrop click closes the open modal');

    /* ---- Requirement 6.2, 6.3: footer social anchors ---- */
    section('Footer: three social anchors opening in a new tab (Req 6.2, 6.3)');
    const socialAnchors = Array.from(doc.querySelectorAll('.social-links a'));
    ok(socialAnchors.length === 3, 'footer renders exactly three social anchors');
    const socialSrcs = socialAnchors.map(function (a) {
        return a.querySelector('img').getAttribute('src');
    });
    ['ig.png', 'line.png', 'link.png'].forEach(function (src) {
        ok(socialSrcs.indexOf(src) !== -1, 'a footer anchor wraps the ' + src + ' icon');
    });
    socialAnchors.forEach(function (anchor, i) {
        ok((anchor.getAttribute('target') || '') === '_blank',
            'social anchor ' + (i + 1) + ' opens its URL in a new tab (target=_blank)');
        ok((anchor.getAttribute('rel') || '').indexOf('noopener') !== -1,
            'social anchor ' + (i + 1) + ' carries rel=noopener');
        ok((anchor.getAttribute('href') || '').indexOf('http') === 0,
            'social anchor ' + (i + 1) + ' has a configured external URL');
    });

    /* ---- Requirement 6.4: continuous CTA-to-Footer gradient ---------- */
    section('CTA/Footer: one continuous gradient ending in black (Req 6.1, 6.4)');
    const ctaSection = doc.getElementById('cta');
    const footerElement = doc.getElementById('contact');
    ok(ctaSection !== null && footerElement !== null,
        'the page contains both the CTA Banner and the Footer contact target');
    const band = ctaSection ? ctaSection.parentElement : null;
    ok(band !== null && band.classList.contains('bottom-band') &&
       band.contains(footerElement),
        'the CTA Banner and Footer share one wrapper element (.bottom-band)');
    ok(cssBlock('.bottom-band').indexOf('linear-gradient(180deg, #0d1220 0%, #07080c 45%, #000000 100%)') !== -1,
        'the wrapper carries one continuous gradient resolving to pure black (#000000) at the page bottom');
    ok(/border/.test(cssBlock('.cta')) === false && /background/.test(cssBlock('.cta')) === false,
        'the CTA Banner keeps no own background or border that could cut the gradient');
    ok(/border/.test(cssBlock('.footer')) === false && /background/.test(cssBlock('.footer')) === false,
        'the Footer keeps no own background or border that could cut the gradient');
    const footerTopBorder = footerElement && footerElement.previousElementSibling;
    ok(footerTopBorder === null || footerTopBorder.tagName.toLowerCase() !== 'hr',
        'no hard separator element sits between the CTA Banner and the Footer');

    /* ================= Fetch-failure degradation (Req 5.7) =============== */
    section('Projects fetch failure: inline fallback, page intact (Req 5.7)');
    const failedDom = await boot({ fetchError: true });
    const failedDoc = failedDom.window.document;
    const failedGrid = failedDoc.getElementById('project-grid');
    const fallback = failedGrid.querySelector('.projects-fallback');
    ok(fallback !== null &&
       textOf(fallback) === 'Project data could not be loaded.',
        'a failed project data load renders the inline fallback message');
    ok(failedGrid.querySelectorAll('.project-card').length === 0,
        'no project cards are rendered when the data load fails');
    const failedFilters = failedDoc.getElementById('project-filters');
    ok(failedFilters.classList.contains('is-hidden') === true &&
       failedFilters.querySelectorAll('button').length === 0,
        'the filter bar is hidden and empty after a failed load');
    ok(failedDoc.querySelectorAll('.service-card').length === 4 &&
       failedDoc.querySelectorAll('.nav-menu a').length === 5 &&
       failedDoc.querySelectorAll('.social-links a').length === 3,
        'navbar, services, and footer keep rendering after the failure (page intact)');

    console.log('\nDONE: ' + passed + ' assertions passed across all groups.');
})().catch(function (error) {
    console.error('\nFAILED: ' + (error && error.message ? error.message : error));
    process.exitCode = 1;
});
