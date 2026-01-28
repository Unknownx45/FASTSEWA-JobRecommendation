/**
 * Main JavaScript file for Government Exam Information Website
 * Handles common functionality across all pages
 */

// Global application state
window.GovExamApp = {
    // Configuration
    config: {
        siteName: 'Government Exam Information',
        version: '1.0.0',
        storagePrefix: 'govexam_',
        apiEndpoint: null // Frontend-only app
    },
    
    // Current user session
    currentUser: null,
    
    // Utility functions
    utils: {},
    
    // Data management
    data: {},
    
    // UI components
    ui: {},
    
    // Event handlers
    events: {}
};

/**
 * Utility Functions
 */
GovExamApp.utils = {
    /**
     * Generate unique ID
     */
    generateId: function() {
        return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    },
    
    /**
     * Format date for display
     */
    formatDate: function(date, format = 'short') {
        if (!date) return '';
        
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';
        
        const options = {
            short: { year: 'numeric', month: 'short', day: 'numeric' },
            long: { year: 'numeric', month: 'long', day: 'numeric' },
            time: { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }
        };
        
        return d.toLocaleDateString('en-US', options[format] || options.short);
    },
    
    /**
     * Calculate days until date
     */
    daysUntil: function(date) {
        if (!date) return null;
        
        const target = new Date(date);
        const today = new Date();
        const diffTime = target - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays;
    },
    
    /**
     * Validate email format
     */
    validateEmail: function(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    
    /**
     * Validate password strength
     */
    validatePassword: function(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
        
        return {
            isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers,
            strength: this.calculatePasswordStrength(password),
            requirements: {
                minLength: password.length >= minLength,
                hasUpperCase,
                hasLowerCase,
                hasNumbers,
                hasSpecialChar
            }
        };
    },
    
    /**
     * Calculate password strength score
     */
    calculatePasswordStrength: function(password) {
        let score = 0;
        
        if (password.length >= 8) score += 1;
        if (password.length >= 12) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;
        
        if (score <= 2) return 'weak';
        if (score <= 4) return 'medium';
        return 'strong';
    },
    
    /**
     * Sanitize HTML input
     */
    sanitizeHtml: function(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    },
    
    /**
     * Debounce function calls
     */
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    /**
     * Show loading state
     */
    showLoading: function(element, text = 'Loading...') {
        if (element) {
            element.innerHTML = `
                <div class="loading-state">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>${text}</span>
                </div>
            `;
        }
    },
    
    /**
     * Show error state
     */
    showError: function(element, message = 'An error occurred') {
        if (element) {
            element.innerHTML = `
                <div class="error-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>${message}</span>
                </div>
            `;
        }
    }
};

/**
 * Data Management - Enhanced with DataManager integration
 */
GovExamApp.data = {
    // Initialize DataManager instance
    manager: null,
    
    /**
     * Initialize data manager
     */
    init: function() {
        if (typeof DataManager !== 'undefined') {
            this.manager = new DataManager();
        } else {
            console.warn('DataManager class not available, using fallback methods');
        }
    },
    
    /**
     * Get item from localStorage (legacy method for compatibility)
     */
    get: function(key) {
        if (this.manager) {
            return this.manager.getItem(key);
        }
        
        // Fallback to original implementation
        try {
            const item = localStorage.getItem(GovExamApp.config.storagePrefix + key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    },
    
    /**
     * Set item in localStorage (legacy method for compatibility)
     */
    set: function(key, value) {
        if (this.manager) {
            return this.manager.setItem(key, value);
        }
        
        // Fallback to original implementation
        try {
            localStorage.setItem(GovExamApp.config.storagePrefix + key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to localStorage:', error);
            return false;
        }
    },
    
    /**
     * Remove item from localStorage (legacy method for compatibility)
     */
    remove: function(key) {
        if (this.manager) {
            return this.manager.removeItem(key);
        }
        
        // Fallback to original implementation
        try {
            localStorage.removeItem(GovExamApp.config.storagePrefix + key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    },
    
    /**
     * Clear all app data from localStorage
     */
    clear: function() {
        if (this.manager) {
            return this.manager.clearAllData();
        }
        
        // Fallback to original implementation
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(GovExamApp.config.storagePrefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    },
    
    // Enhanced methods using DataManager
    
    /**
     * User management methods
     */
    users: {
        save: function(userData) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.saveUser(userData) : null;
        },
        
        get: function(userId) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getUser(userId) : null;
        },
        
        getByEmail: function(email) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getUserByEmail(email) : null;
        },
        
        getAll: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getAllUsers() : [];
        },
        
        updateProfile: function(userId, profileData) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.updateUserProfile(userId, profileData) : null;
        },
        
        delete: function(userId) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.deleteUser(userId) : false;
        },
        
        export: function(userId) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.exportUserData(userId) : null;
        }
    },
    
    /**
     * Exam management methods
     */
    exams: {
        save: function(examData) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.saveExam(examData) : null;
        },
        
        get: function(examId) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getExam(examId) : null;
        },
        
        getAll: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getAllExams() : [];
        },
        
        getByDomain: function(domain) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getExamsByDomain(domain) : [];
        },
        
        getUpcoming: function(limit = 10) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getUpcomingExams(limit) : [];
        },
        
        getRecentResults: function(limit = 10) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getRecentResults(limit) : [];
        },
        
        delete: function(examId) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.deleteExam(examId) : false;
        }
    },
    
    /**
     * Session management methods
     */
    session: {
        create: function(userId, userEmail, userRole) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.createSession(userId, userEmail, userRole) : false;
        },
        
        get: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getCurrentSession() : null;
        },
        
        updateActivity: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.updateSessionActivity() : false;
        },
        
        end: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.endSession() : false;
        }
    },
    
    /**
     * Admin methods
     */
    admin: {
        getTransactions: function(limit = 50) {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getAdminTransactions(limit) : [];
        },
        
        getSystemStats: function() {
            return GovExamApp.data.manager ? GovExamApp.data.manager.getSystemStats() : {};
        }
    }
};

/**
 * UI Helper Functions
 */
GovExamApp.ui = {
    /**
     * Show modal
     */
    showModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            
            // Focus first focusable element
            const focusable = modal.querySelector('button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (focusable) {
                focusable.focus();
            }
        }
    },
    
    /**
     * Hide modal
     */
    hideModal: function(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    },
    
    /**
     * Show notification
     */
    showNotification: function(message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        // Add to page
        let container = document.getElementById('notification-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'notification-container';
            container.className = 'notification-container';
            document.body.appendChild(container);
        }
        
        container.appendChild(notification);
        
        // Auto remove after duration
        if (duration > 0) {
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, duration);
        }
    },
    
    /**
     * Get notification icon based on type
     */
    getNotificationIcon: function(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || icons.info;
    },
    
    /**
     * Show form validation error
     */
    showFieldError: function(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(fieldId + '-error');
        
        if (field) {
            field.classList.add('error');
        }
        
        if (errorElement) {
            errorElement.textContent = message;
        }
    },
    
    /**
     * Clear form validation error
     */
    clearFieldError: function(fieldId) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(fieldId + '-error');
        
        if (field) {
            field.classList.remove('error');
        }
        
        if (errorElement) {
            errorElement.textContent = '';
        }
    },
    
    /**
     * Clear all form errors
     */
    clearFormErrors: function(formId) {
        const form = document.getElementById(formId);
        if (form) {
            const errorFields = form.querySelectorAll('.error');
            const errorMessages = form.querySelectorAll('.error-message');
            
            errorFields.forEach(field => field.classList.remove('error'));
            errorMessages.forEach(message => message.textContent = '');
        }
    }
};

/**
 * Navigation and Menu Handling
 */
GovExamApp.events = {
    /**
     * Initialize navigation
     */
    initNavigation: function() {
        // Mobile menu toggle
        const navToggle = document.getElementById('navToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', function() {
                const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isExpanded);
                navMenu.classList.toggle('active');
            });
        }
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(event) {
            if (navMenu && navToggle) {
                if (!navMenu.contains(event.target) && !navToggle.contains(event.target)) {
                    navMenu.classList.remove('active');
                    navToggle.setAttribute('aria-expanded', 'false');
                }
            }
        });
        
        // Close mobile menu on escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && navMenu && navMenu.classList.contains('active')) {
                navMenu.classList.remove('active');
                if (navToggle) {
                    navToggle.setAttribute('aria-expanded', 'false');
                    navToggle.focus();
                }
            }
        });
    },
    
    /**
     * Initialize modal handling
     */
    initModals: function() {
        // Close modal when clicking backdrop
        document.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                const modalId = event.target.id;
                GovExamApp.ui.hideModal(modalId);
            }
        });
        
        // Close modal on escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                const activeModal = document.querySelector('.modal.active');
                if (activeModal) {
                    GovExamApp.ui.hideModal(activeModal.id);
                }
            }
        });
    },
    
    /**
     * Initialize form validation
     */
    initFormValidation: function() {
        // Real-time email validation
        const emailInputs = document.querySelectorAll('input[type="email"]');
        emailInputs.forEach(input => {
            input.addEventListener('blur', function() {
                const email = this.value.trim();
                if (email && !GovExamApp.utils.validateEmail(email)) {
                    GovExamApp.ui.showFieldError(this.id, 'Please enter a valid email address');
                } else {
                    GovExamApp.ui.clearFieldError(this.id);
                }
            });
        });
        
        // Password strength indicator
        const passwordInputs = document.querySelectorAll('input[type="password"]');
        passwordInputs.forEach(input => {
            if (input.name === 'password') {
                input.addEventListener('input', function() {
                    const validation = GovExamApp.utils.validatePassword(this.value);
                    const strengthElement = document.getElementById('passwordStrength');
                    const strengthFill = document.getElementById('strengthFill');
                    const strengthText = document.getElementById('strengthText');
                    
                    if (strengthElement && strengthFill && strengthText) {
                        const strengthColors = {
                            weak: '#ef4444',
                            medium: '#f59e0b',
                            strong: '#10b981'
                        };
                        
                        const strengthWidths = {
                            weak: '33%',
                            medium: '66%',
                            strong: '100%'
                        };
                        
                        strengthFill.style.width = strengthWidths[validation.strength];
                        strengthFill.style.backgroundColor = strengthColors[validation.strength];
                        strengthText.textContent = `Password strength: ${validation.strength}`;
                    }
                });
            }
        });
    }
};

/**
 * Authentication Helper Functions - Enhanced with DataManager
 */
GovExamApp.auth = {
    /**
     * Check if user is logged in
     */
    isLoggedIn: function() {
        const session = GovExamApp.data.session.get();
        return session && session.isActive && session.userId;
    },
    
    /**
     * Get current user
     */
    getCurrentUser: function() {
        if (!this.isLoggedIn()) return null;
        
        const session = GovExamApp.data.session.get();
        if (!session) return null;
        
        return GovExamApp.data.users.get(session.userId);
    },
    
    /**
     * Check if current user is admin
     */
    isAdmin: function() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    },
    
    /**
     * Login user with enhanced validation
     */
    login: function(email, password) {
        try {
            if (!email || !password) {
                throw new Error('Email and password are required');
            }
            
            // Get user by email
            const user = GovExamApp.data.users.getByEmail(email);
            if (!user) {
                throw new Error('Invalid email or password');
            }
            
            // Verify password (in real app, compare hashed passwords)
            const hashedPassword = GovExamApp.data.manager.hashPassword(password);
            if (user.password !== hashedPassword) {
                throw new Error('Invalid email or password');
            }
            
            // Create session
            const sessionCreated = GovExamApp.data.session.create(user.id, user.email, user.role);
            if (!sessionCreated) {
                throw new Error('Failed to create session');
            }
            
            // Update current user
            GovExamApp.currentUser = user;
            
            return {
                success: true,
                user: user,
                redirectTo: user.role === 'admin' ? 'admin.html' : 'dashboard.html'
            };
            
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * Register new user with enhanced validation
     */
    register: function(userData) {
        try {
            // Validate required fields
            if (!userData.email || !userData.password) {
                throw new Error('Email and password are required');
            }
            
            // Set default role if not provided
            if (!userData.role) {
                userData.role = 'user';
            }
            
            // Save user (DataManager handles validation and duplicate checking)
            const savedUser = GovExamApp.data.users.save(userData);
            if (!savedUser) {
                throw new Error('Failed to create user account');
            }
            
            return {
                success: true,
                user: savedUser,
                message: 'Account created successfully'
            };
            
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * Logout user
     */
    logout: function() {
        try {
            // End session
            GovExamApp.data.session.end();
            
            // Clear current user
            GovExamApp.currentUser = null;
            
            // Redirect to home page
            window.location.href = 'index.html';
            
        } catch (error) {
            console.error('Logout error:', error);
            // Force redirect even if logout fails
            window.location.href = 'index.html';
        }
    },
    
    /**
     * Update user profile
     */
    updateProfile: function(profileData) {
        try {
            const currentUser = this.getCurrentUser();
            if (!currentUser) {
                throw new Error('User not logged in');
            }
            
            const updatedUser = GovExamApp.data.users.updateProfile(currentUser.id, profileData);
            if (!updatedUser) {
                throw new Error('Failed to update profile');
            }
            
            // Update current user reference
            GovExamApp.currentUser = updatedUser;
            
            return {
                success: true,
                user: updatedUser,
                message: 'Profile updated successfully'
            };
            
        } catch (error) {
            console.error('Profile update error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    /**
     * Redirect to login if not authenticated
     */
    requireAuth: function() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        
        // Update session activity
        GovExamApp.data.session.updateActivity();
        return true;
    },
    
    /**
     * Redirect to admin page if not admin
     */
    requireAdmin: function() {
        if (!this.requireAuth()) {
            return false;
        }
        
        if (!this.isAdmin()) {
            window.location.href = 'dashboard.html';
            return false;
        }
        
        return true;
    },
    
    /**
     * Check if profile is complete
     */
    isProfileComplete: function() {
        const user = this.getCurrentUser();
        return user && user.isProfileComplete;
    },
    
    /**
     * Redirect to profile setup if incomplete
     */
    requireCompleteProfile: function() {
        if (!this.requireAuth()) {
            return false;
        }
        
        if (!this.isProfileComplete()) {
            window.location.href = 'profile-setup.html';
            return false;
        }
        
        return true;
    }
};

/**
 * Initialize Application
 */
function initializeApp() {
    // Initialize DataManager
    GovExamApp.data.init();
    
    // Initialize event handlers
    GovExamApp.events.initNavigation();
    GovExamApp.events.initModals();
    GovExamApp.events.initFormValidation();
    
    // Set current user
    GovExamApp.currentUser = GovExamApp.auth.getCurrentUser();
    
    // Initialize page-specific functionality
    const page = document.body.className;
    
    if (page.includes('dashboard-body') && !GovExamApp.auth.requireAuth()) {
        return;
    }
    
    if (page.includes('admin-body') && !GovExamApp.auth.requireAdmin()) {
        return;
    }
    
    // Initialize landing page enhancements
    initializeLandingPage();
    
    // Add notification container styles if not exists
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1070;
                max-width: 400px;
            }
            
            .notification {
                background: white;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                margin-bottom: 10px;
                border-left: 4px solid;
                animation: slideIn 0.3s ease-out;
            }
            
            .notification-success { border-left-color: #10b981; }
            .notification-error { border-left-color: #ef4444; }
            .notification-warning { border-left-color: #f59e0b; }
            .notification-info { border-left-color: #3b82f6; }
            
            .notification-content {
                display: flex;
                align-items: center;
                padding: 16px;
                gap: 12px;
            }
            
            .notification-close {
                background: none;
                border: none;
                color: #6b7280;
                cursor: pointer;
                margin-left: auto;
                padding: 4px;
                border-radius: 4px;
            }
            
            .notification-close:hover {
                background-color: #f3f4f6;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @media (max-width: 480px) {
                .notification-container {
                    left: 10px;
                    right: 10px;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(styles);
    }
}

/**
 * Initialize landing page specific functionality
 */
function initializeLandingPage() {
    // Add deadline urgency indicators to exam cards
    const examInfoElements = document.querySelectorAll('.exam-info');
    
    examInfoElements.forEach(examInfo => {
        const text = examInfo.textContent.toLowerCase();
        
        // Check if this is a deadline info element
        if (text.includes('deadline') || text.includes('application')) {
            // Extract date if possible and add urgency class
            const dateMatch = text.match(/(\w+\s+\d{1,2},\s+\d{4})/);
            if (dateMatch) {
                const deadlineDate = new Date(dateMatch[1]);
                const daysUntil = GovExamApp.utils.daysUntil(deadlineDate);
                
                if (daysUntil <= 7 && daysUntil >= 0) {
                    examInfo.classList.add('urgent');
                } else if (daysUntil <= 30 && daysUntil > 7) {
                    examInfo.classList.add('soon');
                }
            }
        }
    });
    
    // Add smooth scrolling for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Global Functions (for onclick handlers)
 */
function logout() {
    GovExamApp.auth.logout();
}

function showModal(modalId) {
    GovExamApp.ui.showModal(modalId);
}

function hideModal(modalId) {
    GovExamApp.ui.hideModal(modalId);
}

function viewExamDetails(examId) {
    // Show exam details modal or navigate to details page
    GovExamApp.ui.showNotification(`Viewing details for exam: ${examId}`, 'info');
    // In a real implementation, this would show detailed exam information
}

function viewResult(resultId) {
    // Show result details modal or navigate to results page
    GovExamApp.ui.showNotification(`Viewing result for: ${resultId}`, 'info');
    // In a real implementation, this would show detailed result information
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeApp);

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (!document.hidden && GovExamApp.auth.isLoggedIn()) {
        // Refresh user data when page becomes visible
        GovExamApp.currentUser = GovExamApp.auth.getCurrentUser();
    }
});

// Export for use in other modules
window.GovExamApp = GovExamApp;