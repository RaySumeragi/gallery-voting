// Gallery Voting App
// Konfiguration - Wählen Sie Ihr Backend
const CONFIG = {
    // 'sql' oder 'airtable'
    backend: 'sql',

    // SQL Backend URL
    sqlApiUrl: '/api',

    // Airtable Backend
    airtableApiUrl: '/api/airtable',
};

class GalleryApp {
    constructor() {
        this.images = [];
        this.currentFilter = 'recent';
        this.currentCategory = '';
        this.currentGridSize = 3;
        this.userActions = this.loadUserActions();

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCategories();
        this.loadImages();
        this.checkExternalCategory();
    }

    // Lade Benutzeraktionen aus localStorage (Manipulationsschutz)
    loadUserActions() {
        const stored = localStorage.getItem('gallery_actions');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                return { likes: [], loves: [] };
            }
        }
        return { likes: [], loves: [] };
    }

    // Speichere Benutzeraktionen
    saveUserActions() {
        localStorage.setItem('gallery_actions', JSON.stringify(this.userActions));
    }

    // Prüfe ob Benutzer bereits geliked/geloved hat
    hasUserLiked(imageId) {
        return this.userActions.likes.includes(imageId);
    }

    hasUserLoved(imageId) {
        return this.userActions.loves.includes(imageId);
    }

    // Event Listeners
    setupEventListeners() {
        // Grid Size
        document.getElementById('gridSize').addEventListener('change', (e) => {
            this.currentGridSize = e.target.value;
            this.updateGridSize();
        });

        // Filter
        document.getElementById('filterBy').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.renderGallery();
        });

        // Category Filter
        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
            this.loadImages();
        });

        // Lightbox Close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeLightbox();
        });

        document.getElementById('lightbox').addEventListener('click', (e) => {
            if (e.target.id === 'lightbox') {
                this.closeLightbox();
            }
        });

        // ESC key to close lightbox
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeLightbox();
            }
        });
    }

    // Prüfe externe Kategoriefilterung über data-attribute
    checkExternalCategory() {
        const container = document.getElementById('gallery-container');
        const category = container.getAttribute('data-category');
        if (category) {
            this.currentCategory = category;
            // Verstecke Filter wenn extern eingebunden
            document.querySelector('header').style.display = 'none';
        }
    }

    // Grid Größe aktualisieren
    updateGridSize() {
        const container = document.getElementById('gallery-container');
        container.setAttribute('data-grid', this.currentGridSize);
    }

    // Kategorien laden
    async loadCategories() {
        try {
            const apiUrl = CONFIG.backend === 'sql' ? CONFIG.sqlApiUrl : CONFIG.airtableApiUrl;
            const response = await fetch(`${apiUrl}/categories`);
            const categories = await response.json();

            const select = document.getElementById('categoryFilter');
            categories.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat;
                option.textContent = cat;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    // Bilder laden
    async loadImages() {
        try {
            const container = document.getElementById('gallery-container');
            container.innerHTML = '<div class="loading">Lädt...</div>';

            const apiUrl = CONFIG.backend === 'sql' ? CONFIG.sqlApiUrl : CONFIG.airtableApiUrl;
            let url = `${apiUrl}/images`;

            if (this.currentCategory) {
                url += `?category=${encodeURIComponent(this.currentCategory)}`;
            }

            const response = await fetch(url);
            this.images = await response.json();

            this.renderGallery();
        } catch (error) {
            console.error('Error loading images:', error);
            const container = document.getElementById('gallery-container');
            container.innerHTML = `
                <div class="empty-state">
                    <h2>Fehler beim Laden</h2>
                    <p>Bitte versuchen Sie es später erneut.</p>
                </div>
            `;
        }
    }

    // Galerie rendern
    renderGallery() {
        const container = document.getElementById('gallery-container');

        if (this.images.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h2>Keine Bilder gefunden</h2>
                    <p>Fügen Sie Bilder über das Admin-Panel hinzu.</p>
                </div>
            `;
            return;
        }

        // Sortierung nach Filter
        let sortedImages = [...this.images];
        switch (this.currentFilter) {
            case 'likes':
                sortedImages.sort((a, b) => b.likes - a.likes);
                break;
            case 'loves':
                sortedImages.sort((a, b) => b.loves - a.loves);
                break;
            case 'downloads':
                sortedImages.sort((a, b) => b.downloads - a.downloads);
                break;
            case 'views':
                sortedImages.sort((a, b) => b.views - a.views);
                break;
            default:
                sortedImages.sort((a, b) => b.id - a.id);
        }

        container.innerHTML = sortedImages.map(image => this.createImageCard(image)).join('');

        // Event Listeners für Aktionen
        this.attachImageEvents();
    }

    // Bild-Karte erstellen
    createImageCard(image) {
        const hasLiked = this.hasUserLiked(image.id);
        const hasLoved = this.hasUserLoved(image.id);

        return `
            <div class="gallery-item" data-id="${image.id}">
                ${image.category ? `<div class="category-badge">${image.category}</div>` : ''}
                <img src="${image.url}" alt="Gallery Image" loading="lazy">

                <div class="actions">
                    <button class="action-btn like-btn ${hasLiked ? 'liked' : ''}" data-id="${image.id}">
                        👍
                    </button>
                    <button class="action-btn love-btn ${hasLoved ? 'loved' : ''}" data-id="${image.id}">
                        ❤️
                    </button>
                </div>

                <div class="overlay">
                    <div class="stats">
                        <span class="stat icon-like">
                            👍 ${image.likes || 0}
                        </span>
                        <span class="stat icon-love">
                            ❤️ ${image.loves || 0}
                        </span>
                        <span class="stat icon-view">
                            👁️ ${image.views || 0}
                        </span>
                        <span class="stat icon-download">
                            ⬇️ ${image.downloads || 0}
                        </span>
                    </div>
                </div>

                <button class="info-btn view-btn" data-id="${image.id}">ⓘ</button>
            </div>
        `;
    }

    // Event Listeners für Bilder
    attachImageEvents() {
        // Like Buttons
        document.querySelectorAll('.like-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                this.handleLike(id);
            });
        });

        // Love Buttons
        document.querySelectorAll('.love-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                this.handleLove(id);
            });
        });

        // View Buttons (Lightbox)
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.dataset.id);
                this.openLightbox(id);
            });
        });

        // Klick auf Bild öffnet auch Lightbox
        document.querySelectorAll('.gallery-item img').forEach(img => {
            img.addEventListener('click', (e) => {
                const item = e.target.closest('.gallery-item');
                const id = parseInt(item.dataset.id);
                this.openLightbox(id);
            });
        });
    }

    // Like Handler
    async handleLike(imageId) {
        if (this.hasUserLiked(imageId)) {
            // Bereits geliked - entfernen
            this.userActions.likes = this.userActions.likes.filter(id => id !== imageId);
            await this.updateAction(imageId, 'like', -1);
        } else {
            // Neu liken
            this.userActions.likes.push(imageId);
            await this.updateAction(imageId, 'like', 1);
        }

        this.saveUserActions();
        await this.loadImages();
    }

    // Love Handler
    async handleLove(imageId) {
        if (this.hasUserLoved(imageId)) {
            // Bereits geloved - entfernen
            this.userActions.loves = this.userActions.loves.filter(id => id !== imageId);
            await this.updateAction(imageId, 'love', -1);
        } else {
            // Neu loven
            this.userActions.loves.push(imageId);
            await this.updateAction(imageId, 'love', 1);
        }

        this.saveUserActions();
        await this.loadImages();
    }

    // Aktion an Backend senden
    async updateAction(imageId, action, delta) {
        try {
            const apiUrl = CONFIG.backend === 'sql' ? CONFIG.sqlApiUrl : CONFIG.airtableApiUrl;
            await fetch(`${apiUrl}/action`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    imageId,
                    action,
                    delta
                })
            });
        } catch (error) {
            console.error('Error updating action:', error);
        }
    }

    // Lightbox öffnen
    async openLightbox(imageId) {
        const image = this.images.find(img => img.id === imageId);
        if (!image) return;

        const lightbox = document.getElementById('lightbox');
        const lightboxImage = document.getElementById('lightbox-image');

        lightboxImage.src = image.url;
        document.getElementById('lb-likes').textContent = image.likes || 0;
        document.getElementById('lb-loves').textContent = image.loves || 0;
        document.getElementById('lb-views').textContent = (image.views || 0) + 1;
        document.getElementById('lb-downloads').textContent = image.downloads || 0;

        lightbox.classList.add('active');

        // View zählen
        await this.trackView(imageId);

        // Download Button
        const downloadBtn = document.getElementById('lightbox-download');
        downloadBtn.onclick = () => this.handleDownload(image);
    }

    // Lightbox schließen
    closeLightbox() {
        document.getElementById('lightbox').classList.remove('active');
    }

    // View tracken
    async trackView(imageId) {
        try {
            const apiUrl = CONFIG.backend === 'sql' ? CONFIG.sqlApiUrl : CONFIG.airtableApiUrl;
            await fetch(`${apiUrl}/view`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ imageId })
            });

            // Update local data
            const image = this.images.find(img => img.id === imageId);
            if (image) {
                image.views = (image.views || 0) + 1;
            }
        } catch (error) {
            console.error('Error tracking view:', error);
        }
    }

    // Download Handler
    async handleDownload(image) {
        try {
            // Track download
            const apiUrl = CONFIG.backend === 'sql' ? CONFIG.sqlApiUrl : CONFIG.airtableApiUrl;
            await fetch(`${apiUrl}/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ imageId: image.id })
            });

            // Download Bild
            const response = await fetch(image.url);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `image-${image.id}.jpg`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            // Update stats
            image.downloads = (image.downloads || 0) + 1;
            document.getElementById('lb-downloads').textContent = image.downloads;
        } catch (error) {
            console.error('Error downloading image:', error);
            alert('Download fehlgeschlagen. Bitte versuchen Sie es erneut.');
        }
    }
}

// App initialisieren wenn DOM bereit ist
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new GalleryApp();
    });
} else {
    new GalleryApp();
}

// Export für externe Verwendung
window.GalleryApp = GalleryApp;
