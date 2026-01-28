/**
 * LandingPageController Class for Government Exam Information Website
 * Handles dynamic content loading for the landing page
 * Requirements: 1.1, 1.2, 1.4, 1.5
 */

class LandingPageController {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.examCache = new Map();
        this.lastUpdate = null;
        
        this.init();
    }

    /**
     * Initialize Landing Page Controller
     */
    init() {
        // Check if we're on the landing page
        if (!this.isLandingPage()) {
            return;
        }
        
        this.setupEventListeners();
        this.loadPageContent();
    }

    /**
     * Check if current page is the landing page
     */
    isLandingPage() {
        return window.location.pathname.endsWith('index.html') || 
               window.location.pathname === '/' ||
               window.location.pathname.endsWith('/');
    }

    /**
     * Setup event listeners for landing page interactions
     */
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('examSearch');
        const searchButton = document.getElementById('searchButton');
        
        if (searchInput && searchButton) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
            
            searchButton.addEventListener('click', () => {
                this.handleSearch(searchInput.value);
            });
            
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleSearch(searchInput.value);
                }
            });
        }

        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.applyFilter(filter);
                
                // Update active state
                filterButtons.forEach(btn => btn.classList.remove('active'));
                e.target.classList.add('active');
            });
        });

        // View all exams button
        const viewAllButton = document.getElementById('viewAllExams');
        if (viewAllButton) {
            viewAllButton.addEventListener('click', () => {
                this.showAllExams();
            });
        }

        // Refresh button
        const refreshButton = document.getElementById('refreshContent');
        if (refreshButton) {
            refreshButton.addEventListener('click', () => {
                this.refreshContent();
            });
        }
    }

    /**
     * Load all page content
     */
    loadPageContent() {
        try {
            this.showLoadingState();
            
            // Load different sections
            this.loadUpcomingExams();
            this.loadRecentResults();
            this.loadFeaturedExams();
            this.loadQuickStats();
            
            this.hideLoadingState();
            
        } catch (error) {
            console.error('Error loading page content:', error);
            this.showErrorState('Failed to load page content');
        }
    }

    /**
     * Load upcoming exams section
     */
    loadUpcomingExams() {
        const container = document.getElementById('upcomingExams');
        if (!container) return;

        try {
            const upcomingExams = this.dataManager.getUpcomingExams(6);
            
            if (upcomingExams.length === 0) {
                container.innerHTML = this.createEmptyState(
                    'No upcoming exams',
                    'Check back later for new exam announcements'
                );
                return;
            }

            const examCards = upcomingExams.map(exam => this.createExamCard(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-calendar-alt" aria-hidden="true"></i>
                        Upcoming Exams
                    </h2>
                    <p class="section-subtitle">Don't miss these upcoming government exam opportunities</p>
                </div>
                <div class="exam-grid">
                    ${examCards}
                </div>
                <div class="section-footer">
                    <button class="btn btn-outline" id="viewAllExams">
                        View All Exams
                        <i class="fas fa-arrow-right" aria-hidden="true"></i>
                    </button>
                </div>
            `;

        } catch (error) {
            console.error('Error loading upcoming exams:', error);
            container.innerHTML = this.createErrorState('Failed to load upcoming exams');
        }
    }

    /**
     * Load recent results section
     */
    loadRecentResults() {
        const container = document.getElementById('recentResults');
        if (!container) return;

        try {
            const recentResults = this.dataManager.getRecentResults(4);
            
            if (recentResults.length === 0) {
                container.innerHTML = this.createEmptyState(
                    'No recent results',
                    'Results will appear here when they are published'
                );
                return;
            }

            const resultCards = recentResults.map(exam => this.createResultCard(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-trophy" aria-hidden="true"></i>
                        Recent Results
                    </h2>
                    <p class="section-subtitle">Latest exam results and announcements</p>
                </div>
                <div class="result-grid">
                    ${resultCards}
                </div>
            `;

        } catch (error) {
            console.error('Error loading recent results:', error);
            container.innerHTML = this.createErrorState('Failed to load recent results');
        }
    }

    /**
     * Load featured exams section
     */
    loadFeaturedExams() {
        const container = document.getElementById('featuredExams');
        if (!container) return;

        try {
            const allExams = this.dataManager.getAllExams();
            
            // Get featured exams (exams with upcoming deadlines)
            const featuredExams = allExams
                .filter(exam => this.isApplicationOpen(exam))
                .sort((a, b) => new Date(a.applicationDeadline) - new Date(b.applicationDeadline))
                .slice(0, 3);

            if (featuredExams.length === 0) {
                container.innerHTML = this.createEmptyState(
                    'No featured exams',
                    'Featured exams will appear here based on application deadlines'
                );
                return;
            }

            const examCards = featuredExams.map(exam => this.createFeaturedExamCard(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-star" aria-hidden="true"></i>
                        Featured Exams
                    </h2>
                    <p class="section-subtitle">Don't miss these application deadlines</p>
                </div>
                <div class="featured-grid">
                    ${examCards}
                </div>
            `;

        } catch (error) {
            console.error('Error loading featured exams:', error);
            container.innerHTML = this.createErrorState('Failed to load featured exams');
        }
    }

    /**
     * Load quick statistics
     */
    loadQuickStats() {
        const container = document.getElementById('quickStats');
        if (!container) return;

        try {
            const allExams = this.dataManager.getAllExams();
            const upcomingExams = allExams.filter(exam => this.isUpcoming(exam));
            const openApplications = allExams.filter(exam => this.isApplicationOpen(exam));
            const recentResults = this.dataManager.getRecentResults(30);

            container.innerHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-graduation-cap" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${allExams.length}</div>
                            <div class="stat-label">Total Exams</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-calendar-check" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${upcomingExams.length}</div>
                            <div class="stat-label">Upcoming Exams</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-clock" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${openApplications.length}</div>
                            <div class="stat-label">Open Applications</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-chart-line" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${recentResults.length}</div>
                            <div class="stat-label">Recent Results</div>
                        </div>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error loading quick stats:', error);
            container.innerHTML = this.createErrorState('Failed to load statistics');
        }
    }

    /**
     * Create exam card HTML
     */
    createExamCard(exam) {
        const daysUntilDeadline = this.calculateDaysUntil(exam.applicationDeadline);
        const daysUntilExam = this.calculateDaysUntil(exam.examDate);
        const urgencyClass = daysUntilDeadline <= 7 ? 'urgent' : daysUntilDeadline <= 30 ? 'soon' : '';

        return `
            <div class="exam-card ${urgencyClass}">
                <div class="exam-header">
                    <h3 class="exam-title">${exam.title}</h3>
                    <div class="exam-domain">${exam.domain}</div>
                </div>
                <div class="exam-content">
                    <p class="exam-description">${exam.description}</p>
                    <div class="exam-details">
                        <div class="exam-detail">
                            <i class="fas fa-rupee-sign" aria-hidden="true"></i>
                            <span>Fee: ₹${exam.applicationFee}</span>
                        </div>
                        <div class="exam-detail">
                            <i class="fas fa-calendar" aria-hidden="true"></i>
                            <span>Exam: ${this.formatDate(exam.examDate)}</span>
                        </div>
                        <div class="exam-detail ${urgencyClass}">
                            <i class="fas fa-clock" aria-hidden="true"></i>
                            <span>Deadline: ${this.formatDate(exam.applicationDeadline)}</span>
                            ${daysUntilDeadline >= 0 ? `<small>(${daysUntilDeadline} days left)</small>` : '<small>(Expired)</small>'}
                        </div>
                    </div>
                </div>
                <div class="exam-actions">
                    <button class="btn btn-primary btn-sm" onclick="viewExamDetails('${exam.id}')">
                        View Details
                    </button>
                    ${this.isApplicationOpen(exam) ? 
                        `<button class="btn btn-outline btn-sm" onclick="applyForExam('${exam.id}')">Apply Now</button>` :
                        `<button class="btn btn-disabled btn-sm" disabled>Applications Closed</button>`
                    }
                </div>
            </div>
        `;
    }

    /**
     * Create featured exam card HTML
     */
    createFeaturedExamCard(exam) {
        const daysUntilDeadline = this.calculateDaysUntil(exam.applicationDeadline);
        const urgencyClass = daysUntilDeadline <= 7 ? 'urgent' : daysUntilDeadline <= 30 ? 'soon' : '';

        return `
            <div class="featured-exam-card ${urgencyClass}">
                <div class="featured-badge">
                    <i class="fas fa-star" aria-hidden="true"></i>
                    Featured
                </div>
                <div class="exam-header">
                    <h3 class="exam-title">${exam.title}</h3>
                    <div class="exam-domain">${exam.domain}</div>
                </div>
                <div class="exam-deadline">
                    <div class="deadline-countdown ${urgencyClass}">
                        ${daysUntilDeadline >= 0 ? `${daysUntilDeadline} days left` : 'Expired'}
                    </div>
                    <div class="deadline-date">Deadline: ${this.formatDate(exam.applicationDeadline)}</div>
                </div>
                <div class="exam-fee">
                    <i class="fas fa-rupee-sign" aria-hidden="true"></i>
                    Application Fee: ₹${exam.applicationFee}
                </div>
                <div class="exam-actions">
                    <button class="btn btn-primary" onclick="viewExamDetails('${exam.id}')">
                        View Details
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Create result card HTML
     */
    createResultCard(exam) {
        return `
            <div class="result-card">
                <div class="result-header">
                    <h3 class="result-title">${exam.title}</h3>
                    <div class="result-domain">${exam.domain}</div>
                </div>
                <div class="result-date">
                    <i class="fas fa-calendar-check" aria-hidden="true"></i>
                    Result Published: ${this.formatDate(exam.resultDate)}
                </div>
                <div class="result-actions">
                    <button class="btn btn-primary btn-sm" onclick="viewResult('${exam.id}')">
                        View Result
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="viewExamDetails('${exam.id}')">
                        Exam Details
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Handle search functionality
     */
    handleSearch(query) {
        if (!query || query.trim().length < 2) {
            this.loadPageContent();
            return;
        }

        const searchTerm = query.trim().toLowerCase();
        const allExams = this.dataManager.getAllExams();
        
        const filteredExams = allExams.filter(exam => 
            exam.title.toLowerCase().includes(searchTerm) ||
            exam.domain.toLowerCase().includes(searchTerm) ||
            exam.description.toLowerCase().includes(searchTerm)
        );

        this.displaySearchResults(filteredExams, searchTerm);
    }

    /**
     * Display search results
     */
    displaySearchResults(exams, searchTerm) {
        const container = document.getElementById('upcomingExams');
        if (!container) return;

        if (exams.length === 0) {
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-search" aria-hidden="true"></i>
                        Search Results
                    </h2>
                    <p class="section-subtitle">No results found for "${searchTerm}"</p>
                </div>
                <div class="empty-state">
                    <i class="fas fa-search" aria-hidden="true"></i>
                    <h3>No exams found</h3>
                    <p>Try searching with different keywords or browse all exams</p>
                    <button class="btn btn-primary" onclick="clearSearch()">
                        Clear Search
                    </button>
                </div>
            `;
            return;
        }

        const examCards = exams.map(exam => this.createExamCard(exam)).join('');
        
        container.innerHTML = `
            <div class="section-header">
                <h2 class="section-title">
                    <i class="fas fa-search" aria-hidden="true"></i>
                    Search Results
                </h2>
                <p class="section-subtitle">Found ${exams.length} exam(s) for "${searchTerm}"</p>
            </div>
            <div class="exam-grid">
                ${examCards}
            </div>
            <div class="section-footer">
                <button class="btn btn-outline" onclick="clearSearch()">
                    <i class="fas fa-times" aria-hidden="true"></i>
                    Clear Search
                </button>
            </div>
        `;
    }

    /**
     * Apply filter to exams
     */
    applyFilter(filter) {
        const allExams = this.dataManager.getAllExams();
        let filteredExams = [];

        switch (filter) {
            case 'all':
                filteredExams = allExams;
                break;
            case 'upcoming':
                filteredExams = allExams.filter(exam => this.isUpcoming(exam));
                break;
            case 'open':
                filteredExams = allExams.filter(exam => this.isApplicationOpen(exam));
                break;
            case 'results':
                filteredExams = allExams.filter(exam => exam.resultDate && new Date(exam.resultDate) <= new Date());
                break;
            default:
                filteredExams = allExams.filter(exam => 
                    exam.domain.toLowerCase().includes(filter.toLowerCase())
                );
        }

        this.displayFilteredResults(filteredExams, filter);
    }

    /**
     * Display filtered results
     */
    displayFilteredResults(exams, filter) {
        const container = document.getElementById('upcomingExams');
        if (!container) return;

        const filterName = this.getFilterDisplayName(filter);
        
        if (exams.length === 0) {
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-filter" aria-hidden="true"></i>
                        ${filterName}
                    </h2>
                    <p class="section-subtitle">No exams found in this category</p>
                </div>
                <div class="empty-state">
                    <i class="fas fa-filter" aria-hidden="true"></i>
                    <h3>No exams found</h3>
                    <p>Try selecting a different filter or view all exams</p>
                </div>
            `;
            return;
        }

        const examCards = exams.map(exam => this.createExamCard(exam)).join('');
        
        container.innerHTML = `
            <div class="section-header">
                <h2 class="section-title">
                    <i class="fas fa-filter" aria-hidden="true"></i>
                    ${filterName}
                </h2>
                <p class="section-subtitle">Showing ${exams.length} exam(s)</p>
            </div>
            <div class="exam-grid">
                ${examCards}
            </div>
        `;
    }

    /**
     * Get display name for filter
     */
    getFilterDisplayName(filter) {
        const filterNames = {
            'all': 'All Exams',
            'upcoming': 'Upcoming Exams',
            'open': 'Open Applications',
            'results': 'Recent Results',
            'engineering': 'Engineering Services',
            'medical': 'Medical Services',
            'banking': 'Banking & Finance',
            'railway': 'Railway Services',
            'ssc': 'Staff Selection Commission',
            'upsc': 'Union Public Service Commission',
            'defense': 'Defense Services',
            'teaching': 'Teaching & Education',
            'police': 'Police & Security',
            'judicial': 'Judicial Services'
        };
        
        return filterNames[filter] || filter;
    }

    /**
     * Show all exams
     */
    showAllExams() {
        this.applyFilter('all');
    }

    /**
     * Refresh page content
     */
    refreshContent() {
        this.examCache.clear();
        this.loadPageContent();
        
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification('Content refreshed!', 'success');
        }
    }

    /**
     * Clear search and show all content
     */
    clearSearch() {
        const searchInput = document.getElementById('examSearch');
        if (searchInput) {
            searchInput.value = '';
        }
        
        this.loadPageContent();
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Check if exam is upcoming
     */
    isUpcoming(exam) {
        return exam.examDate && new Date(exam.examDate) > new Date();
    }

    /**
     * Check if application is open
     */
    isApplicationOpen(exam) {
        return exam.applicationDeadline && new Date(exam.applicationDeadline) > new Date();
    }

    /**
     * Calculate days until a date
     */
    calculateDaysUntil(dateString) {
        if (!dateString) return null;
        
        const targetDate = new Date(dateString);
        const today = new Date();
        const diffTime = targetDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays;
    }

    /**
     * Format date for display
     */
    formatDate(dateString) {
        if (!dateString) return 'Not specified';
        
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    }

    /**
     * Create empty state HTML
     */
    createEmptyState(title, message) {
        return `
            <div class="empty-state">
                <i class="fas fa-inbox" aria-hidden="true"></i>
                <h3>${title}</h3>
                <p>${message}</p>
            </div>
        `;
    }

    /**
     * Create error state HTML
     */
    createErrorState(message) {
        return `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
                <p>${message}</p>
                <button class="btn btn-primary btn-sm" onclick="location.reload()">
                    Retry
                </button>
            </div>
        `;
    }

    /**
     * Show loading state
     */
    showLoadingState() {
        const containers = ['upcomingExams', 'recentResults', 'featuredExams', 'quickStats'];
        containers.forEach(containerId => {
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML = `
                    <div class="loading-state">
                        <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>
                        <p>Loading...</p>
                    </div>
                `;
            }
        });
    }

    /**
     * Hide loading state
     */
    hideLoadingState() {
        // Loading state is replaced by actual content in load methods
    }

    /**
     * Show error state
     */
    showErrorState(message) {
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, 'error');
        } else {
            console.error(message);
        }
    }
}

// Global functions for landing page interactions
function clearSearch() {
    if (window.GovExamApp && window.GovExamApp.landingPageController) {
        window.GovExamApp.landingPageController.clearSearch();
    }
}

function viewExamDetails(examId) {
    // Store exam ID for details view
    sessionStorage.setItem('selectedExamId', examId);
    
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(`Viewing details for exam: ${examId}`, 'info');
    }
}

function applyForExam(examId) {
    // Check if user is logged in
    if (window.GovExamApp && window.GovExamApp.authManager) {
        const currentUser = window.GovExamApp.authManager.getCurrentUser();
        if (!currentUser) {
            if (confirm('You need to log in to apply for exams. Would you like to go to the login page?')) {
                window.location.href = 'login.html';
            }
            return;
        }
        
        // Store exam ID for application
        sessionStorage.setItem('applyExamId', examId);
        window.GovExamApp.ui.showNotification(`Redirecting to application for exam: ${examId}`, 'info');
    }
}

function viewResult(examId) {
    // Store exam ID for result view
    sessionStorage.setItem('resultExamId', examId);
    
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(`Viewing result for exam: ${examId}`, 'info');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LandingPageController;
} else if (typeof window !== 'undefined') {
    window.LandingPageController = LandingPageController;
}