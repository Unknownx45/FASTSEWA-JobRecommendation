/**
 * AdminController Class for Government Exam Information Website
 * Handles admin dashboard functionality, user management, and exam management
 * Requirements: 5.1, 5.2, 5.3, 5.5
 */

class AdminController {
    constructor(dataManager, authManager) {
        this.dataManager = dataManager;
        this.authManager = authManager;
        this.currentAdmin = null;
        this.currentSection = 'dashboard';
        this.charts = {};
        
        // Initialize controller
        this.init();
    }

    /**
     * Initialize Admin Controller
     */
    init() {
        try {
            // Check admin authentication
            this.currentAdmin = this.authManager.getCurrentUser();
            if (!this.currentAdmin || this.currentAdmin.role !== 'admin') {
                window.location.href = 'login.html';
                return;
            }
            
            // Initialize admin dashboard
            this.initializeAdminDashboard();
            
        } catch (error) {
            console.error('Failed to initialize admin dashboard:', error);
            this.showErrorMessage('Failed to initialize admin dashboard');
    