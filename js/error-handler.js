/**
 * ErrorHandler Class for Government Exam Information Website
 * Handles comprehensive error management and user feedback
 * Requirements: 6.4, 8.5, 9.4, 9.5
 */

class ErrorHandler {
    constructor() {
        this.errorLog = [];
        this.maxLogSize = 100;
        this.retryAttempts = new Map();
        this.maxRetries = 3;
        
        this.init();
    }

    /**
     * Initialize error handler
     */
    init() {
        // Set up global error handlers
        this.setupGlobalErrorHandlers();
        
        // Set up storage error monitoring
        this.setupStorageMonitoring();
        
        // Set up network error simulation
        this.setupNetworkErrorHandling();
    }

    /**
     * Setup global error handlers
     */
    setupGlobalErrorHandlers() {
        // Handle uncaught JavaScript errors
        window.addEventListener('error', (event) => {
            this.handleJavaScriptError(event.error, event.filename, event.lineno, event.colno);
        });

        // Handle unhandled promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.handlePromiseRejection(event.reason);
            event.preventDefault(); // Prevent console error
        });

        // Handle storage quota exceeded errors
        window.addEventListener('storage', (event) => {
            if (event.key === null) {
                this.handleStorageCleared();
            }
        });
    }

    /**
     * Setup storage monitoring
     */
    setupStorageMonitoring() {
        // Monitor localStorage availability
        this.checkStorageAvailability();
        
        // Monitor storage quota
        this.monitorStorageQuota();
    }

    /**
     * Setup network error handling for offline scenarios
     */
    setupNetworkErrorHandling() {
        // Monitor online/offline status
        window.addEventListener('online', () => {
            this.handleNetworkStatusChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleNetworkStatusChange(false);
        });

        // Check initial network status
        this.handleNetworkStatusChange(navigator.onLine);
    }

    // ==================== ERROR HANDLING METHODS ====================

    /**
     * Handle JavaScript runtime errors
     */
    handleJavaScriptError(error, filename, lineno, colno) {
        const errorInfo = {
            type: 'javascript',
            message: error?.message || 'Unknown JavaScript error',
            filename: filename || 'unknown',
            line: lineno || 0,
            column: colno || 0,
            stack: error?.stack || 'No stack trace available',
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        this.logError(errorInfo);
        this.showUserFriendlyError('A technical error occurred. Please refresh the page and try again.');
    }

    /**
     * Handle promise rejections
     */
    handlePromiseRejection(reason) {
        const errorInfo = {
            type: 'promise_rejection',
            message: reason?.message || reason || 'Unhandled promise rejection',
            stack: reason?.stack || 'No stack trace available',
            timestamp: new Date().toISOString(),
            url: window.location.href
        };

        this.logError(errorInfo);
        this.showUserFriendlyError('An operation failed to complete. Please try again.');
    }

    /**
     * Handle storage errors
     */
    handleStorageError(operation, key, error) {
        const errorInfo = {
            type: 'storage',
            operation: operation,
            key: key,
            message: error?.message || 'Storage operation failed',
            timestamp: new Date().toISOString(),
            storageAvailable: this.isStorageAvailable(),
            storageUsage: this.getStorageUsage()
        };

        this.logError(errorInfo);

        // Provide specific error messages based on error type
        if (error?.name === 'QuotaExceededError' || error?.message?.includes('quota')) {
            this.handleStorageQuotaExceeded();
        } else if (!this.isStorageAvailable()) {
            this.handleStorageUnavailable();
        } else {
            this.showUserFriendlyError('Failed to save data. Please try again.');
        }
    }

    /**
     * Handle authentication errors
     */
    handleAuthError(operation, error) {
        const errorInfo = {
            type: 'authentication',
            operation: operation,
            message: error?.message || 'Authentication error',
            timestamp: new Date().toISOString(),
            url: window.location.href
        };

        this.logError(errorInfo);

        switch (operation) {
            case 'login':
                this.showUserFriendlyError('Login failed. Please check your credentials and try again.');
                break;
            case 'session_expired':
                this.handleSessionExpired();
                break;
            case 'access_denied':
                this.handleAccessDenied();
                break;
            default:
                this.showUserFriendlyError('Authentication error. Please log in again.');
        }
    }

    /**
     * Handle validation errors
     */
    handleValidationError(field, message) {
        const errorInfo = {
            type: 'validation',
            field: field,
            message: message,
            timestamp: new Date().toISOString(),
            url: window.location.href
        };

        this.logError(errorInfo);
        this.showFieldError(field, message);
    }

    /**
     * Handle network errors
     */
    handleNetworkError(operation, error) {
        const errorInfo = {
            type: 'network',
            operation: operation,
            message: error?.message || 'Network error',
            online: navigator.onLine,
            timestamp: new Date().toISOString(),
            url: window.location.href
        };

        this.logError(errorInfo);

        if (!navigator.onLine) {
            this.showOfflineMessage();
        } else {
            this.showUserFriendlyError('Network error. Please check your connection and try again.');
        }
    }

    // ==================== SPECIFIC ERROR HANDLERS ====================

    /**
     * Handle storage quota exceeded
     */
    handleStorageQuotaExceeded() {
        this.showErrorModal({
            title: 'Storage Full',
            message: 'Your browser storage is full. Some data may need to be cleared to continue.',
            actions: [
                {
                    text: 'Clear Old Data',
                    action: () => this.clearOldData(),
                    primary: true
                },
                {
                    text: 'Continue Anyway',
                    action: () => this.closeErrorModal()
                }
            ]
        });
    }

    /**
     * Handle storage unavailable
     */
    handleStorageUnavailable() {
        this.showErrorModal({
            title: 'Storage Unavailable',
            message: 'Browser storage is not available. Some features may not work properly.',
            actions: [
                {
                    text: 'Continue',
                    action: () => this.closeErrorModal(),
                    primary: true
                }
            ]
        });
    }

    /**
     * Handle session expired
     */
    handleSessionExpired() {
        this.showErrorModal({
            title: 'Session Expired',
            message: 'Your session has expired. Please log in again to continue.',
            actions: [
                {
                    text: 'Log In',
                    action: () => {
                        this.closeErrorModal();
                        window.location.href = 'login.html';
                    },
                    primary: true
                }
            ]
        });
    }

    /**
     * Handle access denied
     */
    handleAccessDenied() {
        this.showErrorModal({
            title: 'Access Denied',
            message: 'You do not have permission to access this resource.',
            actions: [
                {
                    text: 'Go Back',
                    action: () => {
                        this.closeErrorModal();
                        window.history.back();
                    },
                    primary: true
                },
                {
                    text: 'Go Home',
                    action: () => {
                        this.closeErrorModal();
                        window.location.href = 'index.html';
                    }
                }
            ]
        });
    }

    /**
     * Handle storage cleared
     */
    handleStorageCleared() {
        this.showErrorModal({
            title: 'Data Cleared',
            message: 'Your stored data has been cleared. You may need to log in again.',
            actions: [
                {
                    text: 'Refresh Page',
                    action: () => window.location.reload(),
                    primary: true
                }
            ]
        });
    }

    /**
     * Handle network status changes
     */
    handleNetworkStatusChange(isOnline) {
        if (isOnline) {
            this.hideOfflineMessage();
            this.showNotification('Connection restored', 'success');
        } else {
            this.showOfflineMessage();
        }
    }

    // ==================== USER INTERFACE METHODS ====================

    /**
     * Show user-friendly error message
     */
    showUserFriendlyError(message, duration = 5000) {
        this.showNotification(message, 'error', duration);
    }

    /**
     * Show field-specific error
     */
    showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);

        if (field) {
            field.classList.add('error');
        }

        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
    }

    /**
     * Clear field error
     */
    clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        const errorElement = document.getElementById(`${fieldId}-error`);

        if (field) {
            field.classList.remove('error');
        }

        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
    }

    /**
     * Show notification
     */
    showNotification(message, type = 'info', duration = 5000) {
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, type);
        } else {
            // Fallback notification
            const notification = document.createElement('div');
            notification.className = `error-notification error-notification-${type}`;
            notification.innerHTML = `
                <i class="fas fa-${type === 'error' ? 'exclamation-triangle' : type === 'success' ? 'check-circle' : 'info-circle'}"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.remove()">×</button>
            `;
            
            document.body.appendChild(notification);
            
            if (duration > 0) {
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, duration);
            }
        }
    }

    /**
     * Show error modal
     */
    showErrorModal(config) {
        const modal = document.createElement('div');
        modal.className = 'error-modal';
        modal.innerHTML = `
            <div class="error-modal-content">
                <div class="error-modal-header">
                    <h2 class="error-modal-title">
                        <i class="fas fa-exclamation-triangle"></i>
                        ${config.title}
                    </h2>
                </div>
                <div class="error-modal-body">
                    <p class="error-modal-message">${config.message}</p>
                </div>
                <div class="error-modal-actions">
                    ${config.actions.map(action => `
                        <button class="btn ${action.primary ? 'btn-primary' : 'btn-secondary'}" 
                                onclick="this.closest('.error-modal').remove(); (${action.action.toString()})()">
                            ${action.text}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.currentErrorModal = modal;
    }

    /**
     * Close error modal
     */
    closeErrorModal() {
        if (this.currentErrorModal) {
            this.currentErrorModal.remove();
            this.currentErrorModal = null;
        }
    }

    /**
     * Show offline message
     */
    showOfflineMessage() {
        let offlineBar = document.getElementById('offlineBar');
        if (!offlineBar) {
            offlineBar = document.createElement('div');
            offlineBar.id = 'offlineBar';
            offlineBar.className = 'offline-bar';
            offlineBar.innerHTML = `
                <i class="fas fa-wifi"></i>
                <span>You are currently offline. Some features may not be available.</span>
            `;
            document.body.insertBefore(offlineBar, document.body.firstChild);
        }
    }

    /**
     * Hide offline message
     */
    hideOfflineMessage() {
        const offlineBar = document.getElementById('offlineBar');
        if (offlineBar) {
            offlineBar.remove();
        }
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Log error to internal log
     */
    logError(errorInfo) {
        this.errorLog.unshift(errorInfo);
        
        // Keep log size manageable
        if (this.errorLog.length > this.maxLogSize) {
            this.errorLog = this.errorLog.slice(0, this.maxLogSize);
        }

        // Log to console in development
        if (this.isDevelopment()) {
            console.error('Error logged:', errorInfo);
        }
    }

    /**
     * Check if storage is available
     */
    isStorageAvailable() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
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
            return {
                used: totalSize,
                usedKB: (totalSize / 1024).toFixed(2)
            };
        } catch (error) {
            return { used: 0, usedKB: '0' };
        }
    }

    /**
     * Monitor storage quota
     */
    monitorStorageQuota() {
        // Check storage usage periodically
        setInterval(() => {
            const usage = this.getStorageUsage();
            const maxSize = 5 * 1024 * 1024; // 5MB warning threshold
            
            if (usage.used > maxSize * 0.8) {
                this.showNotification('Storage is getting full. Consider clearing old data.', 'warning');
            }
        }, 60000); // Check every minute
    }

    /**
     * Check storage availability
     */
    checkStorageAvailability() {
        if (!this.isStorageAvailable()) {
            this.handleStorageUnavailable();
        }
    }

    /**
     * Clear old data to free up storage
     */
    clearOldData() {
        try {
            // Clear old transaction logs
            const adminData = JSON.parse(localStorage.getItem('govexam_admin_data') || '{}');
            if (adminData.transactions && adminData.transactions.length > 50) {
                adminData.transactions = adminData.transactions.slice(0, 50);
                localStorage.setItem('govexam_admin_data', JSON.stringify(adminData));
            }

            this.showNotification('Old data cleared successfully', 'success');
            this.closeErrorModal();
        } catch (error) {
            this.showNotification('Failed to clear old data', 'error');
        }
    }

    /**
     * Check if running in development mode
     */
    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1' ||
               window.location.protocol === 'file:';
    }

    /**
     * Get error log for debugging
     */
    getErrorLog() {
        return this.errorLog;
    }

    /**
     * Clear error log
     */
    clearErrorLog() {
        this.errorLog = [];
    }

    /**
     * Export error log
     */
    exportErrorLog() {
        const logData = {
            errors: this.errorLog,
            exportDate: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };

        const dataStr = JSON.stringify(logData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `error-log-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    /**
     * Retry failed operation
     */
    retryOperation(operationId, operation) {
        const attempts = this.retryAttempts.get(operationId) || 0;
        
        if (attempts >= this.maxRetries) {
            this.showUserFriendlyError('Operation failed after multiple attempts. Please try again later.');
            return;
        }

        this.retryAttempts.set(operationId, attempts + 1);
        
        try {
            operation();
        } catch (error) {
            this.handleJavaScriptError(error);
        }
    }

    /**
     * Reset retry counter for operation
     */
    resetRetryCounter(operationId) {
        this.retryAttempts.delete(operationId);
    }
}

// Create global error handler instance
window.addEventListener('DOMContentLoaded', function() {
    if (!window.GovExamApp) {
        window.GovExamApp = {};
    }
    
    window.GovExamApp.errorHandler = new ErrorHandler();
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
} else if (typeof window !== 'undefined') {
    window.ErrorHandler = ErrorHandler;
}