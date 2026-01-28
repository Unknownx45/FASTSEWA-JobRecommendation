/**
 * AdminController Class for Government Exam Information Website
 * Handles admin dashboard functionality including user management and exam management
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
 */

class AdminController {
    constructor(dataManager, authManager) {
        this.dataManager = dataManager;
        this.authManager = authManager;
        this.currentAdmin = null;
        this.currentView = 'dashboard';
        
        this.init();
    }

    /**
     * Initialize Admin Controller
     */
    init() {
        // Check if user is authenticated and has admin role
        this.currentAdmin = this.authManager.getCurrentUser();
        
        if (!this.currentAdmin) {
            window.location.href = 'login.html';
            return;
        }
        
        if (!this.authManager.hasAdminRole()) {
            alert('Access denied. Admin privileges required.');
            window.location.href = 'dashboard.html';
            return;
        }
        
        this.setupEventListeners();
        this.loadAdminDashboard();
    }

    /**
     * Setup event listeners for admin interface
     */
    setupEventListeners() {
        // Navigation menu
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-admin-nav]')) {
                e.preventDefault();
                const view = e.target.dataset.adminNav;
                this.switchView(view);
            }
        });

        // User management actions
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="delete-user"]')) {
                e.preventDefault();
                const userId = e.target.dataset.userId;
                this.deleteUser(userId);
            }
            
            if (e.target.matches('[data-action="view-user"]')) {
                e.preventDefault();
                const userId = e.target.dataset.userId;
                this.viewUserDetails(userId);
            }
        });

        // Exam management actions
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="add-exam"]')) {
                e.preventDefault();
                this.showAddExamModal();
            }
            
            if (e.target.matches('[data-action="edit-exam"]')) {
                e.preventDefault();
                const examId = e.target.dataset.examId;
                this.showEditExamModal(examId);
            }
            
            if (e.target.matches('[data-action="delete-exam"]')) {
                e.preventDefault();
                const examId = e.target.dataset.examId;
                this.deleteExam(examId);
            }
            
            if (e.target.matches('[data-action="save-exam"]')) {
                e.preventDefault();
                this.saveExam();
            }
            
            if (e.target.matches('[data-action="cancel-exam"]')) {
                e.preventDefault();
                this.closeExamModal();
            }
        });

        // Modal close handlers
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="close-modal"]')) {
                e.preventDefault();
                this.closeModal();
            }
        });

        // Search functionality
        document.addEventListener('input', (e) => {
            if (e.target.matches('#userSearch')) {
                this.searchUsers(e.target.value);
            }
            
            if (e.target.matches('#examSearch')) {
                this.searchExams(e.target.value);
            }
        });
    }

    /**
     * Load admin dashboard
     */
    loadAdminDashboard() {
        this.renderAdminHeader();
        this.renderAdminNavigation();
        this.switchView('dashboard');
    }

    /**
     * Render admin header
     */
    renderAdminHeader() {
        const headerContainer = document.getElementById('adminHeader');
        if (!headerContainer) return;

        headerContainer.innerHTML = `
            <div class="admin-header">
                <div class="admin-brand">
                    <i class="fas fa-shield-alt" aria-hidden="true"></i>
                    <span>Admin Dashboard</span>
                </div>
                <div class="admin-user">
                    <span class="admin-welcome">Welcome, ${this.currentAdmin.profile?.fullName || 'Admin'}</span>
                    <button class="btn btn-outline btn-sm" onclick="logout()">
                        <i class="fas fa-sign-out-alt" aria-hidden="true"></i>
                        Logout
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * Render admin navigation
     */
    renderAdminNavigation() {
        const navContainer = document.getElementById('adminNavigation');
        if (!navContainer) return;

        navContainer.innerHTML = `
            <nav class="admin-nav">
                <ul class="admin-nav-list">
                    <li class="admin-nav-item">
                        <a href="#" class="admin-nav-link active" data-admin-nav="dashboard">
                            <i class="fas fa-tachometer-alt" aria-hidden="true"></i>
                            Dashboard
                        </a>
                    </li>
                    <li class="admin-nav-item">
                        <a href="#" class="admin-nav-link" data-admin-nav="users">
                            <i class="fas fa-users" aria-hidden="true"></i>
                            User Management
                        </a>
                    </li>
                    <li class="admin-nav-item">
                        <a href="#" class="admin-nav-link" data-admin-nav="exams">
                            <i class="fas fa-graduation-cap" aria-hidden="true"></i>
                            Exam Management
                        </a>
                    </li>
                    <li class="admin-nav-item">
                        <a href="#" class="admin-nav-link" data-admin-nav="transactions">
                            <i class="fas fa-history" aria-hidden="true"></i>
                            Activity Log
                        </a>
                    </li>
                    <li class="admin-nav-item">
                        <a href="#" class="admin-nav-link" data-admin-nav="settings">
                            <i class="fas fa-cog" aria-hidden="true"></i>
                            Settings
                        </a>
                    </li>
                </ul>
            </nav>
        `;
    }

    /**
     * Switch between admin views
     */
    switchView(view) {
        // Update navigation active state
        document.querySelectorAll('.admin-nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-admin-nav="${view}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Update current view
        this.currentView = view;

        // Render appropriate content
        switch (view) {
            case 'dashboard':
                this.renderDashboardOverview();
                break;
            case 'users':
                this.renderUserManagement();
                break;
            case 'exams':
                this.renderExamManagement();
                break;
            case 'transactions':
                this.renderActivityLog();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    /**
     * Render dashboard overview
     */
    renderDashboardOverview() {
        const contentContainer = document.getElementById('adminContent');
        if (!contentContainer) return;

        try {
            const stats = this.dataManager.getSystemStats();
            const recentTransactions = this.dataManager.getAdminTransactions(5);
            const allUsers = this.dataManager.getAllUsers();
            const allExams = this.dataManager.getAllExams();

            contentContainer.innerHTML = `
                <div class="admin-dashboard">
                    <div class="dashboard-header">
                        <h1 class="dashboard-title">Dashboard Overview</h1>
                        <p class="dashboard-subtitle">System statistics and recent activity</p>
                    </div>

                    <div class="stats-grid">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-users" aria-hidden="true"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number">${stats.totalUsers}</div>
                                <div class="stat-label">Total Users</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-graduation-cap" aria-hidden="true"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number">${stats.totalExams}</div>
                                <div class="stat-label">Total Exams</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-check-circle" aria-hidden="true"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number">${stats.activeExams}</div>
                                <div class="stat-label">Active Exams</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-clock" aria-hidden="true"></i>
                            </div>
                            <div class="stat-content">
                                <div class="stat-number">${recentTransactions.length}</div>
                                <div class="stat-label">Recent Activities</div>
                            </div>
                        </div>
                    </div>

                    <div class="dashboard-content">
                        <div class="dashboard-section">
                            <h2 class="section-title">Recent Activity</h2>
                            <div class="activity-list">
                                ${recentTransactions.length > 0 ? 
                                    recentTransactions.map(transaction => this.createActivityItem(transaction)).join('') :
                                    '<p class="empty-message">No recent activity</p>'
                                }
                            </div>
                        </div>

                        <div class="dashboard-section">
                            <h2 class="section-title">Quick Actions</h2>
                            <div class="quick-actions">
                                <button class="btn btn-primary" data-admin-nav="exams">
                                    <i class="fas fa-plus" aria-hidden="true"></i>
                                    Add New Exam
                                </button>
                                <button class="btn btn-outline" data-admin-nav="users">
                                    <i class="fas fa-users" aria-hidden="true"></i>
                                    Manage Users
                                </button>
                                <button class="btn btn-outline" data-admin-nav="transactions">
                                    <i class="fas fa-history" aria-hidden="true"></i>
                                    View Activity Log
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error rendering dashboard overview:', error);
            contentContainer.innerHTML = this.createErrorState('Failed to load dashboard overview');
        }
    }

    /**
     * Render user management interface
     */
    renderUserManagement() {
        const contentContainer = document.getElementById('adminContent');
        if (!contentContainer) return;

        try {
            const users = this.dataManager.getAllUsers();

            contentContainer.innerHTML = `
                <div class="admin-users">
                    <div class="section-header">
                        <h1 class="section-title">User Management</h1>
                        <p class="section-subtitle">Manage registered users and their accounts</p>
                    </div>

                    <div class="users-controls">
                        <div class="search-container">
                            <input type="text" id="userSearch" class="search-input" placeholder="Search users by name or email...">
                            <i class="fas fa-search search-icon" aria-hidden="true"></i>
                        </div>
                        <div class="users-stats">
                            <span class="stat-item">Total Users: <strong>${users.length}</strong></span>
                            <span class="stat-item">Active: <strong>${users.filter(u => u.isActive !== false).length}</strong></span>
                        </div>
                    </div>

                    <div class="users-table-container">
                        <table class="users-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Domain</th>
                                    <th>Joined</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="usersTableBody">
                                ${users.map(user => this.createUserRow(user)).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error rendering user management:', error);
            contentContainer.innerHTML = this.createErrorState('Failed to load user management');
        }
    }

    /**
     * Render exam management interface
     */
    renderExamManagement() {
        const contentContainer = document.getElementById('adminContent');
        if (!contentContainer) return;

        try {
            const exams = this.dataManager.getAllExams();

            contentContainer.innerHTML = `
                <div class="admin-exams">
                    <div class="section-header">
                        <h1 class="section-title">Exam Management</h1>
                        <p class="section-subtitle">Add, edit, and manage government exam information</p>
                    </div>

                    <div class="exams-controls">
                        <div class="search-container">
                            <input type="text" id="examSearch" class="search-input" placeholder="Search exams by title or domain...">
                            <i class="fas fa-search search-icon" aria-hidden="true"></i>
                        </div>
                        <button class="btn btn-primary" data-action="add-exam">
                            <i class="fas fa-plus" aria-hidden="true"></i>
                            Add New Exam
                        </button>
                    </div>

                    <div class="exams-grid" id="examsGrid">
                        ${exams.map(exam => this.createExamCard(exam)).join('')}
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error rendering exam management:', error);
            contentContainer.innerHTML = this.createErrorState('Failed to load exam management');
        }
    }

    /**
     * Render activity log
     */
    renderActivityLog() {
        const contentContainer = document.getElementById('adminContent');
        if (!contentContainer) return;

        try {
            const transactions = this.dataManager.getAdminTransactions(50);

            contentContainer.innerHTML = `
                <div class="admin-activity">
                    <div class="section-header">
                        <h1 class="section-title">Activity Log</h1>
                        <p class="section-subtitle">System activity and transaction history</p>
                    </div>

                    <div class="activity-container">
                        ${transactions.length > 0 ? 
                            transactions.map(transaction => this.createActivityItem(transaction, true)).join('') :
                            '<p class="empty-message">No activity recorded</p>'
                        }
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Error rendering activity log:', error);
            contentContainer.innerHTML = this.createErrorState('Failed to load activity log');
        }
    }

    /**
     * Render settings interface
     */
    renderSettings() {
        const contentContainer = document.getElementById('adminContent');
        if (!contentContainer) return;

        contentContainer.innerHTML = `
            <div class="admin-settings">
                <div class="section-header">
                    <h1 class="section-title">System Settings</h1>
                    <p class="section-subtitle">Configure system preferences and maintenance</p>
                </div>

                <div class="settings-grid">
                    <div class="settings-card">
                        <h3 class="settings-title">Data Management</h3>
                        <p class="settings-description">Manage system data and storage</p>
                        <div class="settings-actions">
                            <button class="btn btn-outline" onclick="exportAllData()">
                                <i class="fas fa-download" aria-hidden="true"></i>
                                Export Data
                            </button>
                            <button class="btn btn-error" onclick="clearSystemData()">
                                <i class="fas fa-trash" aria-hidden="true"></i>
                                Clear All Data
                            </button>
                        </div>
                    </div>

                    <div class="settings-card">
                        <h3 class="settings-title">System Information</h3>
                        <p class="settings-description">View system status and information</p>
                        <div class="system-info">
                            <div class="info-item">
                                <span class="info-label">Storage Used:</span>
                                <span class="info-value">${this.getStorageUsage()}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Last Updated:</span>
                                <span class="info-value">${this.formatDate(new Date().toISOString())}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ==================== HELPER METHODS ====================

    /**
     * Create activity item HTML
     */
    createActivityItem(transaction, detailed = false) {
        const actionIcons = {
            'login': 'fas fa-sign-in-alt',
            'logout': 'fas fa-sign-out-alt',
            'user_save': 'fas fa-user-plus',
            'user_delete': 'fas fa-user-minus',
            'exam_save': 'fas fa-plus-circle',
            'exam_delete': 'fas fa-minus-circle',
            'profile_update': 'fas fa-user-edit',
            'data_export': 'fas fa-download'
        };

        const icon = actionIcons[transaction.action] || 'fas fa-info-circle';
        
        return `
            <div class="activity-item">
                <div class="activity-icon">
                    <i class="${icon}" aria-hidden="true"></i>
                </div>
                <div class="activity-content">
                    <div class="activity-action">${this.formatActionName(transaction.action)}</div>
                    <div class="activity-details">
                        ${transaction.entityName || transaction.entityId}
                        ${detailed ? `<span class="activity-id">(${transaction.entityId})</span>` : ''}
                    </div>
                    <div class="activity-time">${this.formatDate(transaction.timestamp)}</div>
                </div>
            </div>
        `;
    }

    /**
     * Create user row HTML
     */
    createUserRow(user) {
        return `
            <tr class="user-row">
                <td class="user-name">
                    <div class="user-avatar">
                        <i class="fas fa-user" aria-hidden="true"></i>
                    </div>
                    <span>${user.profile?.fullName || 'N/A'}</span>
                </td>
                <td class="user-email">${user.email}</td>
                <td class="user-role">
                    <span class="role-badge role-${user.role}">${user.role}</span>
                </td>
                <td class="user-domain">${this.formatDomain(user.profile?.domainOfInterest)}</td>
                <td class="user-joined">${this.formatDate(user.createdAt)}</td>
                <td class="user-actions">
                    <button class="btn btn-sm btn-outline" data-action="view-user" data-user-id="${user.id}">
                        <i class="fas fa-eye" aria-hidden="true"></i>
                    </button>
                    ${user.role !== 'admin' ? 
                        `<button class="btn btn-sm btn-error" data-action="delete-user" data-user-id="${user.id}">
                            <i class="fas fa-trash" aria-hidden="true"></i>
                        </button>` : ''
                    }
                </td>
            </tr>
        `;
    }

    /**
     * Create exam card HTML
     */
    createExamCard(exam) {
        const daysUntilDeadline = this.calculateDaysUntil(exam.applicationDeadline);
        const urgencyClass = daysUntilDeadline <= 7 ? 'urgent' : daysUntilDeadline <= 30 ? 'soon' : '';

        return `
            <div class="admin-exam-card ${urgencyClass}">
                <div class="exam-header">
                    <h3 class="exam-title">${exam.title}</h3>
                    <div class="exam-domain">${exam.domain}</div>
                </div>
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
                    </div>
                </div>
                <div class="exam-actions">
                    <button class="btn btn-sm btn-primary" data-action="edit-exam" data-exam-id="${exam.id}">
                        <i class="fas fa-edit" aria-hidden="true"></i>
                        Edit
                    </button>
                    <button class="btn btn-sm btn-error" data-action="delete-exam" data-exam-id="${exam.id}">
                        <i class="fas fa-trash" aria-hidden="true"></i>
                        Delete
                    </button>
                </div>
            </div>
        `;
    }

    // ==================== ACTION METHODS ====================

    /**
     * Delete user
     */
    deleteUser(userId) {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return;
        }

        try {
            const success = this.dataManager.deleteUser(userId);
            if (success) {
                this.showNotification('User deleted successfully', 'success');
                this.renderUserManagement(); // Refresh the view
            } else {
                this.showNotification('Failed to delete user', 'error');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            this.showNotification('Error deleting user: ' + error.message, 'error');
        }
    }

    /**
     * View user details
     */
    viewUserDetails(userId) {
        try {
            const user = this.dataManager.getUser(userId);
            if (!user) {
                this.showNotification('User not found', 'error');
                return;
            }

            // Create and show user details modal
            const modal = this.createUserDetailsModal(user);
            document.body.appendChild(modal);
            modal.style.display = 'flex';

        } catch (error) {
            console.error('Error viewing user details:', error);
            this.showNotification('Error loading user details', 'error');
        }
    }

    /**
     * Delete exam
     */
    deleteExam(examId) {
        if (!confirm('Are you sure you want to delete this exam? This action cannot be undone.')) {
            return;
        }

        try {
            const success = this.dataManager.deleteExam(examId);
            if (success) {
                this.showNotification('Exam deleted successfully', 'success');
                this.renderExamManagement(); // Refresh the view
            } else {
                this.showNotification('Failed to delete exam', 'error');
            }
        } catch (error) {
            console.error('Error deleting exam:', error);
            this.showNotification('Error deleting exam: ' + error.message, 'error');
        }
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Format action name for display
     */
    formatActionName(action) {
        const actionNames = {
            'login': 'User Login',
            'logout': 'User Logout',
            'user_save': 'User Created',
            'user_delete': 'User Deleted',
            'exam_save': 'Exam Created/Updated',
            'exam_delete': 'Exam Deleted',
            'profile_update': 'Profile Updated',
            'data_export': 'Data Exported'
        };
        
        return actionNames[action] || action;
    }

    /**
     * Format domain for display
     */
    formatDomain(domain) {
        if (!domain) return 'N/A';
        
        const domainMap = {
            'engineering': 'Engineering',
            'medical': 'Medical',
            'banking': 'Banking',
            'railway': 'Railway',
            'ssc': 'SSC',
            'upsc': 'UPSC',
            'defense': 'Defense',
            'teaching': 'Teaching',
            'police': 'Police',
            'judicial': 'Judicial'
        };
        
        return domainMap[domain] || domain;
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
        if (!dateString) return 'N/A';
        
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return dateString;
        }
    }

    /**
     * Get storage usage information
     */
    getStorageUsage() {
        try {
            let totalSize = 0;
            for (let key in localStorage) {
                if (key.startsWith('govexam_')) {
                    totalSize += localStorage[key].length;
                }
            }
            
            const sizeInKB = (totalSize / 1024).toFixed(2);
            return `${sizeInKB} KB`;
        } catch (error) {
            return 'Unknown';
        }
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
     * Show notification
     */
    showNotification(message, type = 'info') {
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, type);
        } else {
            alert(message);
        }
    }

    /**
     * Search users
     */
    searchUsers(query) {
        const users = this.dataManager.getAllUsers();
        const filteredUsers = users.filter(user => 
            user.email.toLowerCase().includes(query.toLowerCase()) ||
            (user.profile?.fullName && user.profile.fullName.toLowerCase().includes(query.toLowerCase()))
        );
        
        const tbody = document.getElementById('usersTableBody');
        if (tbody) {
            tbody.innerHTML = filteredUsers.map(user => this.createUserRow(user)).join('');
        }
    }

    /**
     * Search exams
     */
    searchExams(query) {
        const exams = this.dataManager.getAllExams();
        const filteredExams = exams.filter(exam => 
            exam.title.toLowerCase().includes(query.toLowerCase()) ||
            exam.domain.toLowerCase().includes(query.toLowerCase())
        );
        
        const grid = document.getElementById('examsGrid');
        if (grid) {
            grid.innerHTML = filteredExams.map(exam => this.createExamCard(exam)).join('');
        }
    }
}

// Global functions for admin actions
function logout() {
    if (window.GovExamApp && window.GovExamApp.authManager) {
        window.GovExamApp.authManager.logout();
        window.location.href = 'login.html';
    }
}

function exportAllData() {
    try {
        const dataManager = new DataManager();
        const allData = {
            users: dataManager.getAllUsers(),
            exams: dataManager.getAllExams(),
            transactions: dataManager.getAdminTransactions(1000),
            stats: dataManager.getSystemStats(),
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(allData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `govexam-admin-export-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification('Data exported successfully!', 'success');
        }
        
    } catch (error) {
        console.error('Export error:', error);
        alert('Failed to export data. Please try again.');
    }
}

function clearSystemData() {
    if (!confirm('Are you sure you want to clear ALL system data? This action cannot be undone!')) {
        return;
    }
    
    if (!confirm('This will delete all users, exams, and activity logs. Are you absolutely sure?')) {
        return;
    }
    
    try {
        const dataManager = new DataManager();
        dataManager.clearAllData();
        
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification('All data cleared successfully!', 'success');
        }
        
        // Redirect to login after clearing data
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        
    } catch (error) {
        console.error('Clear data error:', error);
        alert('Failed to clear data. Please try again.');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdminController;
} else if (typeof window !== 'undefined') {
    window.AdminController = AdminController;
}