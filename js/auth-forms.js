/**
 * Authentication Forms JavaScript for Government Exam Information Website
 * Handles login and signup form functionality with validation and error handling
 * Requirements: 2.1, 2.5, 2.6
 */

// Initialize authentication manager
let authManager = null;
let dataManager = null;

/**
 * Initialize authentication forms when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    // Initialize managers
    dataManager = new DataManager();
    authManager = new AuthenticationManager(dataManager);
    
    // Initialize form handlers
    initializeLoginForm();
    initializeSignupForm();
    initializePasswordToggles();
    initializeModalHandlers();
    
    // Check if user is already logged in
    checkExistingSession();
});

/**
 * Check for existing user session and redirect if needed
 */
function checkExistingSession() {
    if (authManager.isAuthenticated()) {
        const user = authManager.getCurrentUser();
        if (user) {
            // Redirect based on user role and profile status
            const redirectUrl = getRedirectUrl(user);
            window.location.href = redirectUrl;
        }
    }
}

/**
 * Get redirect URL based on user role and profile status
 */
function getRedirectUrl(user) {
    if (!user.isProfileComplete && user.role === 'user') {
        return 'profile-setup.html';
    }
    return user.role === 'admin' ? 'admin.html' : 'dashboard.html';
}

/**
 * Initialize login form functionality
 */
function initializeLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Clear previous errors
        clearFormErrors();
        
        // Get form data
        const formData = new FormData(loginForm);
        const email = formData.get('email').trim();
        const password = formData.get('password');
        const rememberMe = formData.get('rememberMe') === 'on';
        
        // Validate form
        if (!validateLoginForm(email, password)) {
            return;
        }
        
        // Show loading state
        setLoginLoading(true);
        
        try {
            // Attempt login
            const result = await authManager.login(email, password);
            
            if (result.success) {
                // Show success message
                showNotification('Login successful! Redirecting...', 'success');
                
                // Handle remember me (in a real app, this would set longer session)
                if (rememberMe) {
                    localStorage.setItem('rememberUser', email);
                } else {
                    localStorage.removeItem('rememberUser');
                }
                
                // Redirect after short delay
                setTimeout(() => {
                    window.location.href = result.redirectTo;
                }, 1000);
                
            } else {
                // Show error message
                showFormError('general-error', result.error);
                setLoginLoading(false);
            }
            
        } catch (error) {
            console.error('Login error:', error);
            showFormError('general-error', 'An unexpected error occurred. Please try again.');
            setLoginLoading(false);
        }
    });
    
    // Pre-fill email if remembered
    const rememberedEmail = localStorage.getItem('rememberUser');
    if (rememberedEmail) {
        const emailInput = document.getElementById('email');
        const rememberCheckbox = document.getElementById('rememberMe');
        if (emailInput) emailInput.value = rememberedEmail;
        if (rememberCheckbox) rememberCheckbox.checked = true;
    }
}

/**
 * Initialize signup form functionality
 */
function initializeSignupForm() {
    const signupForm = document.getElementById('signupForm');
    if (!signupForm) return;

    signupForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Clear previous errors
        clearFormErrors();
        
        // Get form data
        const formData = new FormData(signupForm);
        const email = formData.get('email').trim();
        const password = formData.get('password');
        const confirmPassword = formData.get('confirmPassword');
        const agreeTerms = formData.get('agreeTerms') === 'on';
        const emailNotifications = formData.get('emailNotifications') === 'on';
        
        // Validate form
        if (!validateSignupForm(email, password, confirmPassword, agreeTerms)) {
            return;
        }
        
        // Show loading state
        setSignupLoading(true);
        
        try {
            // Prepare user data
            const userData = {
                email: email,
                password: password,
                role: 'user',
                preferences: {
                    emailNotifications: emailNotifications
                }
            };
            
            // Attempt signup
            const result = await authManager.signup(userData);
            
            if (result.success) {
                // Show success message
                showNotification('Account created successfully! Please log in to continue.', 'success');
                
                // Redirect to login page after delay
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 2000);
                
            } else {
                // Show error message
                showFormError('general-error', result.error);
                setSignupLoading(false);
            }
            
        } catch (error) {
            console.error('Signup error:', error);
            showFormError('general-error', 'An unexpected error occurred. Please try again.');
            setSignupLoading(false);
        }
    });
    
    // Real-time password validation
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            validatePasswordStrength(this.value);
        });
    }
    
    // Real-time confirm password validation
    const confirmPasswordInput = document.getElementById('confirmPassword');
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            validatePasswordMatch();
        });
    }
    
    // Real-time email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            validateEmailField(this.value.trim());
        });
    }
}

/**
 * Initialize password toggle functionality
 */
function initializePasswordToggles() {
    const toggleButtons = document.querySelectorAll('.password-toggle');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input[type="password"], input[type="text"]');
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
                this.setAttribute('aria-label', 'Hide password');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
                this.setAttribute('aria-label', 'Show password');
            }
        });
    });
}

/**
 * Initialize modal handlers
 */
function initializeModalHandlers() {
    // Admin login form
    const adminLoginForm = document.getElementById('adminLoginForm');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(adminLoginForm);
            const email = formData.get('adminEmail').trim();
            const password = formData.get('adminPassword');
            
            if (!email || !password) {
                showFormError('admin-error', 'Please enter both email and password');
                return;
            }
            
            try {
                const result = await authManager.login(email, password);
                
                if (result.success && result.user.role === 'admin') {
                    showNotification('Admin login successful!', 'success');
                    setTimeout(() => {
                        window.location.href = 'admin.html';
                    }, 1000);
                } else if (result.success && result.user.role !== 'admin') {
                    showFormError('admin-error', 'Admin credentials required');
                } else {
                    showFormError('admin-error', result.error);
                }
            } catch (error) {
                showFormError('admin-error', 'Admin login failed. Please try again.');
            }
        });
    }
    
    // Forgot password form (placeholder functionality)
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(forgotPasswordForm);
            const email = formData.get('resetEmail').trim();
            
            if (!email || !isValidEmail(email)) {
                showFormError('reset-email-error', 'Please enter a valid email address');
                return;
            }
            
            // In a real app, this would send a reset email
            showNotification('Password reset instructions have been sent to your email.', 'info');
            closeForgotPassword();
        });
    }
}

// ==================== VALIDATION FUNCTIONS ====================

/**
 * Validate login form
 */
function validateLoginForm(email, password) {
    let isValid = true;
    
    // Email validation
    if (!email) {
        showFormError('email-error', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showFormError('email-error', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Password validation
    if (!password) {
        showFormError('password-error', 'Password is required');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate signup form
 */
function validateSignupForm(email, password, confirmPassword, agreeTerms) {
    let isValid = true;
    
    // Email validation
    if (!validateEmailField(email)) {
        isValid = false;
    }
    
    // Password validation
    if (!validatePasswordField(password)) {
        isValid = false;
    }
    
    // Confirm password validation
    if (!validatePasswordMatch()) {
        isValid = false;
    }
    
    // Terms agreement validation
    if (!agreeTerms) {
        showFormError('terms-error', 'You must agree to the Terms of Service and Privacy Policy');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate email field
 */
function validateEmailField(email) {
    if (!email) {
        showFormError('email-error', 'Email is required');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showFormError('email-error', 'Please enter a valid email address');
        return false;
    }
    
    clearFormError('email-error');
    return true;
}

/**
 * Validate password field
 */
function validatePasswordField(password) {
    if (!password) {
        showFormError('password-error', 'Password is required');
        return false;
    }
    
    const validation = authManager.validatePassword(password);
    if (!validation.isValid) {
        showFormError('password-error', validation.errors[0]);
        return false;
    }
    
    clearFormError('password-error');
    return true;
}

/**
 * Validate password match
 */
function validatePasswordMatch() {
    const password = document.getElementById('password')?.value;
    const confirmPassword = document.getElementById('confirmPassword')?.value;
    
    if (!confirmPassword) {
        showFormError('confirm-password-error', 'Please confirm your password');
        return false;
    }
    
    if (password !== confirmPassword) {
        showFormError('confirm-password-error', 'Passwords do not match');
        return false;
    }
    
    clearFormError('confirm-password-error');
    return true;
}

/**
 * Validate password strength and update indicator
 */
function validatePasswordStrength(password) {
    const strengthElement = document.getElementById('passwordStrength');
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    if (!strengthElement || !strengthFill || !strengthText) return;
    
    if (!password) {
        strengthElement.style.display = 'none';
        return;
    }
    
    strengthElement.style.display = 'block';
    
    const validation = authManager.validatePassword(password);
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
    
    // Show requirements
    const requirements = validation.requirements;
    let requirementText = 'Requirements: ';
    const missing = [];
    
    if (!requirements.minLength) missing.push('8+ characters');
    if (!requirements.hasUpperCase) missing.push('uppercase letter');
    if (!requirements.hasLowerCase) missing.push('lowercase letter');
    if (!requirements.hasNumbers) missing.push('number');
    
    if (missing.length > 0) {
        requirementText += 'Missing: ' + missing.join(', ');
        strengthText.textContent += ` (${requirementText})`;
    }
}

/**
 * Check if email format is valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ==================== UI HELPER FUNCTIONS ====================

/**
 * Show form error message
 */
function showFormError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        
        // Add error class to associated input
        const input = document.querySelector(`[aria-describedby*="${elementId}"]`);
        if (input) {
            input.classList.add('error');
        }
    }
}

/**
 * Clear form error message
 */
function clearFormError(elementId) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
        
        // Remove error class from associated input
        const input = document.querySelector(`[aria-describedby*="${elementId}"]`);
        if (input) {
            input.classList.remove('error');
        }
    }
}

/**
 * Clear all form errors
 */
function clearFormErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
    
    const errorInputs = document.querySelectorAll('.form-input.error');
    errorInputs.forEach(input => {
        input.classList.remove('error');
    });
}

/**
 * Set login form loading state
 */
function setLoginLoading(loading) {
    const button = document.getElementById('loginButton');
    const buttonText = button?.querySelector('.btn-text');
    const spinner = button?.querySelector('.btn-spinner');
    
    if (button && buttonText && spinner) {
        button.disabled = loading;
        buttonText.style.display = loading ? 'none' : 'inline';
        spinner.style.display = loading ? 'inline' : 'none';
    }
}

/**
 * Set signup form loading state
 */
function setSignupLoading(loading) {
    const button = document.getElementById('signupButton');
    const buttonText = button?.querySelector('.btn-text');
    const spinner = button?.querySelector('.btn-spinner');
    
    if (button && buttonText && spinner) {
        button.disabled = loading;
        buttonText.style.display = loading ? 'none' : 'inline';
        spinner.style.display = loading ? 'inline' : 'none';
    }
}

/**
 * Show notification message
 */
function showNotification(message, type = 'info') {
    // Use GovExamApp notification system if available
    if (window.GovExamApp && window.GovExamApp.ui) {
        window.GovExamApp.ui.showNotification(message, type);
        return;
    }
    
    // Fallback notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// ==================== MODAL FUNCTIONS ====================

/**
 * Show forgot password modal
 */
function showForgotPassword() {
    const modal = document.getElementById('forgotPasswordModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        const emailInput = document.getElementById('resetEmail');
        if (emailInput) {
            emailInput.focus();
        }
    }
}

/**
 * Close forgot password modal
 */
function closeForgotPassword() {
    const modal = document.getElementById('forgotPasswordModal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Clear form
        const form = document.getElementById('forgotPasswordForm');
        if (form) {
            form.reset();
            clearFormError('reset-email-error');
        }
    }
}

/**
 * Show admin login modal
 */
function showAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        
        const emailInput = document.getElementById('adminEmail');
        if (emailInput) {
            emailInput.focus();
        }
    }
}

/**
 * Close admin login modal
 */
function closeAdminLogin() {
    const modal = document.getElementById('adminLoginModal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        
        // Clear form
        const form = document.getElementById('adminLoginForm');
        if (form) {
            form.reset();
            clearFormError('admin-error');
        }
    }
}

/**
 * Show terms modal
 */
function showTerms() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Close terms modal
 */
function closeTerms() {
    const modal = document.getElementById('termsModal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }
}

/**
 * Show privacy modal
 */
function showPrivacy() {
    const modal = document.getElementById('privacyModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Close privacy modal
 */
function closePrivacy() {
    const modal = document.getElementById('privacyModal');
    if (modal) {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }
}

// ==================== KEYBOARD ACCESSIBILITY ====================

// Close modals on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            const modalId = activeModal.id;
            
            switch (modalId) {
                case 'forgotPasswordModal':
                    closeForgotPassword();
                    break;
                case 'adminLoginModal':
                    closeAdminLogin();
                    break;
                case 'termsModal':
                    closeTerms();
                    break;
                case 'privacyModal':
                    closePrivacy();
                    break;
            }
        }
    }
});

// Close modals when clicking backdrop
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        const modalId = e.target.id;
        
        switch (modalId) {
            case 'forgotPasswordModal':
                closeForgotPassword();
                break;
            case 'adminLoginModal':
                closeAdminLogin();
                break;
            case 'termsModal':
                closeTerms();
                break;
            case 'privacyModal':
                closePrivacy();
                break;
        }
    }
});