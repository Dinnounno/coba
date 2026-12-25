# Requirements Document

## Introduction

This document specifies a single-page personal portfolio website built as static HTML, CSS, and vanilla JavaScript. The site presents a fixed navigation bar, a hero section with a full-black dark blue gradient background and a circular blended profile/icon photo, an About Me section with an information card column, a four-card services grid, a Featured Projects section whose cards are rendered dynamically from `data/portfolio.json` with category filtering (including a `certification` category) and a detail modal, and a closing call-to-action banner plus footer with social media icons. Placeholder ("Lorem Ipsum") copy and dummy imagery are acceptable for all content areas.

## Glossary

- **Portfolio Website**: The static single-page site specified by this document (HTML + CSS + vanilla JavaScript).
- **Navbar**: The fixed top navigation bar containing the logo/name, the menu items Home, About, Services, Projects, Contact, and the Hire Me button.
- **Hero Section**: The topmost page section showing the profile photo, greeting, name, profession, short description, and action buttons.
- **Hero Gradient**: The Hero Section's full-black background carrying a smooth dark blue CSS gradient, with no photograph used as the Hero background.
- **Icon Photo**: The hero profile/icon image sourced from `assets/images/bg-icon.jpg`, presented as a circle or soft-rounded element harmonized with the cyan accent, cropped with `object-fit: cover`, and carrying a thin blue glow; optionally blended into the Hero gradient via blend mode and a bottom mask-image fade-out.
- **About Section**: The two-column section containing the self-description, experience points, Download CV button, and Info Cards.
- **Info Cards**: The right-hand column cards in the About Section labeled Location, Email, Phone, and Languages.
- **Services Section**: The section rendering the Service Cards grid.
- **Service Cards**: Exactly four aligned grid cards, each with a blue icon, a title, and a Lorem Ipsum description.
- **Projects Section**: The Featured Projects section rendering Project Cards from Project Data.
- **Project Data**: The JSON file located at `data/portfolio.json` describing the portfolio projects (image, title, tech stack, category, detail fields).
- **Project Cards**: Cards rendered dynamically from Project Data, each showing a dummy image, a title, and a tech stack.
- **Project Filter**: The set of category buttons in the Projects Section used to narrow the visible Project Cards, including an All option.
- **Certification Entries**: Project Data entries whose `category` is `certification`, rendered like other Project Cards and offered as a `certification` filter option.
- **Detail Modal**: The overlay dialog opened by clicking a Project Card, showing the project's large image, title, description, tech stack, and link, with a close control.
- **CTA Banner**: The bottom "Let's Work Together" collaboration invitation banner.
- **Footer**: The bottommost site element containing the social icons `ig.png`, `line.png`, and `link.png`.
- **Lorem Ipsum**: Standard placeholder text used for descriptive copy.

## Requirements

### Requirement 1: Fixed Navbar

**User Story:** As a visitor, I want a fixed navigation bar with the site identity and menu, so that I can navigate to any section from anywhere on the page.

#### Acceptance Criteria

1.1 WHEN the page loads, THE Portfolio Website SHALL display a fixed Navbar with the logo/name on the left and the menu items Home, About, Services, Projects, Contact, and a Hire Me button on the right.

1.2 WHILE the visitor scrolls through any section, THE Portfolio Website SHALL keep the Navbar visible at the top of the viewport.

1.3 WHEN the visitor clicks a Navbar menu item, THE Portfolio Website SHALL scroll the page to the corresponding section.

### Requirement 2: Hero Section

**User Story:** As a visitor, I want an introductory hero section with a profile photo and quick actions, so that I immediately understand who the portfolio belongs to and can reach the main content.

#### Acceptance Criteria

2.1 WHEN the Hero Section renders, THE Portfolio Website SHALL display it over a full-black background with a smooth dark blue gradient running from top toward the bottom/middle (for example `radial-gradient(circle at 75% 40%, #0d2b45 0%, #08121f 45%, #05080f 100%)`), without using any photograph as the Hero background.

2.2 WHEN the visitor opens the page, THE Portfolio Website SHALL display in the Hero Section a greeting, the owner's name, profession, and a short Lorem Ipsum description.

2.3 WHEN the visitor opens the page, THE Portfolio Website SHALL display in the Hero Section a View My Work button and a Contact Me button.

2.4 WHEN the visitor clicks the View My Work button, THE Portfolio Website SHALL scroll the page to the Projects Section.

2.5 WHEN the visitor clicks the Contact Me button, THE Portfolio Website SHALL scroll the page to the Contact target in the Footer area.

2.6 WHEN the Hero Section renders, THE Portfolio Website SHALL NOT display the small icon row beneath the hero content, and the hero content SHALL remain centered with balanced padding/margin against the bottom of the Hero Gradient.

2.7 WHEN the visitor opens the page, THE Portfolio Website SHALL display the Icon Photo on the right side as a circle or soft-rounded element harmonized with the cyan accent, cropped with `object-fit: cover` and `object-position: center top`, carrying a thin blue glow (for example `box-shadow: 0 0 35px rgba(29, 139, 241, 0.25)`), without a rigid black backdrop box around the photo.

### Requirement 3: About Me Section

**User Story:** As a visitor, I want a two-column About section, so that I can read the owner's background and find key personal information at a glance.

#### Acceptance Criteria

3.1 WHEN the visitor scrolls to the About Section, THE Portfolio Website SHALL display a two-column layout.

3.2 WHEN the visitor scrolls to the About Section, THE Portfolio Website SHALL display in the left column a Lorem Ipsum self-description, a list of experience points, and a Download CV button.

3.3 WHEN the visitor scrolls to the About Section, THE Portfolio Website SHALL display in the right column the Info Cards labeled Location, Email, Phone, and Languages.

3.4 WHEN the visitor clicks the Download CV button, THE Portfolio Website SHALL start a file download of the CV document.

### Requirement 4: Services Section

**User Story:** As a visitor, I want a services grid, so that I can see at a glance what the owner offers.

#### Acceptance Criteria

4.1 WHEN the visitor views the Services Section, THE Portfolio Website SHALL display exactly four Service Cards in an aligned grid.

4.2 WHEN the visitor views the Services Section, THE Portfolio Website SHALL display in each Service Card a blue icon, a title, and a Lorem Ipsum description.

### Requirement 5: Featured Projects Section

**User Story:** As a visitor, I want project cards loaded from a JSON data file with category filtering and a detail modal, so that I can browse and inspect the owner's work.

#### Acceptance Criteria

5.1 WHEN Project Data has loaded from `data/portfolio.json`, THE Portfolio Website SHALL render one Project Card per project, each showing a dummy image, a title, and a tech stack.

5.2 WHEN the visitor views the Projects Section, THE Portfolio Website SHALL display the Project Filter including an All option and one option per category present in Project Data, including `certification`.

5.3 WHEN the visitor clicks a Project Filter option, THE Portfolio Website SHALL display only the Project Cards whose category matches the selected option.

5.4 WHEN the visitor clicks the All Project Filter option, THE Portfolio Website SHALL display every Project Card.

5.5 WHEN the visitor clicks a Project Card, THE Portfolio Website SHALL open the Detail Modal showing that project's large image, title, description, tech stack, and link.

5.6 WHEN the visitor activates the Detail Modal's close control, THE Portfolio Website SHALL close the Detail Modal.

5.7 IF Project Data fails to load, THEN THE Portfolio Website SHALL display an inline fallback message in the Projects Section without breaking the rest of the page.

5.8 WHEN Project Data contains Certification Entries, THEN THE Portfolio Website SHALL render them as Project Cards and offer a `certification` Project Filter option that displays exactly those entries.

### Requirement 6: CTA Banner and Footer

**User Story:** As a visitor, I want a closing collaboration invitation and a footer with social links, so that I can contact the owner through my preferred channel.

#### Acceptance Criteria

6.1 WHEN the visitor reaches the bottom of the page, THE Portfolio Website SHALL display the CTA Banner containing the "Let's Work Together" invitation.

6.2 WHEN the visitor reaches the bottom of the page, THE Portfolio Website SHALL display the Footer with the social icons `ig.png`, `line.png`, and `link.png`.

6.3 WHEN the visitor clicks a Footer social icon, THE Portfolio Website SHALL open that icon's configured social URL in a new browser tab.

6.4 WHEN the visitor views the region spanning the CTA Banner and the Footer, THE Portfolio Website SHALL present one continuous smooth color transition ending in black, with no hard cut line between the CTA Banner and the Footer.
