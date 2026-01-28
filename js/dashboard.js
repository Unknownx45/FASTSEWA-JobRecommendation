/**
 * UIController Class for Government Exam Information Website
 * Handles dashboard rendering with personalized content and exam filtering
 * Requirements: 4.1, 4.4
 */

class UIController {
    constructor(dataManager, authManager) {
        this.dataManager = dataManager;
        this.authManager = authManager;
        this.currentUser = null;
        this.examCache = new Map();
        this.lastUpdate = null;
        
        // Initialize controller
        this.init();
    }

    /**
     * Initialize UI Controller
     */
    init() {
        this.currentUser = this.authManager.getCurrentUser();
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        // Check if profile is complete
        if (!this.currentUser.isProfileComplete) {
            window.location.href = 'profile-setup.html';
            return;
        }
        
        // Initialize dashboard
        this.initializeDashboard();
    }

    /**
     * Initialize dashboard components
     */
    initializeDashboard() {
        this.renderUserHeader();
        this.renderUserDashboard();
        this.setupEventListeners();
        this.startAutoRefresh();
    }

    /**
     * Render user header with personalized information
     */
    renderUserHeader() {
        const userNameElement = document.getElementById('userName');
        const userEmailElement = document.getElementById('userEmail');
        const userDomainElement = document.getElementById('userDomain');
        
        if (userNameElement && this.currentUser.profile.fullName) {
            userNameElement.textContent = this.currentUser.profile.fullName;
        }
        
        if (userEmailElement) {
            userEmailElement.textContent = this.currentUser.email;
        }
        
        if (userDomainElement && this.currentUser.profile.domainOfInterest) {
            userDomainElement.textContent = this.formatDomainOfInterest(this.currentUser.profile.domainOfInterest);
        }
    }

    /**
     * Render complete user dashboard with personalized content
     */
    renderUserDashboard() {
        try {
            // Show loading state
            this.showLoadingState();
            
            // Get user's domain of interest
            const userDomain = this.currentUser.profile.domainOfInterest;
            
            // Render dashboard sections
            this.renderExamRecommendations(userDomain);
            this.renderUpcomingDeadlines(userDomain);
            this.renderRecentResults(userDomain);
            this.renderProfileSummary();
            this.renderQuickStats();
            
            // Hide loading state
            this.hideLoadingState();
            
        } catch (error) {
            console.error('Error rendering dashboard:', error);
            this.showErrorMessage('Failed to load dashboard. Please refresh the page.');
        }
    }

    /**
     * Render exam recommendations based on user's domain of interest
     */
    renderExamRecommendations(userDomain) {
        const container = document.getElementById('examRecommendations');
        if (!container) return;
        
        try {
            // Get exams filtered by domain
            const recommendedExams = this.getExamsByDomain(userDomain);
            
            if (recommendedExams.length === 0) {
                this.renderNoExamsMessage(container, userDomain);
                return;
            }
            
            // Render exam cards
            const examCards = recommendedExams.map(exam => this.createExamCard(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-star" aria-hidden="true"></i>
                        Recommended for You
                    </h2>
                    <p class="section-subtitle">
                        Exams matching your domain: ${this.formatDomainOfInterest(userDomain)}
                    </p>
                </div>
                <div class="exam-grid">
                    ${examCards}
                </div>
            `;
            
        } catch (error) {
            console.error('Error rendering exam recommendations:', error);
            container.innerHTML = this.createErrorSection('Failed to load exam recommendations');
        }
    }

    /**
     * Render upcoming application deadlines
     */
    renderUpcomingDeadlines(userDomain) {
        const container = document.getElementById('upcomingDeadlines');
        if (!container) return;
        
        try {
            const exams = this.getExamsByDomain(userDomain);
            const upcomingDeadlines = exams
                .filter(exam => this.isApplicationOpen(exam))
                .sort((a, b) => new Date(a.applicationDeadline) - new Date(b.applicationDeadline))
                .slice(0, 5);
            
            if (upcomingDeadlines.length === 0) {
                container.innerHTML = `
                    <div class="section-header">
                        <h2 class="section-title">
                            <i class="fas fa-clock" aria-hidden="true"></i>
                            Upcoming Deadlines
                        </h2>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-calendar-check" aria-hidden="true"></i>
                        <p>No upcoming application deadlines in your domain</p>
                    </div>
                `;
                return;
            }
            
            const deadlineItems = upcomingDeadlines.map(exam => this.createDeadlineItem(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-clock" aria-hidden="true"></i>
                        Upcoming Deadlines
                    </h2>
                    <p class="section-subtitle">Don't miss these application deadlines</p>
                </div>
                <div class="deadline-list">
                    ${deadlineItems}
                </div>
            `;
            
        } catch (error) {
            console.error('Error rendering deadlines:', error);
            container.innerHTML = this.createErrorSection('Failed to load deadlines');
        }
    }

    /**
     * Render recent exam results
     */
    renderRecentResults(userDomain) {
        const container = document.getElementById('recentResults');
        if (!container) return;
        
        try {
            const recentResults = this.dataManager.getRecentResults(10)
                .filter(exam => !userDomain || exam.domain.toLowerCase().includes(userDomain.toLowerCase()));
            
            if (recentResults.length === 0) {
                container.innerHTML = `
                    <div class="section-header">
                        <h2 class="section-title">
                            <i class="fas fa-trophy" aria-hidden="true"></i>
                            Recent Results
                        </h2>
                    </div>
                    <div class="empty-state">
                        <i class="fas fa-chart-line" aria-hidden="true"></i>
                        <p>No recent results available in your domain</p>
                    </div>
                `;
                return;
            }
            
            const resultItems = recentResults.map(exam => this.createResultItem(exam)).join('');
            
            container.innerHTML = `
                <div class="section-header">
                    <h2 class="section-title">
                        <i class="fas fa-trophy" aria-hidden="true"></i>
                        Recent Results
                    </h2>
                    <p class="section-subtitle">Latest exam results in your domain</p>
                </div>
                <div class="result-list">
                    ${resultItems}
                </div>
            `;
            
        } catch (error) {
            console.error('Error rendering results:', error);
            container.innerHTML = this.createErrorSection('Failed to load results');
        }
    }

    /**
     * Render profile summary section
     */
    renderProfileSummary() {
        const container = document.getElementById('profileSummary');
        if (!container) return;
        
        try {
            const profile = this.currentUser.profile;
            const completionPercentage = this.calculateProfileCompletion(profile);
            
            container.innerHTML = `
                <div class="profile-card">
                    <div class="profile-header">
                        <div class="profile-avatar">
                            <i class="fas fa-user" aria-hidden="true"></i>
                        </div>
                        <div class="profile-info">
                            <h3 class="profile-name">${profile.fullName || 'User'}</h3>
                            <p class="profile-domain">${this.formatDomainOfInterest(profile.domainOfInterest)}</p>
                        </div>
                        <div class="profile-completion">
                            <div class="completion-circle">
                                <span class="completion-percentage">${completionPercentage}%</span>
                            </div>
                            <p class="completion-text">Profile Complete</p>
                        </div>
                    </div>
                    <div class="profile-actions">
                        <button class="btn btn-primary btn-sm" onclick="viewProfile()">
                            <i class="fas fa-eye" aria-hidden="true"></i>
                            View Profile
                        </button>
                        <button class="btn btn-outline btn-sm" onclick="editProfile()">
                            <i class="fas fa-edit" aria-hidden="true"></i>
                            Edit Profile
                        </button>
                        <button class="btn btn-outline btn-sm" onclick="exportData()">
                            <i class="fas fa-download" aria-hidden="true"></i>
                            Export Data
                        </button>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('Error rendering profile summary:', error);
            container.innerHTML = this.createErrorSection('Failed to load profile');
        }
    }

    /**
     * Render quick statistics
     */
    renderQuickStats() {
        const container = document.getElementById('quickStats');
        if (!container) return;
        
        try {
            const userDomain = this.currentUser.profile.domainOfInterest;
            const allExams = this.dataManager.getAllExams();
            const domainExams = this.getExamsByDomain(userDomain);
            const upcomingExams = domainExams.filter(exam => this.isUpcoming(exam));
            const openApplications = domainExams.filter(exam => this.isApplicationOpen(exam));
            
            container.innerHTML = `
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-graduation-cap" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${domainExams.length}</div>
                            <div class="stat-label">Relevant Exams</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">
                            <i class="fas fa-calendar-alt" aria-hidden="true"></i>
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
                            <i class="fas fa-users" aria-hidden="true"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-number">${allExams.length}</div>
                            <div class="stat-label">Total Exams</div>
                        </div>
                    </div>
                </div>
            `;
            
        } catch (error) {
            console.error('Error rendering quick stats:', error);
            container.innerHTML = this.createErrorSection('Failed to load statistics');
        }
    }

    // ==================== HELPER METHODS ====================

    /**
     * Get exams filtered by domain of interest
     */
    getExamsByDomain(domain) {
        if (!domain) {
            return this.dataManager.getAllExams();
        }
        
        return this.dataManager.getExamsByDomain(domain);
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
                    <div class="exam-eligibility">
                        <h4>Eligibility:</h4>
                        <ul>
                            ${exam.eligibilityCriteria.map(criteria => `<li>${criteria}</li>`).join('')}
                        </ul>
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
     * Create deadline item HTML
     */
    createDeadlineItem(exam) {
        const daysUntil = this.calculateDaysUntil(exam.applicationDeadline);
        const urgencyClass = daysUntil <= 7 ? 'urgent' : daysUntil <= 30 ? 'soon' : '';
        
        return `
            <div class="deadline-item ${urgencyClass}">
                <div class="deadline-info">
                    <h4 class="deadline-title">${exam.title}</h4>
                    <p class="deadline-domain">${exam.domain}</p>
                </div>
                <div class="deadline-date">
                    <div class="deadline-countdown ${urgencyClass}">
                        ${daysUntil >= 0 ? `${daysUntil} days` : 'Expired'}
                    </div>
                    <div class="deadline-full-date">${this.formatDate(exam.applicationDeadline)}</div>
                </div>
                <div class="deadline-actions">
                    <button class="btn btn-sm btn-primary" onclick="viewExamDetails('${exam.id}')">
                        View
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Create result item HTML
     */
    createResultItem(exam) {
        return `
            <div class="result-item">
                <div class="result-info">
                    <h4 class="result-title">${exam.title}</h4>
                    <p class="result-domain">${exam.domain}</p>
                </div>
                <div class="result-date">
                    <div class="result-published">Result Published</div>
                    <div class="result-full-date">${this.formatDate(exam.resultDate)}</div>
                </div>
                <div class="result-actions">
                    <button class="btn btn-sm btn-primary" onclick="viewResult('${exam.id}')">
                        View Result
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Render no exams message
     */
    renderNoExamsMessage(container, userDomain) {
        container.innerHTML = `
            <div class="section-header">
                <h2 class="section-title">
                    <i class="fas fa-star" aria-hidden="true"></i>
                    Recommended for You
                </h2>
            </div>
            <div class="empty-state">
                <i class="fas fa-search" aria-hidden="true"></i>
                <h3>No exams found in your domain</h3>
                <p>We couldn't find any exams matching "${this.formatDomainOfInterest(userDomain)}"</p>
                <div class="empty-state-actions">
                    <button class="btn btn-primary" onclick="editProfile()">
                        Update Preferences
                    </button>
                    <button class="btn btn-outline" onclick="viewAllExams()">
                        Browse All Exams
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Create error section HTML
     */
    createErrorSection(message) {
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
     * Setup event listeners
     */
    setupEventListeners() {
        // Refresh button
        const refreshButton = document.getElementById('refreshDashboard');
        if (refreshButton) {
            refreshButton.addEventListener('click', () => {
                this.renderUserDashboard();
            });
        }
        
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                this.applyFilter(filter);
            });
        });
    }

    /**
     * Apply filter to dashboard content
     */
    applyFilter(filter) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`)?.classList.add('active');
        
        // Apply filter logic
        switch (filter) {
            case 'all':
                this.renderUserDashboard();
                break;
            case 'upcoming':
                this.renderFilteredExams(exam => this.isUpcoming(exam));
                break;
            case 'open':
                this.renderFilteredExams(exam => this.isApplicationOpen(exam));
                break;
            case 'results':
                this.renderFilteredExams(exam => exam.resultDate && new Date(exam.resultDate) <= new Date());
                break;
        }
    }

    /**
     * Render filtered exams
     */
    renderFilteredExams(filterFn) {
        const userDomain = this.currentUser.profile.domainOfInterest;
        const exams = this.getExamsByDomain(userDomain).filter(filterFn);
        
        const container = document.getElementById('examRecommendations');
        if (!container) return;
        
        if (exams.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter" aria-hidden="true"></i>
                    <p>No exams match the current filter</p>
                </div>
            `;
            return;
        }
        
        const examCards = exams.map(exam => this.createExamCard(exam)).join('');
        container.innerHTML = `
            <div class="exam-grid">
                ${examCards}
            </div>
        `;
    }

    /**
     * Start auto-refresh for dynamic content
     */
    startAutoRefresh() {
        // Refresh every 5 minutes
        setInterval(() => {
            this.renderUserDashboard();
        }, 5 * 60 * 1000);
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
     * Format domain of interest for display
     */
    formatDomainOfInterest(domain) {
        const domainMap = {
            'engineering': 'Engineering Services',
            'medical': 'Medical Services',
            'banking': 'Banking & Finance',
            'railway': 'Railway Services',
            'ssc': 'Staff Selection Commission (SSC)',
            'upsc': 'Union Public Service Commission (UPSC)',
            'defense': 'Defense Services',
            'teaching': 'Teaching & Education',
            'police': 'Police & Security',
            'judicial': 'Judicial Services'
        };
        
        return domainMap[domain] || domain || 'All Domains';
    }

    /**
     * Calculate profile completion percentage
     */
    calculateProfileCompletion(profile) {
        const requiredFields = ['fullName', 'dateOfBirth', 'educationDetails', 'caste', 'domainOfInterest'];
        const completedFields = requiredFields.filter(field => 
            profile[field] && profile[field].toString().trim().length > 0
        );
        
        return Math.round((completedFields.length / requiredFields.length) * 100);
    }

    /**
     * Show loading state
     */
    showLoadingState() {
        const containers = ['examRecommendations', 'upcomingDeadlines', 'recentResults'];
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
        // Loading state is replaced by actual content in render methods
    }

    /**
     * Show error message
     */
    showErrorMessage(message) {
        // Use the notification system if available
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, 'error');
        } else {
            alert(message);
        }
    }

    // ==================== PROFILE MANAGEMENT METHODS ====================

    /**
     * Show profile edit modal
     */
    showProfileEditModal() {
        try {
            const profile = this.currentUser.profile;
            
            // Create modal HTML
            const modalHTML = `
                <div class="modal profile-edit-modal" id="profileEditModal" role="dialog" aria-labelledby="profile-edit-title" aria-hidden="false">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2 id="profile-edit-title" class="modal-title">
                                <i class="fas fa-user-edit" aria-hidden="true"></i>
                                Edit Profile
                            </h2>
                            <button class="modal-close" onclick="closeProfileEditModal()" aria-label="Close modal">
                                <i class="fas fa-times" aria-hidden="true"></i>
                            </button>
                        </div>
                        <div class="modal-body">
                            <form id="profileEditForm" class="profile-edit-form">
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="editFullName" class="form-label">Full Name *</label>
                                        <input type="text" id="editFullName" name="fullName" class="form-input" 
                                               value="${profile.fullName || ''}" required>
                                        <div class="form-error" id="editFullNameError"></div>
                                    </div>
                                </div>
                                
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="editDateOfBirth" class="form-label">Date of Birth *</label>
                                        <input type="date" id="editDateOfBirth" name="dateOfBirth" class="form-input" 
                                               value="${profile.dateOfBirth || ''}" required>
                                        <div class="form-error" id="editDateOfBirthError"></div>
                                    </div>
                                </div>
                                
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="editEducationDetails" class="form-label">Education Details *</label>
                                        <textarea id="editEducationDetails" name="educationDetails" class="form-textarea" 
                                                  rows="3" required>${profile.educationDetails || ''}</textarea>
                                        <div class="form-error" id="editEducationDetailsError"></div>
                                    </div>
                                </div>
                                
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="editCaste" class="form-label">Caste Category *</label>
                                        <select id="editCaste" name="caste" class="form-select" required>
                                            <option value="">Select Category</option>
                                            <option value="General" ${profile.caste === 'General' ? 'selected' : ''}>General</option>
                                            <option value="OBC" ${profile.caste === 'OBC' ? 'selected' : ''}>OBC (Other Backward Classes)</option>
                                            <option value="SC" ${profile.caste === 'SC' ? 'selected' : ''}>SC (Scheduled Caste)</option>
                                            <option value="ST" ${profile.caste === 'ST' ? 'selected' : ''}>ST (Scheduled Tribe)</option>
                                            <option value="EWS" ${profile.caste === 'EWS' ? 'selected' : ''}>EWS (Economically Weaker Section)</option>
                                        </select>
                                        <div class="form-error" id="editCasteError"></div>
                                    </div>
                                </div>
                                
                                <div class="form-row">
                                    <div class="form-group">
                                        <label for="editDomainOfInterest" class="form-label">Domain of Interest *</label>
                                        <select id="editDomainOfInterest" name="domainOfInterest" class="form-select" required>
                                            <option value="">Select Domain</option>
                                            <option value="engineering" ${profile.domainOfInterest === 'engineering' ? 'selected' : ''}>Engineering Services</option>
                                            <option value="medical" ${profile.domainOfInterest === 'medical' ? 'selected' : ''}>Medical Services</option>
                                            <option value="banking" ${profile.domainOfInterest === 'banking' ? 'selected' : ''}>Banking & Finance</option>
                                            <option value="railway" ${profile.domainOfInterest === 'railway' ? 'selected' : ''}>Railway Services</option>
                                            <option value="ssc" ${profile.domainOfInterest === 'ssc' ? 'selected' : ''}>Staff Selection Commission (SSC)</option>
                                            <option value="upsc" ${profile.domainOfInterest === 'upsc' ? 'selected' : ''}>Union Public Service Commission (UPSC)</option>
                                            <option value="defense" ${profile.domainOfInterest === 'defense' ? 'selected' : ''}>Defense Services</option>
                                            <option value="teaching" ${profile.domainOfInterest === 'teaching' ? 'selected' : ''}>Teaching & Education</option>
                                            <option value="police" ${profile.domainOfInterest === 'police' ? 'selected' : ''}>Police & Security</option>
                                            <option value="judicial" ${profile.domainOfInterest === 'judicial' ? 'selected' : ''}>Judicial Services</option>
                                        </select>
                                        <div class="form-error" id="editDomainOfInterestError"></div>
                                    </div>
                                </div>
                                
                                <div class="form-actions">
                                    <button type="button" class="btn btn-secondary" onclick="closeProfileEditModal()">
                                        Cancel
                                    </button>
                                    <button type="submit" class="btn btn-primary">
                                        <i class="fas fa-save" aria-hidden="true"></i>
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            `;
            
            // Remove existing modal if present
            const existingModal = document.getElementById('profileEditModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // Add modal to page
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            
            // Show modal
            const modal = document.getElementById('profileEditModal');
            modal.style.display = 'flex';
            
            // Setup form validation and submission
            this.setupProfileEditForm();
            
        } catch (error) {
            console.error('Error showing profile edit modal:', error);
            this.showErrorMessage('Failed to open profile editor');
        }
    }

    /**
     * Setup profile edit form validation and submission
     */
    setupProfileEditForm() {
        const form = document.getElementById('profileEditForm');
        if (!form) return;
        
        // Real-time validation
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => {
                this.validateProfileField(input);
            });
            
            input.addEventListener('input', () => {
                // Clear error on input
                const errorElement = document.getElementById(input.id + 'Error');
                if (errorElement) {
                    errorElement.textContent = '';
                    input.classList.remove('error');
                }
            });
        });
        
        // Form submission
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleProfileUpdate();
        });
    }

    /**
     * Validate individual profile field
     */
    validateProfileField(field) {
        const validationManager = new ValidationManager();
        const errorElement = document.getElementById(field.id + 'Error');
        
        let isValid = true;
        let errorMessage = '';
        
        switch (field.name) {
            case 'fullName':
                if (!validationManager.validateRequired(field.value)) {
                    isValid = false;
                    errorMessage = 'Full name is required';
                } else if (!validationManager.validateName(field.value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid name (2-50 characters, letters only)';
                }
                break;
                
            case 'dateOfBirth':
                if (!validationManager.validateRequired(field.value)) {
                    isValid = false;
                    errorMessage = 'Date of birth is required';
                } else if (!validationManager.validateDateOfBirth(field.value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid date (age must be between 16-65 years)';
                }
                break;
                
            case 'educationDetails':
                if (!validationManager.validateRequired(field.value)) {
                    isValid = false;
                    errorMessage = 'Education details are required';
                } else if (field.value.trim().length < 10) {
                    isValid = false;
                    errorMessage = 'Please provide more detailed education information';
                }
                break;
                
            case 'caste':
                if (!validationManager.validateRequired(field.value)) {
                    isValid = false;
                    errorMessage = 'Caste category is required';
                }
                break;
                
            case 'domainOfInterest':
                if (!validationManager.validateRequired(field.value)) {
                    isValid = false;
                    errorMessage = 'Domain of interest is required';
                }
                break;
        }
        
        // Update UI
        if (errorElement) {
            errorElement.textContent = errorMessage;
        }
        
        if (isValid) {
            field.classList.remove('error');
        } else {
            field.classList.add('error');
        }
        
        return isValid;
    }

    /**
     * Handle profile update submission
     */
    async handleProfileUpdate() {
        try {
            const form = document.getElementById('profileEditForm');
            const formData = new FormData(form);
            
            // Validate all fields
            const inputs = form.querySelectorAll('input, select, textarea');
            let isFormValid = true;
            
            inputs.forEach(input => {
                if (!this.validateProfileField(input)) {
                    isFormValid = false;
                }
            });
            
            if (!isFormValid) {
                this.showErrorMessage('Please fix the errors before saving');
                return;
            }
            
            // Prepare profile data
            const profileData = {
                fullName: formData.get('fullName').trim(),
                dateOfBirth: formData.get('dateOfBirth'),
                educationDetails: formData.get('educationDetails').trim(),
                caste: formData.get('caste'),
                domainOfInterest: formData.get('domainOfInterest')
            };
            
            // Show loading state
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            submitButton.disabled = true;
            
            // Update profile
            const updatedUser = this.dataManager.updateUserProfile(this.currentUser.id, profileData);
            
            if (updatedUser) {
                // Update current user data
                this.currentUser = updatedUser;
                
                // Update session
                this.authManager.updateCurrentUser(updatedUser);
                
                // Refresh dashboard
                this.renderUserDashboard();
                this.renderUserHeader();
                
                // Close modal
                this.closeProfileEditModal();
                
                // Show success message
                if (window.GovExamApp && window.GovExamApp.ui) {
                    window.GovExamApp.ui.showNotification('Profile updated successfully!', 'success');
                }
                
            } else {
                throw new Error('Failed to update profile');
            }
            
        } catch (error) {
            console.error('Error updating profile:', error);
            this.showErrorMessage('Failed to update profile: ' + error.message);
            
            // Reset button
            const submitButton = document.querySelector('#profileEditForm button[type="submit"]');
            if (submitButton) {
                submitButton.innerHTML = '<i class="fas fa-save"></i> Save Changes';
                submitButton.disabled = false;
            }
        }
    }

    /**
     * Close profile edit modal
     */
    closeProfileEditModal() {
        const modal = document.getElementById('profileEditModal');
        if (modal) {
            modal.style.display = 'none';
            modal.remove();
        }
    }

    /**
     * View profile details (read-only)
     */
    showProfileViewModal() {
        try {
            const profile = this.currentUser.profile;
            const completionPercentage = this.calculateProfileCompletion(profile);
            
            const modalHTML = `
                <div class="modal profile-view-modal" id="profileViewModal" role="dialog" aria-labelledby="profile-view-title" aria-hidden="false">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h2 id="profile-view-title" class="modal-title">
                                <i class="fas fa-user" aria-hidden="true"></i>
                                Profile Details
                            </h2>
                            <button class="modal-close" onclick="closeProfileViewModal()" aria-label="Close modal">
                                <i class="fas fa-times" aria-hidden="true"></i>
                            </button>
                        </div>
                        <div class="modal-body">
                            <div class="profile-view-content">
                                <div class="profile-completion-header">
                                    <div class="completion-circle-large">
                                        <span class="completion-percentage-large">${completionPercentage}%</span>
                                    </div>
                                    <div class="completion-info">
                                        <h3>Profile Completion</h3>
                                        <p>Your profile is ${completionPercentage}% complete</p>
                                    </div>
                                </div>
                                
                                <div class="profile-details-grid">
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Email Address</label>
                                        <div class="detail-value">${this.currentUser.email}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Full Name</label>
                                        <div class="detail-value">${profile.fullName || 'Not provided'}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Date of Birth</label>
                                        <div class="detail-value">${profile.dateOfBirth ? this.formatDate(profile.dateOfBirth) : 'Not provided'}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Education Details</label>
                                        <div class="detail-value">${profile.educationDetails || 'Not provided'}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Caste Category</label>
                                        <div class="detail-value">${profile.caste || 'Not provided'}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Domain of Interest</label>
                                        <div class="detail-value">${this.formatDomainOfInterest(profile.domainOfInterest)}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Account Created</label>
                                        <div class="detail-value">${this.formatDate(this.currentUser.createdAt)}</div>
                                    </div>
                                    
                                    <div class="profile-detail-item">
                                        <label class="detail-label">Last Updated</label>
                                        <div class="detail-value">${this.formatDate(this.currentUser.updatedAt)}</div>
                                    </div>
                                </div>
                                
                                <div class="profile-actions-footer">
                                    <button class="btn btn-primary" onclick="editProfileFromView()">
                                        <i class="fas fa-edit" aria-hidden="true"></i>
                                        Edit Profile
                                    </button>
                                    <button class="btn btn-outline" onclick="exportData()">
                                        <i class="fas fa-download" aria-hidden="true"></i>
                                        Export Data
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Remove existing modal if present
            const existingModal = document.getElementById('profileViewModal');
            if (existingModal) {
                existingModal.remove();
            }
            
            // Add modal to page
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            
            // Show modal
            const modal = document.getElementById('profileViewModal');
            modal.style.display = 'flex';
            
        } catch (error) {
            console.error('Error showing profile view modal:', error);
            this.showErrorMessage('Failed to open profile viewer');
        }
    }

    /**
     * Close profile view modal
     */
    closeProfileViewModal() {
        const modal = document.getElementById('profileViewModal');
        if (modal) {
            modal.style.display = 'none';
            modal.remove();
        }
    }
}

// Global functions for onclick handlers
function editProfile() {
    if (window.GovExamApp && window.GovExamApp.profileManager) {
        window.GovExamApp.profileManager.showEditProfileModal();
    } else {
        window.location.href = 'profile-setup.html';
    }
}

function viewProfile() {
    if (window.GovExamApp && window.GovExamApp.uiController) {
        window.GovExamApp.uiController.showProfileViewModal();
    }
}

function editProfileFromView() {
    // Close view modal and open edit modal
    if (window.GovExamApp && window.GovExamApp.profileManager) {
        window.GovExamApp.profileManager.showEditProfileModal();
    }
}

function closeProfileEditModal() {
    if (window.GovExamApp && window.GovExamApp.uiController) {
        window.GovExamApp.uiController.closeProfileEditModal();
    }
}

function closeProfileViewModal() {
    if (window.GovExamApp && window.GovExamApp.uiController) {
        window.GovExamApp.uiController.closeProfileViewModal();
    }
}

function exportData() {
    try {
        const authManager = new AuthenticationManager(new DataManager());
        const currentUser = authManager.getCurrentUser();
        
        if (!currentUser) {
            alert('Please log in to export data');
            return;
        }
        
        const dataManager = new DataManager();
        const exportData = dataManager.exportUserData(currentUser.id);
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `govexam-data-${currentUser.email}-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification('Data exported successfully!', 'success');
        }
        
    } catch (error) {
        console.error('Export error:', error);
        alert('Failed to export data. Please try again.');
    }
}

function viewExamDetails(examId) {
    // Store exam ID and redirect to details page
    sessionStorage.setItem('selectedExamId', examId);
    // For now, show notification (can be enhanced with modal or separate page)
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(`Viewing details for exam: ${examId}`, 'info');
    }
}

function applyForExam(examId) {
    // Store exam ID and redirect to application page
    sessionStorage.setItem('applyExamId', examId);
    // For now, show notification (can be enhanced with application form)
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(`Redirecting to application for exam: ${examId}`, 'info');
    }
}

function viewResult(examId) {
    // Store exam ID and redirect to result page
    sessionStorage.setItem('resultExamId', examId);
    // For now, show notification (can be enhanced with result display)
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(`Viewing result for exam: ${examId}`, 'info');
    }
}

function viewAllExams() {
    window.location.href = 'index.html';
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIController;
} else if (typeof window !== 'undefined') {
    window.UIController = UIController;
}