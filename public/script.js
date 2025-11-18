// Global state
let allNews = [];
let hotNews = [];
let currentCategory = 'all';
let displayedArticles = 12;
const articlesPerPage = 12;

// DOM Elements
const hotNewsGrid = document.getElementById('hotNewsGrid');
const newsGrid = document.getElementById('newsGrid');
const refreshBtn = document.getElementById('refreshBtn');
const lastUpdatedEl = document.getElementById('lastUpdated');
const articleCountEl = document.getElementById('articleCount');
const navLinks = document.querySelectorAll('.nav-link');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const loadMoreContainer = document.getElementById('loadMoreContainer');
const modal = document.getElementById('articleModal');
const modalClose = document.querySelector('.modal-close');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadNews();
    setupEventListeners();

    // Auto-refresh every 30 minutes
    setInterval(loadNews, 30 * 60 * 1000);
});

// Setup Event Listeners
function setupEventListeners() {
    // Refresh button
    refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = '<span class="refresh-icon" style="animation: spin 1s linear infinite;">↻</span> Refreshing...';

        try {
            await fetch('/api/refresh', { method: 'POST' });
            await loadNews();
        } catch (error) {
            console.error('Error refreshing:', error);
        } finally {
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = '<span class="refresh-icon">↻</span> Refresh';
        }
    });

    // Navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            const category = link.dataset.category;
            switchCategory(category, link);
        });
    });

    // Load more button
    loadMoreBtn.addEventListener('click', () => {
        displayedArticles += articlesPerPage;
        displayLatestNews();
    });

    // Modal close
    modalClose.addEventListener('click', () => {
        modal.classList.remove('active');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    // Add CSS for spin animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
}

// Load News
async function loadNews() {
    try {
        // Load all news
        const newsResponse = await fetch('/api/news');
        const newsData = await newsResponse.json();

        if (newsData.success) {
            allNews = newsData.data;
            updateMetadata(newsData.metadata);
        }

        // Load hot news
        const hotResponse = await fetch('/api/news/hot');
        const hotData = await hotResponse.json();

        if (hotData.success) {
            hotNews = hotData.data;
            displayHotNews();
        }

        // Display latest news
        displayLatestNews();

    } catch (error) {
        console.error('Error loading news:', error);
        showError('Failed to load news. Please try again later.');
    }
}

// Load News by Category
async function loadNewsByCategory(category) {
    try {
        newsGrid.innerHTML = '<div class="loading">Loading news...</div>';

        const response = await fetch(`/api/news/category/${category}`);
        const data = await response.json();

        if (data.success) {
            allNews = data.data;
            displayedArticles = articlesPerPage;
            displayLatestNews();
            articleCountEl.textContent = `${data.data.length} articles`;
        }

    } catch (error) {
        console.error('Error loading category news:', error);
        showError('Failed to load category news.');
    }
}

// Switch Category
function switchCategory(category, clickedLink) {
    currentCategory = category;

    // Update active nav link
    navLinks.forEach(link => link.classList.remove('active'));
    clickedLink.classList.add('active');

    // Load news
    if (category === 'all') {
        loadNews();
    } else {
        loadNewsByCategory(category);
    }
}

// Display Hot News
function displayHotNews() {
    if (!hotNews || hotNews.length === 0) {
        hotNewsGrid.innerHTML = '<div class="empty-state"><h3>No hot news available</h3></div>';
        return;
    }

    hotNewsGrid.innerHTML = hotNews.map((article, index) => createNewsCard(article, true)).join('');

    // Add click listeners
    hotNewsGrid.querySelectorAll('.news-card').forEach((card, index) => {
        card.addEventListener('click', () => openArticle(hotNews[index]));
    });
}

// Display Latest News
function displayLatestNews() {
    if (!allNews || allNews.length === 0) {
        newsGrid.innerHTML = '<div class="empty-state"><h3>No news available</h3><p>Please check back later.</p></div>';
        loadMoreContainer.style.display = 'none';
        return;
    }

    const articlesToShow = allNews.slice(0, displayedArticles);
    newsGrid.innerHTML = articlesToShow.map(article => createNewsCard(article, false)).join('');

    // Add click listeners
    newsGrid.querySelectorAll('.news-card').forEach((card, index) => {
        card.addEventListener('click', () => openArticle(articlesToShow[index]));
    });

    // Show/hide load more button
    if (displayedArticles < allNews.length) {
        loadMoreContainer.style.display = 'block';
    } else {
        loadMoreContainer.style.display = 'none';
    }

    // Update article count
    articleCountEl.textContent = `${allNews.length} articles`;
}

// Create News Card HTML
function createNewsCard(article, isHot = false) {
    const date = formatDate(article.publishedAt);
    const author = article.author || 'Unknown';

    return `
        <article class="news-card ${isHot ? 'hot' : ''}" data-id="${article.id}">
            <img src="${article.imageUrl}" alt="${article.title}" class="card-image" loading="lazy" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect fill=%22%23e5e7eb%22 width=%22400%22 height=%22200%22/%3E%3Ctext fill=%22%236b7280%22 font-family=%22Arial%22 font-size=%2218%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22 dy=%22.3em%22%3EImage not available%3C/text%3E%3C/svg%3E'">
            <div class="card-content">
                <div class="card-meta">
                    <span class="card-source">${article.source}</span>
                    <span class="card-date">${date}</span>
                </div>
                <h3 class="card-title">${article.title}</h3>
                <p class="card-description">${article.description}</p>
                <div class="card-footer">
                    <span class="card-author">By ${author}</span>
                    <span class="read-more">Read more →</span>
                </div>
            </div>
        </article>
    `;
}

// Open Article Modal or External Link
function openArticle(article) {
    // Open original article in new tab
    window.open(article.url, '_blank');
}

// Update Metadata
function updateMetadata(metadata) {
    if (metadata && metadata.lastUpdated) {
        const date = new Date(metadata.lastUpdated);
        lastUpdatedEl.textContent = `Last updated: ${formatDateTime(date)}`;
    }

    if (metadata && metadata.totalArticles !== undefined) {
        articleCountEl.textContent = `${metadata.totalArticles} articles`;
    }
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
        return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
        return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    }
}

// Format Date Time
function formatDateTime(date) {
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Show Error
function showError(message) {
    const errorHtml = `
        <div class="error-message">
            <strong>Error:</strong> ${message}
        </div>
    `;

    if (hotNewsGrid.querySelector('.loading')) {
        hotNewsGrid.innerHTML = errorHtml;
    }

    if (newsGrid.querySelector('.loading')) {
        newsGrid.innerHTML = errorHtml;
    }
}

// Service Worker Registration (for future PWA support)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment when you add a service worker
        // navigator.serviceWorker.register('/sw.js');
    });
}
