// --- API Configuration ---
// Using TMDB Read Access Token (Bearer Auth)
const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI3OWRhN2ZkZDgxZmZjODE0NzZlYTE2YTM5ZjliY2M3YSIsIm5iZiI6MTc3NTA2MTIxMy4zNzY5OTk5LCJzdWIiOiI2OWNkNDhkZDQ1ODI4YzczYWRhMTU3YjIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.lVzBuu7GNoGP3T5pqeLnvj9w2Odg4s6k1PVkRFUtTqU'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

// API Endpoints
const API_URLS = {
    popular: `${BASE_URL}/movie/popular?language=en-US&page=1`,
    search: `${BASE_URL}/search/movie?language=en-US&page=1&query=`
};

// --- DOM Elements ---
const moviesContainer = document.getElementById('movies-container');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const sectionTitle = document.getElementById('section-title');
const errorState = document.getElementById('error-state');
const emptyState = document.getElementById('empty-state');
const errorMessage = document.getElementById('error-message');

// --- State Management ---
let isLoading = false;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    fetchMovies(API_URLS.popular, 'Popular Movies');
    
    // Search Event Listener
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        
        if (query) {
            fetchMovies(API_URLS.search + encodeURIComponent(query), `Search Results for "${query}"`);
        } else {
            fetchMovies(API_URLS.popular, 'Popular Movies');
        }
    });
});

// --- API Fetch Function ---
async function fetchMovies(url, titleStr) {
    if (API_KEY === 'YOUR_API_KEY') {
        showError("Please configure your TMDB API Key in script.js to view movies.");
        return;
    }

    // Set Loading State
    isLoading = true;
    sectionTitle.textContent = titleStr;
    hideStates();
    renderSkeletons(10); // Show 10 skeletons while loading

    try {
        const options = {
            method: 'GET',
            headers: {
                accept: 'application/json',
                Authorization: `Bearer ${API_KEY}`
            }
        };
        const response = await fetch(url, options);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Clear skeletons
        moviesContainer.innerHTML = '';
        
        if (data.results && data.results.length > 0) {
            renderMovies(data.results);
        } else {
            showEmptyState();
        }
    } catch (error) {
        console.error('Error fetching movies:', error);
        showError('Failed to fetch movies. Please try again later.');
    } finally {
        isLoading = false;
    }
}

// --- UI Rendering ---
function renderMovies(movies) {
    movies.forEach(movie => {
        // Handle missing poster paths
        const posterSrc = movie.poster_path 
            ? `${IMAGE_BASE_URL}${movie.poster_path}` 
            : 'https://via.placeholder.com/500x750/2a2b36/f8f9fa?text=No+Poster';
            
        // Handle missing release dates
        const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
        
        // Format Decimal rating to 1 place
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'NR';

        const movieCard = document.createElement('div');
        movieCard.classList.add('movie-card');
        
        movieCard.innerHTML = `
            <img class="movie-poster" src="${posterSrc}" alt="${movie.title} Poster" loading="lazy">
            <div class="movie-info">
                <h3 class="movie-title" title="${movie.title}">${movie.title}</h3>
                <div class="movie-meta">
                    <span class="year">${year}</span>
                    <span class="rating">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                        </svg>
                        ${rating}
                    </span>
                </div>
            </div>
            <div class="movie-overlay">
                <h3>${movie.title}</h3>
                <p class="movie-overview">${movie.overview || 'No overview available.'}</p>
            </div>
        `;
        
        moviesContainer.appendChild(movieCard);
    });
}

// Skeleton UI pattern
function renderSkeletons(count) {
    moviesContainer.innerHTML = '';
    for (let i = 0; i < count; i++) {
        const skeletonCard = document.createElement('div');
        skeletonCard.classList.add('skeleton-card');
        skeletonCard.innerHTML = `
            <div class="skeleton-poster"></div>
            <div class="skeleton-text"></div>
            <div class="skeleton-text short"></div>
        `;
        moviesContainer.appendChild(skeletonCard);
    }
}

// --- Utility Functions ---
function hideStates() {
    errorState.classList.add('hidden');
    emptyState.classList.add('hidden');
}

function showEmptyState() {
    moviesContainer.innerHTML = '';
    emptyState.classList.remove('hidden');
}

function showError(msg) {
    moviesContainer.innerHTML = '';
    errorMessage.textContent = msg;
    errorState.classList.remove('hidden');
}
