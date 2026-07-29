
'use strict';

// ====== IMAGE DATASET ======
// Using Picsum.photos IDs for reliable, deterministic images
// Each category has 4+ images for a good filter experience
const images = [
    // 🌿 NATURE (5 images)
    { id: 1,  title: 'Misty Mountain Dawn',     category: 'nature',   pid: 10 },
    { id: 2,  title: 'Forest Canopy Light',     category: 'nature',   pid: 11 },
    { id: 3,  title: 'Coastal Serenity',        category: 'nature',   pid: 15 },
    { id: 4,  title: 'Autumn Path Walk',        category: 'nature',   pid: 16 },
    { id: 5,  title: 'Golden Meadow Sunset',    category: 'nature',   pid: 29 },

    // 🌆 CITY (4 images)
    { id: 6,  title: 'Urban Skyline Glow',      category: 'city',     pid: 20 },
    { id: 7,  title: 'Midnight Bridgescape',    category: 'city',     pid: 21 },
    { id: 8,  title: 'Glass & Steel Reflections', category: 'city',   pid: 22 },
    { id: 9,  title: 'Neon District Nights',    category: 'city',     pid: 27 },

    // 🌀 ABSTRACT (4 images)
    { id: 10, title: 'Neon Prism',              category: 'abstract', pid: 24 },
    { id: 11, title: 'Fluid Geometry',          category: 'abstract', pid: 25 },
    { id: 12, title: 'Chromatic Waves',         category: 'abstract', pid: 26 },
    { id: 13, title: 'Digital Dreamscape',      category: 'abstract', pid: 40 },

    // 👥 PEOPLE (4 images)
    { id: 14, title: 'Wanderer at Dusk',        category: 'people',   pid: 30 },
    { id: 15, title: 'Portrait in Gold Light',  category: 'people',   pid: 31 },
    { id: 16, title: 'Street Musician',         category: 'people',   pid: 32 },
    { id: 17, title: 'Silent Contemplation',    category: 'people',   pid: 33 },

    // 🐾 ANIMALS (4 images)
    { id: 18, title: 'Soaring Eagle',           category: 'animals',  pid: 120 },
    { id: 19, title: 'Wild Fox Gaze',           category: 'animals',  pid: 121 },
    { id: 20, title: 'Snow Leopard Resting',    category: 'animals',  pid: 122 },
    { id: 21, title: 'Majestic Wolf',           category: 'animals',  pid: 200 },
];

// ====== STATE ======
let currentIndex = 0;
let activeFilter = 'all';
let filteredImages = [...images];
let isTransitioning = false;

// ====== DOM REFS ======
const mainImage = document.getElementById('mainImage');
const imageTitle = document.getElementById('imageTitle');
const imageCategory = document.getElementById('imageCategory');
const counter = document.getElementById('counter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const thumbnailsStrip = document.getElementById('thumbnailsStrip');
const filterBtns = document.querySelectorAll('.filter-btn');
const mainImageInner = document.querySelector('.main-image-inner');

// ====== HELPERS ======

/** Get image URL from picsum.photos ID */
function getImageUrl(pid, width = 800, height = 500) {
    return `https://picsum.photos/id/${pid}/${width}/${height}`;
}

/** Get a smaller thumbnail URL */
function getThumbUrl(pid) {
    return getImageUrl(pid, 200, 140);
}

// ====== RENDER FUNCTIONS ======

/**
 * Render thumbnails based on the currently filtered images.
 */
function renderThumbnails() {
    thumbnailsStrip.innerHTML = '';

    filteredImages.forEach((img, idx) => {
        const thumb = document.createElement('div');
        thumb.className = `thumbnail-item${idx === currentIndex ? ' active' : ''}`;
        thumb.dataset.index = idx;
        thumb.setAttribute('role', 'button');
        thumb.setAttribute('tabindex', '0');
        thumb.setAttribute('aria-label', `View ${img.title}`);

        const imgEl = document.createElement('img');
        imgEl.src = getThumbUrl(img.pid);
        imgEl.alt = img.title;
        imgEl.loading = 'lazy';

        thumb.appendChild(imgEl);

        thumb.addEventListener('click', () => {
            if (isTransitioning) return;
            navigateTo(idx);
        });

        // Keyboard enter/space on thumbnail
        thumb.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (isTransitioning) return;
                navigateTo(idx);
            }
        });

        thumbnailsStrip.appendChild(thumb);
    });

    // Keep the active thumbnail visible in the scroll container
    const activeThumb = thumbnailsStrip.querySelector('.thumbnail-item.active');
    if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
}

/**
 * Load and display the main image at the given filtered index.
 */
function navigateTo(index) {
    if (isTransitioning) return;
    if (index < 0 || index >= filteredImages.length) return;

    isTransitioning = true;
    currentIndex = index;

    const img = filteredImages[index];

    // Update counter
    counter.textContent = `${index + 1} / ${filteredImages.length}`;

    // Update title & category
    imageTitle.textContent = img.title;
    imageCategory.textContent = img.category.charAt(0).toUpperCase() + img.category.slice(1);

    // Update active thumbnail
    const allThumbs = thumbnailsStrip.querySelectorAll('.thumbnail-item');
    allThumbs.forEach((t, i) => t.classList.toggle('active', i === index));

    // Scroll active thumb into view
    const activeThumb = allThumbs[index];
    if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    // Animate image transition
    mainImage.classList.remove('loaded', 'slide-in');
    mainImage.classList.add('slide-out');

    // Small delay to show the fade-out, then swap src
    setTimeout(() => {
        const newSrc = getImageUrl(img.pid);
        mainImage.src = newSrc;
        mainImage.alt = img.title;

        // Once loaded, animate in
        mainImage.onload = () => {
            mainImage.classList.remove('slide-out');
            mainImage.classList.add('loaded', 'slide-in');
            isTransitioning = false;
        };

        // Fallback if image already cached and onload doesn't fire reliably
        if (mainImage.complete && mainImage.naturalWidth > 0) {
            mainImage.onload = null;
            mainImage.classList.remove('slide-out');
            mainImage.classList.add('loaded', 'slide-in');
            isTransitioning = false;
        }

        // Error fallback
        mainImage.onerror = () => {
            mainImage.src = 'https://via.placeholder.com/800x500/1a1a2e/c9a84c?text=Image+Unavailable';
            mainImage.classList.remove('slide-out');
            mainImage.classList.add('loaded', 'slide-in');
            isTransitioning = false;
        };
    }, 250);

    // Update prev/next disabled states
    updateNavButtons();
}

function navigatePrev() {
    if (isTransitioning) return;
    const newIndex = currentIndex - 1;
    if (newIndex >= 0) {
        navigateTo(newIndex);
    }
}

function navigateNext() {
    if (isTransitioning) return;
    const newIndex = currentIndex + 1;
    if (newIndex < filteredImages.length) {
        navigateTo(newIndex);
    }
}

function updateNavButtons() {
    // We don't actually disable buttons visually for smooth UX,
    // but we prevent out-of-bounds navigation in navigatePrev/navigateNext
}

// ====== FILTER FUNCTIONS ======

function applyFilter(filter) {
    if (isTransitioning) return;
    activeFilter = filter;

    // Update active button styles
    filterBtns.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    // Filter the images
    if (filter === 'all') {
        filteredImages = [...images];
    } else {
        filteredImages = images.filter((img) => img.category === filter);
    }

    // Reset current index
    currentIndex = 0;

    // Re-render thumbnails
    renderThumbnails();

    // Load first image from filtered set
    if (filteredImages.length > 0) {
        navigateTo(0);
    } else {
        // No images in this category — show placeholder
        mainImage.src = 'https://via.placeholder.com/800x500/1a1a2e/c9a84c?text=No+Images+In+This+Category';
        mainImage.alt = 'No images available';
        imageTitle.textContent = 'No images found';
        imageCategory.textContent = '—';
        counter.textContent = '0 / 0';
        isTransitioning = false;
    }
}

// ====== EVENT LISTENERS ======

// Prev / Next button clicks
prevBtn.addEventListener('click', navigatePrev);
nextBtn.addEventListener('click', navigateNext);

// Filter button clicks
filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        if (isTransitioning) return;
        applyFilter(btn.dataset.filter);
    });
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    // Don't navigate if user is typing in an input/textarea
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigatePrev();
    } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateNext();
    }
});

// Touch swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;
let isSwiping = false;

const mainWrapper = document.querySelector('.main-image-wrapper');

mainWrapper.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    isSwiping = true;
}, { passive: true });

mainWrapper.addEventListener('touchmove', (e) => {
    if (!isSwiping) return;
    touchEndX = e.changedTouches[0].screenX;
}, { passive: true });

mainWrapper.addEventListener('touchend', () => {
    if (!isSwiping) return;
    isSwiping = false;

    const swipeDistance = touchEndX - touchStartX;

    // Minimum swipe distance: 50px
    if (Math.abs(swipeDistance) > 50) {
        if (swipeDistance > 0) {
            navigatePrev(); // Swipe right → previous
        } else {
            navigateNext(); // Swipe left → next
        }
    }
}, { passive: true });

// ====== INIT ======

function init() {
    // Set default filter as active
    applyFilter('all');
}

// Start
init();

