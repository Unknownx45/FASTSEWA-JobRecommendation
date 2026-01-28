/**
 * AuthenticationManager Class for Government Exam Information Website
 * Handles login, signup, logout, and session management with role-based access control
 * Requirements: 2.2, 2.4, 9.1
 */

class AuthenticationManager {
    constructor(dataManager) {
        this.dataManager = dataManager;
        this.sessionTimeout = 30 * 60 * 1000; // 30 minutes in milliseconds
        this.maxLoginAttempts = 5;
        this.lockoutDuration = 15 * 60 * 1000; // 15 minutes in milliseconds
        
        // Initialize login attempt tracking
        this.initializeLoginTracking();
    }

    /**
     * Initialize login attempt tracking
     */
    initializeLoginTracking() {
        const attempts = this.dataManager.getItem('login_attempts') || {};
        this.loginAttempts = attempts;
    }

    /**
     * User login with enhanced security
     * @param {string} email User email
     * @param {string} password User password
     * @returns {Object} Login result with success status and user data or error
     */
    async login(email, password) {
        try {
            // Input validation
            if (!email || !password) {
                throw new Error('Email and password are required');
            }

            if (!this.isValidEmail(email)) {
                throw new Error('Please enter a valid email address');
            }

            // Check for account lockout
            if (this.isAccountLocked(email)) {
                const lockoutTime = this.getRemainingLockoutTime(email);
                throw new Error(`Account temporarily locked. Try again in ${Math.ceil(lockoutTime / 60000)} minutes.`);
            }

            // Get user by email
            const user = this.dataManager.getUserByEmail(email);
            if (!user) {
                this.recordFailedAttempt(email);
                throw new Error('Invalid email or password');
            }

            // Verify password
            const hashedPassword = this.hashPassword(password);
            if (user.password !== hashedPassword) {
                this.recordFailedAttempt(email);
                throw new Error('Invalid email or password');
            }

            // Clear failed attempts on successful login
            this.clearFailedAttempts(email);

            // Create session
            const sessionCreated = this.dataManager.createSession(user.id, user.email, user.role);
            if (!sessionCreated) {
                throw new Error('Failed to create session. Please try again.');
            }

            // Update last login time
            const updatedUser = {
                ...user,
                lastLogin: new Date().toISOString()
            };
            this.dataManager.saveUser(updatedUser);

            return {
                success: true,
                user: this.sanitizeUserData(updatedUser),
                message: 'Login successful',
                redirectTo: this.getRedirectUrl(user)
            };

        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * User signup with validation
     * @param {Object} userData User registration data
     * @returns {Object} Signup result with success status and user data or error
     */
    async signup(userData) {
        try {
            // Input validation
            const validation = this.validateSignupData(userData);
            if (!validation.isValid) {
                throw new Error(validation.errors.join(', '));
            }

            // Check if user already exists
            const existingUser = this.dataManager.getUserByEmail(userData.email);
            if (existingUser) {
                throw new Error('An account with this email already exists');
            }

            // Prepare user data
            const newUser = {
                id: this.generateUserId(),
                email: userData.email.toLowerCase().trim(),
                password: this.hashPassword(userData.password),
                role: userData.role || 'user',
                profile: {
                    fullName: userData.fullName || '',
                    dateOfBirth: '',
                    educationDetails: '',
                    caste: '',
                    domainOfInterest: ''
                },
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                lastLogin: null,
                isProfileComplete: false,
                isEmailVerified: false,
                accountStatus: 'active'
            };

            // Save user
            const savedUser = this.dataManager.saveUser(newUser);
            if (!savedUser) {
                throw new Error('Failed to create account. Please try again.');
            }

            return {
                success: true,
                user: this.sanitizeUserData(savedUser),
                message: 'Account created successfully. Please log in to continue.'
            };

        } catch (error) {
            console.error('Signup error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * User logout
     * @returns {Object} Logout result
     */
    logout() {
        try {
            // End current session
            const sessionEnded = this.dataManager.endSession();
            
            return {
                success: true,
                message: 'Logged out successfully'
            };

        } catch (error) {
            console.error('Logout error:', error);
            return {
                success: false,
                error: 'Logout failed. Please try again.'
            };
        }
    }

    /**
     * Get current authenticated user
     * @returns {Object|null} Current user data or null if not authenticated
     */
    getCurrentUser() {
        try {
            const session = this.dataManager.getCurrentSession();
            if (!session || !session.isActive) {
                return null;
            }

            // Check session timeout
            if (this.isSessionExpired(session)) {
                this.dataManager.endSession();
                return null;
            }

            // Update session activity
            this.dataManager.updateSessionActivity();

            // Get user data
            const user = this.dataManager.getUser(session.userId);
            return user ? this.sanitizeUserData(user) : null;

        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    /**
     * Update current user data in session
     * @param {Object} updatedUser Updated user data
     * @returns {boolean} True if update successful
     */
    updateCurrentUser(updatedUser) {
        try {
            const session = this.dataManager.getCurrentSession();
            if (!session || !session.isActive) {
                return false;
            }

            // Verify the user ID matches the session
            if (session.userId !== updatedUser.id) {
                throw new Error('User ID mismatch');
            }

            // Update session activity
            this.dataManager.updateSessionActivity();

            return true;

        } catch (error) {
            console.error('Error updating current user:', error);
            return false;
        }
    }

    /**
     * Check if user is authenticated
     * @returns {boolean} True if user is authenticated
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    /**
     * Check if current user has admin role
     * @returns {boolean} True if current user is admin
     */
    hasAdminRole() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    }

    /**
     * Verify user role and permissions
     * @param {string} requiredRole Required role for access
     * @returns {Object} Verification result
     */
    verifyRole(requiredRole) {
        try {
            const user = this.getCurrentUser();
            
            if (!user) {
                return {
                    success: false,
                    error: 'Authentication required',
                    redirectTo: 'login.html'
                };
            }

            if (requiredRole === 'admin' && user.role !== 'admin') {
                return {
                    success: false,
                    error: 'Admin access required',
                    redirectTo: 'dashboard.html'
                };
            }

            return {
                success: true,
                user: user
            };

        } catch (error) {
            console.error('Role verification error:', error);
            return {
                success: false,
                error: 'Access verification failed',
                redirectTo: 'login.html'
            };
        }
    }

    /**
     * Change user password
     * @param {string} currentPassword Current password
     * @param {string} newPassword New password
     * @returns {Object} Password change result
     */
    async changePassword(currentPassword, newPassword) {
        try {
            const user = this.getCurrentUser();
            if (!user) {
                throw new Error('User not authenticated');
            }

            // Get full user data with password
            const fullUser = this.dataManager.getUserByEmail(user.email);
            if (!fullUser) {
                throw new Error('User not found');
            }

            // Verify current password
            const currentHashedPassword = this.hashPassword(currentPassword);
            if (fullUser.password !== currentHashedPassword) {
                throw new Error('Current password is incorrect');
            }

            // Validate new password
            const passwordValidation = this.validatePassword(newPassword);
            if (!passwordValidation.isValid) {
                throw new Error(passwordValidation.errors.join(', '));
            }

            // Update password
            const updatedUser = {
                ...fullUser,
                password: this.hashPassword(newPassword),
                updatedAt: new Date().toISOString()
            };

            const savedUser = this.dataManager.saveUser(updatedUser);
            if (!savedUser) {
                throw new Error('Failed to update password');
            }

            return {
                success: true,
                message: 'Password updated successfully'
            };

        } catch (error) {
            console.error('Password change error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // ==================== VALIDATION METHODS ====================

    /**
     * Validate signup data
     * @param {Object} userData User data to validate
     * @returns {Object} Validation result
     */
    validateSignupData(userData) {
        const errors = [];

        // Email validation
        if (!userData.email) {
            errors.push('Email is required');
        } else if (!this.isValidEmail(userData.email)) {
            errors.push('Please enter a valid email address');
        }

        // Password validation
        if (!userData.password) {
            errors.push('Password is required');
        } else {
            const passwordValidation = this.validatePassword(userData.password);
            if (!passwordValidation.isValid) {
                errors.push(...passwordValidation.errors);
            }
        }

        // Role validation
        if (userData.role && !['user', 'admin'].includes(userData.role)) {
            errors.push('Invalid role specified');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate email format
     * @param {string} email Email to validate
     * @returns {boolean} True if email is valid
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     * @param {string} password Password to validate
     * @returns {Object} Validation result with strength assessment
     */
    validatePassword(password) {
        const errors = [];
        const requirements = {
            minLength: password.length >= 8,
            hasUpperCase: /[A-Z]/.test(password),
            hasLowerCase: /[a-z]/.test(password),
            hasNumbers: /\d/.test(password),
            hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        if (!requirements.minLength) {
            errors.push('Password must be at least 8 characters long');
        }
        if (!requirements.hasUpperCase) {
            errors.push('Password must contain at least one uppercase letter');
        }
        if (!requirements.hasLowerCase) {
            errors.push('Password must contain at least one lowercase letter');
        }
        if (!requirements.hasNumbers) {
            errors.push('Password must contain at least one number');
        }

        // Calculate strength
        let strength = 'weak';
        const score = Object.values(requirements).filter(Boolean).length;
        
        if (score >= 4) strength = 'strong';
        else if (score >= 3) strength = 'medium';

        return {
            isValid: errors.length === 0,
            errors,
            strength,
            requirements
        };
    }

    // ==================== SECURITY METHODS ====================

    /**
     * Hash password (simple implementation for demo)
     * @param {string} password Plain text password
     * @returns {string} Hashed password
     */
    hashPassword(password) {
        // In production, use a proper hashing library like bcrypt
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return 'hash_' + Math.abs(hash).toString(36);
    }

    /**
     * Record failed login attempt
     * @param {string} email User email
     */
    recordFailedAttempt(email) {
        const now = Date.now();
        
        if (!this.loginAttempts[email]) {
            this.loginAttempts[email] = {
                attempts: 0,
                lastAttempt: now,
                lockedUntil: null
            };
        }

        this.loginAttempts[email].attempts++;
        this.loginAttempts[email].lastAttempt = now;

        // Lock account if max attempts reached
        if (this.loginAttempts[email].attempts >= this.maxLoginAttempts) {
            this.loginAttempts[email].lockedUntil = now + this.lockoutDuration;
        }

        // Save to storage
        this.dataManager.setItem('login_attempts', this.loginAttempts);
    }

    /**
     * Clear failed login attempts
     * @param {string} email User email
     */
    clearFailedAttempts(email) {
        if (this.loginAttempts[email]) {
            delete this.loginAttempts[email];
            this.dataManager.setItem('login_attempts', this.loginAttempts);
        }
    }

    /**
     * Check if account is locked
     * @param {string} email User email
     * @returns {boolean} True if account is locked
     */
    isAccountLocked(email) {
        const attempts = this.loginAttempts[email];
        if (!attempts || !attempts.lockedUntil) {
            return false;
        }

        const now = Date.now();
        if (now >= attempts.lockedUntil) {
            // Lockout period expired, clear the lockout
            this.clearFailedAttempts(email);
            return false;
        }

        return true;
    }

    /**
     * Get remaining lockout time in milliseconds
     * @param {string} email User email
     * @returns {number} Remaining lockout time
     */
    getRemainingLockoutTime(email) {
        const attempts = this.loginAttempts[email];
        if (!attempts || !attempts.lockedUntil) {
            return 0;
        }

        const now = Date.now();
        return Math.max(0, attempts.lockedUntil - now);
    }

    /**
     * Check if session is expired
     * @param {Object} session Session data
     * @returns {boolean} True if session is expired
     */
    isSessionExpired(session) {
        if (!session.lastActivity) {
            return true;
        }

        const lastActivity = new Date(session.lastActivity).getTime();
        const now = Date.now();
        
        return (now - lastActivity) > this.sessionTimeout;
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Generate unique user ID
     * @returns {string} Unique user ID
     */
    generateUserId() {
        return 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }

    /**
     * Remove sensitive data from user object
     * @param {Object} user User data
     * @returns {Object} Sanitized user data
     */
    sanitizeUserData(user) {
        const { password, ...sanitizedUser } = user;
        return sanitizedUser;
    }

    /**
     * Get redirect URL based on user role and profile status
     * @param {Object} user User data
     * @returns {string} Redirect URL
     */
    getRedirectUrl(user) {
        // Check if profile is complete
        if (!user.isProfileComplete && user.role === 'user') {
            return 'profile-setup.html';
        }

        // Redirect based on role
        return user.role === 'admin' ? 'admin.html' : 'dashboard.html';
    }

    /**
     * Clean up expired sessions and login attempts
     */
    cleanupExpiredData() {
        try {
            const now = Date.now();
            
            // Clean up expired login attempts
            Object.keys(this.loginAttempts).forEach(email => {
                const attempts = this.loginAttempts[email];
                if (attempts.lockedUntil && now >= attempts.lockedUntil) {
                    delete this.loginAttempts[email];
                }
            });
            
            this.dataManager.setItem('login_attempts', this.loginAttempts);

        } catch (error) {
            console.error('Error cleaning up expired data:', error);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthenticationManager;
} else if (typeof window !== 'undefined') {
    window.AuthenticationManager = AuthenticationManager;
}