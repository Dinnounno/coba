/* ==========================================================
   Portfolio Website — js/main.js
   Task 3.2: dynamic project rendering from data/portfolio.json.
   Task 3.3: category filter buttons + pure filterProjects().
   Task 4.1: detail modal (openModal/closeModal, × / backdrop /
             Escape close, delegated card activation).
   Task 5.1: graceful degradation when project data fails to load
             (inline fallback message + hidden filter bar).
   ========================================================== */
'use strict';

var PROJECTS_URL = 'data/portfolio.json';

/* Module-level cache of the loaded projects array so later tasks
   (filters, modal lookup by data-index) can reuse it. */
var loadedProjects = [];

/* ----------------------------------------------------------
   loadProjects(): fetch + JSON parse of data/portfolio.json.
   Throws on non-OK responses or invalid JSON so the init path
   can route failures into the fallback handling (task 5.1).
   ---------------------------------------------------------- */
function loadProjects() {
    return fetch(PROJECTS_URL)
        .then(function (response) {
            if (!response.ok) {
                throw new Error('Failed to load project data: HTTP ' + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            if (!Array.isArray(data)) {
                throw new Error('Project data is not a JSON array.');
            }
            return data;
        });
}

/* ----------------------------------------------------------
   createProjectCard(project, index)
   Builds one card: image, title, tech-stack chips, and a
   data-index attribute mapping the card back to its project in
   the loaded array (Requirement 5.1).
   When the rendered list is a filtered subset, the card still
   points at the project's index inside loadedProjects so the
   modal lookup (task 4.1) resolves the same entry.
   ---------------------------------------------------------- */
function createProjectCard(project, index) {
    var originalIndex = loadedProjects.indexOf(project);
    if (originalIndex === -1) {
        originalIndex = index;
    }
    var card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('data-index', String(originalIndex));
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Open project details for ' + project.title);

    // Clicking (or focusing) a card opens the detail modal through the
    // delegated handlers bound to the grid container in initModal()
    // (Requirement 5.5); the data-index above resolves the project entry
    // inside loadedProjects.

    var image = document.createElement('img');
    image.className = 'project-image';
    image.src = project.image;
    image.alt = project.title + ' project preview';
    image.loading = 'lazy';
    card.appendChild(image);

    var body = document.createElement('div');
    body.className = 'project-card-body';

    var title = document.createElement('h3');
    title.className = 'project-title';
    title.textContent = project.title;
    body.appendChild(title);

    var chips = document.createElement('ul');
    chips.className = 'tech-chips';
    (project.techStack || []).forEach(function (tech) {
        var chip = document.createElement('li');
        chip.className = 'tech-chip';
        chip.textContent = tech;
        chips.appendChild(chip);
    });
    body.appendChild(chips);

    card.appendChild(body);
    return card;
}

/* ----------------------------------------------------------
   renderProjects(projects, container)
   Emits exactly one card per project entry into the container
   (Requirement 5.1). Rendering is idempotent: the container is
   cleared before each render so re-renders (filtering in task
   3.3) replace rather than append.
   ---------------------------------------------------------- */
function renderProjects(projects, container) {
    if (!container) {
        return;
    }
    container.innerHTML = '';
    (projects || []).forEach(function (project, index) {
        container.appendChild(createProjectCard(project, index));
    });
}

/* ----------------------------------------------------------
   deriveCategories(projects)
   Returns the distinct category values present in the project
   array, in first-appearance order, skipping entries without a
   usable category string (Requirement 5.2).
   ---------------------------------------------------------- */
function deriveCategories(projects) {
    var seen = {};
    var categories = [];
    (projects || []).forEach(function (project) {
        var category = project && project.category;
        if (typeof category === 'string' && category && !seen[category]) {
            seen[category] = true;
            categories.push(category);
        }
    });
    return categories;
}

/* ----------------------------------------------------------
   renderFilters(categories, container, onSelect)
   Emits an "All" button plus one button per distinct category
   into the container (Requirement 5.2). The first button starts
   in the active state; selecting a button invokes
   onSelect(category) and moves the active state.
   ---------------------------------------------------------- */
function renderFilters(categories, container, onSelect) {
    if (!container) {
        return;
    }
    container.innerHTML = '';

    ['all'].concat(categories || []).forEach(function (category, position) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'filter-btn' + (position === 0 ? ' active' : '');
        button.setAttribute('data-category', category);
        button.setAttribute('aria-pressed', position === 0 ? 'true' : 'false');
        button.textContent = category === 'all' ? 'All' : category;
        button.addEventListener('click', function () {
            var buttons = container.querySelectorAll('.filter-btn');
            Array.prototype.forEach.call(buttons, function (other) {
                other.classList.remove('active');
                other.setAttribute('aria-pressed', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');
            if (typeof onSelect === 'function') {
                onSelect(category);
            }
        });
        container.appendChild(button);
    });
}

/* ----------------------------------------------------------
   filterProjects(projects, category) — pure function.
   Returns every project for the "all" selection, otherwise only
   the entries whose category equals the selection
   (Requirements 5.3, 5.4). Returns a new array; the input is
   never mutated.
   ---------------------------------------------------------- */
function filterProjects(projects, category) {
    var source = projects || [];
    if (category === 'all') {
        return source.slice();
    }
    return source.filter(function (project) {
        return project && project.category === category;
    });
}

/* ----------------------------------------------------------
   Detail Modal (Requirements 5.5, 5.6).
   openModal(project) populates the dialog overlay in index.html
   with the project's large image, title, description, tech-stack
   chips, and external link; closeModal() restores page scrolling
   and focus. Closing is possible via the × control, a backdrop
   click, and the Escape key.
   ---------------------------------------------------------- */
var modalOverlay = null;
var modalCloseBtn = null;
var modalImage = null;
var modalTitle = null;
var modalDescription = null;
var modalTech = null;
var modalLink = null;
var modalReturnFocus = null;

function isModalOpen() {
    return Boolean(modalOverlay) && modalOverlay.classList.contains('open');
}

function populateModal(project) {
    if (!modalImage || !modalTitle || !modalDescription || !modalTech || !modalLink) {
        return;
    }
    modalImage.src = project.image || '';
    modalImage.alt = project.title ? project.title + ' project preview' : 'Project preview';
    modalTitle.textContent = project.title || '';
    modalDescription.textContent = project.description || '';

    modalTech.innerHTML = '';
    (project.techStack || []).forEach(function (tech) {
        var chip = document.createElement('li');
        chip.className = 'tech-chip';
        chip.textContent = tech;
        modalTech.appendChild(chip);
    });

    if (project.link) {
        modalLink.setAttribute('href', project.link);
        modalLink.removeAttribute('aria-hidden');
        modalLink.style.display = '';
    } else {
        modalLink.setAttribute('href', '#');
        modalLink.setAttribute('aria-hidden', 'true');
        modalLink.style.display = 'none';
    }
}

function openModal(project) {
    if (!project || !modalOverlay) {
        return;
    }
    populateModal(project);
    modalReturnFocus = document.activeElement;
    modalOverlay.classList.add('open');
    modalOverlay.setAttribute('aria-hidden', 'false');
    // Lock page scrolling while the dialog is open (Req 5.6).
    document.body.classList.add('modal-open');
    if (modalCloseBtn) {
        modalCloseBtn.focus();
    }
}

function closeModal() {
    if (!modalOverlay) {
        return;
    }
    modalOverlay.classList.remove('open');
    modalOverlay.setAttribute('aria-hidden', 'true');
    // Restore page scrolling (Req 5.6).
    document.body.classList.remove('modal-open');
    if (modalReturnFocus && document.contains(modalReturnFocus)) {
        modalReturnFocus.focus();
    }
    modalReturnFocus = null;
}

/* Resolve the card that triggered an event and return its project
   from loadedProjects via the data-index attribute. */
function projectFromEventTarget(target) {
    var card = target && target.closest ? target.closest('.project-card') : null;
    if (!card) {
        return null;
    }
    var index = parseInt(card.getAttribute('data-index'), 10);
    if (isNaN(index) || index < 0 || index >= loadedProjects.length) {
        return null;
    }
    return loadedProjects[index];
}

/* ----------------------------------------------------------
   initModal(): binds the modal close controls and the delegated
   card open handlers once per page load.
   ---------------------------------------------------------- */
function initModal() {
    modalOverlay = document.getElementById('project-modal');
    modalCloseBtn = document.getElementById('modal-close');
    modalImage = document.getElementById('modal-image');
    modalTitle = document.getElementById('modal-title');
    modalDescription = document.getElementById('modal-description');
    modalTech = document.getElementById('modal-tech');
    modalLink = document.getElementById('modal-link');
    if (!modalOverlay) {
        return;
    }

    // × control closes the dialog (Req 5.6).
    if (modalCloseBtn) {
        modalCloseBtn.addEventListener('click', closeModal);
    }

    // Backdrop click closes the dialog; clicks inside the dialog
    // are ignored (Req 5.6).
    modalOverlay.addEventListener('click', function (event) {
        if (event.target === modalOverlay) {
            closeModal();
        }
    });

    // Escape key closes the dialog (Req 5.6).
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isModalOpen()) {
            closeModal();
        }
    });

    // Delegated card activation: click plus Enter/Space keyboard
    // (Req 5.5). Works across filter re-renders because the grid
    // container itself is never replaced, only its children.
    var grid = document.getElementById('project-grid');
    if (grid) {
        grid.addEventListener('click', function (event) {
            var project = projectFromEventTarget(event.target);
            if (project) {
                openModal(project);
            }
        });
        grid.addEventListener('keydown', function (event) {
            if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') {
                return;
            }
            var project = projectFromEventTarget(event.target);
            if (project) {
                event.preventDefault();
                openModal(project);
            }
        });
    }
}

/* ----------------------------------------------------------
   Fallback for failed project data loads (Requirement 5.7).
   renderProjectsError(grid, filters) renders an inline message
   inside the Projects Section mount and hides the filter bar.
   It never throws and never uses alert(), so the rest of the
   page keeps working when data/portfolio.json cannot be
   fetched, responds non-OK, or contains invalid JSON.
   ---------------------------------------------------------- */
var PROJECTS_ERROR_MESSAGE = 'Project data could not be loaded.';

function renderProjectsError(grid, filters) {
    try {
        // Hide the filter bar: there is nothing to filter without data.
        if (filters) {
            filters.classList.add('is-hidden');
            filters.setAttribute('aria-hidden', 'true');
            filters.innerHTML = '';
        }
        // Replace any previously rendered cards with the inline message.
        if (grid) {
            grid.innerHTML = '';
            var message = document.createElement('p');
            message.className = 'projects-fallback';
            message.setAttribute('role', 'status');
            message.textContent = PROJECTS_ERROR_MESSAGE;
            grid.appendChild(message);
        }
    } catch (error) {
        // Swallow rendering failures so initialization never breaks
        // the rest of the page (Requirement 5.7).
    }
}

/* ----------------------------------------------------------
   DOMContentLoaded initialization: fetch the project data and
   render it into the existing #project-grid mount in index.html.
   ---------------------------------------------------------- */
function initProjects() {
    initModal();

    var grid = document.getElementById('project-grid');
    var filters = document.getElementById('project-filters');
    if (!grid) {
        return;
    }

    loadProjects()
        .then(function (projects) {
            loadedProjects = projects;
            renderProjects(projects, grid);
            renderFilters(deriveCategories(projects), filters, function (category) {
                renderProjects(filterProjects(loadedProjects, category), grid);
            });
            // Card activation is delegated to the grid container inside
            // initModal(), so no per-render wiring is needed here.
        })
        .catch(function () {
            // Requirement 5.7: data load failure (network error, non-OK
            // response, or invalid JSON) degrades to an inline message with
            // the filter bar hidden; nothing here throws or alerts.
            renderProjectsError(grid, filters);
        });
}

document.addEventListener('DOMContentLoaded', initProjects);

/* Expose the module surface for later tasks and the DOM tests in task 5.2. */
window.portfolio = {
    loadProjects: loadProjects,
    renderProjects: renderProjects,
    deriveCategories: deriveCategories,
    renderFilters: renderFilters,
    filterProjects: filterProjects,
    openModal: openModal,
    closeModal: closeModal
};
