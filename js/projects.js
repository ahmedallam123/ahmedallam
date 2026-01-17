/* ============================================
   Projects JavaScript - Filtering & Gallery
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    initProjectFilters();
    initLightbox();
});

/* ---------- Project Data (loaded from JSON or inline) ---------- */
let projectsData = [];

// Load projects from JSON
async function loadProjects() {
    try {
        const response = await fetch('data/projects.json');
        projectsData = await response.json();
        renderProjects(projectsData);
    } catch (error) {
        console.log('Loading projects from inline data');
    }
}

/* ---------- Project Filtering ---------- */
function initProjectFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterBtns.length === 0) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            const filter = this.dataset.filter;

            // Filter projects
            projectCards.forEach(card => {
                const category = card.dataset.category;

                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

/* ---------- Lightbox Gallery ---------- */
let currentLightboxIndex = 0;
let lightboxImages = [];

function initLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const lightbox = document.querySelector('.lightbox');

    if (!lightbox || galleryItems.length === 0) return;

    const lightboxImg = lightbox.querySelector('.lightbox-content img');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    // Collect all gallery images
    lightboxImages = Array.from(galleryItems).map(item => item.querySelector('img').src);

    // Open lightbox
    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function () {
            currentLightboxIndex = index;
            lightboxImg.src = lightboxImages[currentLightboxIndex];
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close lightbox
    if (closeBtn) {
        closeBtn.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Navigation
    if (prevBtn) {
        prevBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            navigateLightbox(-1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            navigateLightbox(1);
        });
    }

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    });

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function navigateLightbox(direction) {
        currentLightboxIndex += direction;

        if (currentLightboxIndex < 0) {
            currentLightboxIndex = lightboxImages.length - 1;
        } else if (currentLightboxIndex >= lightboxImages.length) {
            currentLightboxIndex = 0;
        }

        lightboxImg.src = lightboxImages[currentLightboxIndex];
    }
}

/* ---------- Render Projects Dynamically ---------- */
function renderProjects(projects) {
    const grid = document.querySelector('.projects-grid');
    if (!grid) return;

    grid.innerHTML = projects.map(project => `
        <div class="project-card" data-category="${project.category}">
            <div class="project-image">
                <img src="${project.thumbnail}" alt="${project.title}" loading="lazy">
                <div class="project-overlay">
                    <a href="project-detail.html?id=${project.id}" class="btn btn-primary">View Details</a>
                </div>
            </div>
            <div class="project-content">
                <span class="tag tag-category">${project.categoryLabel}</span>
                <h3 class="project-title">${project.title}</h3>
                <p class="project-description">${project.shortDescription}</p>
                <div class="project-tech">
                    ${project.technologies.map(tech => `<span class="tag">${tech}</span>`).join('')}
                </div>
                <a href="project-detail.html?id=${project.id}" class="project-link">
                    Learn More <span>→</span>
                </a>
            </div>
        </div>
    `).join('');

    // Re-initialize filters for dynamically loaded content
    initProjectFilters();
}

/* ---------- Get Project by ID (for detail page) ---------- */
function getProjectById(id) {
    return projectsData.find(p => p.id === id);
}

/* ---------- Load Project Detail ---------- */
async function loadProjectDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('id');

    if (!projectId) return;

    try {
        const response = await fetch('data/projects.json');
        const projects = await response.json();
        const project = projects.find(p => p.id === projectId);

        if (project) {
            renderProjectDetail(project);
        }
    } catch (error) {
        console.error('Error loading project:', error);
    }
}

function renderProjectDetail(project) {
    // Update page elements with project data
    const titleEl = document.querySelector('.project-detail-title');
    const categoryEl = document.querySelector('.project-category-badge');
    const descriptionEl = document.querySelector('.project-description-full');
    const galleryEl = document.querySelector('.project-gallery');
    const techEl = document.querySelector('.project-technologies');
    const roleEl = document.querySelector('.project-role');

    if (titleEl) titleEl.textContent = project.title;
    if (categoryEl) categoryEl.textContent = project.categoryLabel;
    if (descriptionEl) descriptionEl.innerHTML = project.fullDescription;
    if (roleEl) roleEl.textContent = project.role;

    if (galleryEl && project.images) {
        galleryEl.innerHTML = project.images.map(img => `
            <div class="gallery-item">
                <img src="${img}" alt="${project.title}" loading="lazy">
            </div>
        `).join('');

        initLightbox();
    }

    if (techEl && project.technologies) {
        techEl.innerHTML = project.technologies.map(tech =>
            `<span class="tag">${tech}</span>`
        ).join('');
    }
}
