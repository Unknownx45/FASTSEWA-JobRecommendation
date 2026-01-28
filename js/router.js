/**
 * Simple Router for Government Exam Information Website
 * Handles client-side routing and navigation
 * Requirements: 2.5, 3.1, 3.5
 */

class Router {
    constructor() {
        this.routes = new Map();
        this.currentRoute = null;
        this.authManager = null;
        
        this.init();
    }

    /**
     * Initialize router
     */
    init() {
        // Set up route definitions
        this.setupRoutes();
        
        // Handle browser navigation
        window.addEventListener('popstate', (event) => {
            this.handleRouteChange();
        });

        // Handle initial page load
        this.handleRouteChange();
    }

    /**
     * Setup route definitions
     */
    setupRoutes() {
        this.routes.set('/', {
            page: 'index.html',
            title: 'Government Exam Information',
            requiresAuth: false,
            requiresAdmin: false
        });

        this.routes.set('/login', {
            page: 'login.html',
            title: 'Login - Government Exam Information',
            requiresAuth: false,
            requiresAdmin: false,
            redirectIfAuthenticated: true
        });

        this.routes.set('/signup', {
            page: 'signup.html',
            title: 'Sign Up - Government Exam Information',
            requiresAuth: false,
            requiresAdmin: false,
            redirectIfAuthenticated: true
        });

        this.routes.set('/dashboard', {
            page: 'dashboard.html',
            title: 'Dashboard - Government Exam Information',
            requiresAuth: true,
            requiresAdmin: false
        });

        this.routes.set('/profile-setup', {
            page: 'profile-setup.html',
            title: 'Profile Setup - Government Exam Information',
            requiresAuth: true,
            requiresAdmin: false
        });

        this.routes.set('/admin', {
            page: 'admin.html',
            title: 'Admin Dashboard - Government Exam Information',
            requiresAuth: true,
            requiresAdmin: true
        });
    }

    /**
     * Set authentication manager
     */
    setAuthManager(authManager) {
        this.authManager = authManager;
    }

    /**
     * Navigate to a route
     */
    navigate(path, replace = false) {
        const route = this.routes.get(path);
        
        if (!route) {
            this.handleNotFound();
            return;
        }

        // Check authentication requirements
        if (!this.checkRouteAccess(route)) {
            return;
        }

        // Update browser history
        if (replace) {
            window.history.replaceState({ path }, route.title, path);
        } else {
            window.history.pushState({ path }, route.title, path);
        }

        // Navigate to the page
        this.loadRoute(route, path);
    }

    /**
     * Handle route changes
     */
    handleRouteChange() {
        const path = this.getCurrentPath();
        const route = this.routes.get(path);

        if (!route) {
            this.handleNotFound();
            return;
        }

        // Check authentication requirements
        if (!this.checkRouteAccess(route)) {
            return;
        }

        this.loadRoute(route, path);
    }

    /**
     * Get current path
     */
    getCurrentPath() {
        const path = window.location.pathname;
        
        // Map file paths to route paths
        if (path.endsWith('index.html') || path === '/') {
            return '/';
        } else if (path.endsWith('login.html')) {
            return '/login';
        } else if (path.endsWith('signup.html')) {
            return '/signup';
        } else if (path.endsWith('dashboard.html')) {
            return '/dashboard';
        } else if (path.endsWith('profile-setup.html')) {
            return '/profile-setup';
        } else if (path.endsWith('admin.html')) {
            return '/admin';
        }
        
        return path;
    }

    /**
     * Check if user can access route
     */
    checkRouteAccess(route) {
        if (!this.authManager) {
            return true; // Allow access if no auth manager
        }

        const isAuthenticated = this.authManager.isAuthenticated();
        const isAdmin = this.authManager.hasAdminRole();

        // Redirect authenticated users away from login/signup pages
        if (route.redirectIfAuthenticated && isAuthenticated) {
            const user = this.authManager.getCurrentUser();
            if (user && !user.isProfileComplete) {
                this.redirectTo('/profile-setup');
            } else if (isAdmin) {
                this.redirectTo('/admin');
            } else {
                this.redirectTo('/dashboard');
            }
            return false;
        }

        // Check authentication requirement
        if (route.requiresAuth && !isAuthenticated) {
            this.redirectTo('/login');
            return false;
        }

        // Check admin requirement
        if (route.requiresAdmin && !isAdmin) {
            this.showAccessDenied();
            return false;
        }

        // Check profile completion for authenticated routes
        if (route.requiresAuth && isAuthenticated) {
            const user = this.authManager.getCurrentUser();
            if (user && !user.isProfileComplete && !window.location.pathname.endsWith('profile-setup.html')) {
                this.redirectTo('/profile-setup');
                return false;
            }
        }

        return true;
    }

    /**
     * Load a route
     */
    loadRoute(route, path) {
        this.currentRoute = { route, path };
        
        // Update page title
        document.title = route.title;
        
        // If we're already on the correct page, just update the state
        if (window.location.pathname.endsWith(route.page)) {
            return;
        }

        // Navigate to the page
        window.location.href = route.page;
    }

    /**
     * Redirect to a path
     */
    redirectTo(path) {
        const route = this.routes.get(path);
        if (route) {
            window.location.href = route.page;
        }
    }

    /**
     * Handle 404 not found
     */
    handleNotFound() {
        this.showError('Page not found', 'The requested page could not be found.');
    }

    /**
     * Show access denied message
     */
    showAccessDenied() {
        this.showError('Access Denied', 'You do not have permission to access this page.');
    }

    /**
     * Show error message
     */
    showError(title, message) {
        if (window.GovExamApp && window.GovExamApp.errorHandler) {
            window.GovExamApp.errorHandler.showErrorModal({
                title: title,
                message: message,
                actions: [
                    {
                        text: 'Go Home',
                        action: () => {
                            window.GovExamApp.errorHandler.closeErrorModal();
                            this.redirectTo('/');
                        },
                        primary: true
                    }
                ]
            });
        } else {
            alert(`${title}: ${message}`);
            this.redirectTo('/');
        }
    }

    /**
     * Get current route info
     */
    getCurrentRoute() {
        return this.currentRoute;
    }

    /**
     * Check if on specific route
     */
    isCurrentRoute(path) {
        return this.currentRoute && this.currentRoute.path === path;
    }
}

// Create global router instance
window.addEventListener('DOMContentLoaded', function() {
    if (!window.GovExamApp) {
        window.GovExamApp = {};
    }
    
    window.GovExamApp.router = new Router();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Router;
} else if (typeof window !== 'undefined') {
    window.Router = Router;
}