/**
 * Profile Setup JavaScript for Government Exam Information Website
 * Handles multi-step profile form with validation and completion
 * Requirements: 3.2, 3.3, 3.4, 3.5
 */

// Initialize managers and form state
let dataManager = null;
let authManager = null;
let validationManager = null;
let currentStep = 1;
let totalSteps = 4;
let formData = {};

/**
 * Initialize profile setup when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    // Initialize managers
    initializeManagers();
    
    // Check authentication
    if (!checkAuthentication()) {
        return;
    }
    
    // Initialize form
    initializeForm();
    initializeEventListeners();
    populateYearOptions();
    
    // Load existing profile data if available
    loadExistingProfile();
});

/**
 * Initialize all required managers
 */
function initializeManagers() {
    try {
        dataManager = new DataManager();
        authManager = new AuthenticationManager(dataManager);
        validationManager = new ValidationManager();
    } catch (error) {
        console.error('Failed to initialize managers:', error);
        showError('System initialization failed. Please refresh the page.');
    }
}

/**
 * Check if user is authenticated and redirect if not
 */
function checkAuthentication() {
    if (!authManager.isAuthenticated()) {
        window.location.href = 'login.html';
        return false;
    }
    
    const user = authManager.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return false;
    }
    
    // If profile is already complete, redirect to dashboard
    if (user.isProfileComplete) {
        window.location.href = 'dashboard.html';
        return false;
    }
    
    return true;
}

/**
 * Initialize form state and UI
 */
function initializeForm() {
    updateProgressIndicator();
    updateFormNavigation();
    showStep(currentStep);
}

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // Form submission
    const form = document.getElementById('profileForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    // Field of study change handler
    const fieldOfStudy = document.getElementById('fieldOfStudy');
    if (fieldOfStudy) {
        fieldOfStudy.addEventListener('change', handleFieldOfStudyChange);
    }
    
    // Real-time validation
    setupRealTimeValidation();
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboardNavigation);
}

/**
 * Setup real-time validation for form fields
 */
function setupRealTimeValidation() {
    // Full name validation
    const fullNameInput = document.getElementById('fullName');
    if (fullNameInput) {
        fullNameInput.addEventListener('blur', function() {
            validateField('fullName', this.value, 'name');
        });
    }
    
    // Date of birth validation
    const dobInput = document.getElementById('dateOfBirth');
    if (dobInput) {
        dobInput.addEventListener('change', function() {
            validateField('dateOfBirth', this.value, 'dateOfBirth');
        });
    }
    
    // Required field validation
    const requiredFields = document.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            if (!this.value.trim()) {
                showFieldError(this.id, 'This field is required');
            } else {
                clearFieldError(this.id);
            }
        });
    });
}

/**
 * Populate year options for passing year dropdown
 */
function populateYearOptions() {
    const passingYearSelect = document.getElementById('passingYear');
    if (!passingYearSelect) return;
    
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 10; // 10 years ago
    const endYear = currentYear + 5; // 5 years in future
    
    // Clear existing options except the first one
    passingYearSelect.innerHTML = '<option value="">Select year</option>';
    
    for (let year = endYear; year >= startYear; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        passingYearSelect.appendChild(option);
    }
}

/**
 * Load existing profile data if available
 */
function loadExistingProfile() {
    try {
        const user = authManager.getCurrentUser();
        if (user && user.profile) {
            const profile = user.profile;
            
            // Populate form fields with existing data
            if (profile.fullName) {
                setFieldValue('fullName', profile.fullName);
            }
            if (profile.dateOfBirth) {
                setFieldValue('dateOfBirth', profile.dateOfBirth);
            }
            if (profile.caste) {
                setFieldValue('caste', profile.caste);
            }
            if (profile.educationDetails) {
                // Parse education details if it's a JSON string
                try {
                    const education = typeof profile.educationDetails === 'string' 
                        ? JSON.parse(profile.educationDetails) 
                        : profile.educationDetails;
                    
                    if (education.highestQualification) {
                        setFieldValue('highestQualification', education.highestQualification);
                    }
                    if (education.fieldOfStudy) {
                        setFieldValue('fieldOfStudy', education.fieldOfStudy);
                        handleFieldOfStudyChange();
                    }
                    if (education.otherField) {
                        setFieldValue('otherField', education.otherField);
                    }
                    if (education.passingYear) {
                        setFieldValue('passingYear', education.passingYear);
                    }
                } catch (e) {
                    console.warn('Could not parse education details:', e);
                }
            }
            if (profile.domainOfInterest) {
                setFieldValue('domainOfInterest', profile.domainOfInterest);
            }
        }
    } catch (error) {
        console.error('Error loading existing profile:', error);
    }
}

/**
 * Set field value helper
 */
function setFieldValue(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (field) {
        field.value = value;
    }
}

/**
 * Handle field of study change to show/hide other field
 */
function handleFieldOfStudyChange() {
    const fieldOfStudy = document.getElementById('fieldOfStudy');
    const otherFieldGroup = document.getElementById('otherFieldGroup');
    const otherField = document.getElementById('otherField');
    
    if (fieldOfStudy && otherFieldGroup && otherField) {
        if (fieldOfStudy.value === 'other') {
            otherFieldGroup.style.display = 'block';
            otherField.required = true;
        } else {
            otherFieldGroup.style.display = 'none';
            otherField.required = false;
            otherField.value = '';
            clearFieldError('otherField');
        }
    }
}

/**
 * Navigate to next step
 */
function nextStep() {
    if (validateCurrentStep()) {
        if (currentStep < totalSteps) {
            currentStep++;
            showStep(currentStep);
            updateProgressIndicator();
            updateFormNavigation();
            
            // Generate summary on last step
            if (currentStep === totalSteps) {
                generateProfileSummary();
            }
        }
    }
}

/**
 * Navigate to previous step
 */
function previousStep() {
    if (currentStep > 1) {
        currentStep--;
        showStep(currentStep);
        updateProgressIndicator();
        updateFormNavigation();
    }
}

/**
 * Show specific step
 */
function showStep(step) {
    // Hide all steps
    const steps = document.querySelectorAll('.form-step');
    steps.forEach(stepElement => {
        stepElement.classList.remove('active');
    });
    
    // Show current step
    const currentStepElement = document.querySelector(`.form-step:nth-child(${step})`);
    if (currentStepElement) {
        currentStepElement.classList.add('active');
    }
    
    // Focus first input in current step
    setTimeout(() => {
        const firstInput = currentStepElement?.querySelector('input, select');
        if (firstInput) {
            firstInput.focus();
        }
    }, 100);
}

/**
 * Update progress indicator
 */
function updateProgressIndicator() {
    // Update progress bar
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        const progressPercentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = `${progressPercentage}%`;
    }
    
    // Update step indicators
    for (let i = 1; i <= totalSteps; i++) {
        const stepElement = document.getElementById(`step${i}`);
        if (stepElement) {
            stepElement.classList.remove('active', 'completed');
            
            if (i < currentStep) {
                stepElement.classList.add('completed');
            } else if (i === currentStep) {
                stepElement.classList.add('active');
            }
        }
    }
}

/**
 * Update form navigation buttons
 */
function updateFormNavigation() {
    const prevButton = document.getElementById('prevButton');
    const nextButton = document.getElementById('nextButton');
    const submitButton = document.getElementById('submitButton');
    
    // Previous button
    if (prevButton) {
        prevButton.style.display = currentStep > 1 ? 'flex' : 'none';
    }
    
    // Next/Submit buttons
    if (nextButton && submitButton) {
        if (currentStep < totalSteps) {
            nextButton.style.display = 'flex';
            submitButton.style.display = 'none';
        } else {
            nextButton.style.display = 'none';
            submitButton.style.display = 'flex';
        }
    }
}

/**
 * Validate current step
 */
function validateCurrentStep() {
    clearAllErrors();
    let isValid = true;
    
    switch (currentStep) {
        case 1:
            isValid = validatePersonalInfo();
            break;
        case 2:
            isValid = validateEducationInfo();
            break;
        case 3:
            isValid = validatePreferences();
            break;
        case 4:
            isValid = true; // Summary step, no validation needed
            break;
    }
    
    return isValid;
}

/**
 * Validate personal information step
 */
function validatePersonalInfo() {
    let isValid = true;
    
    // Full name validation
    const fullName = document.getElementById('fullName').value.trim();
    const nameValidation = validationManager.validateName(fullName, { required: true });
    if (!nameValidation.isValid) {
        showFieldError('fullName', nameValidation.errors[0]);
        isValid = false;
    }
    
    // Date of birth validation
    const dateOfBirth = document.getElementById('dateOfBirth').value;
    const dobValidation = validationManager.validateDateOfBirth(dateOfBirth, { required: true });
    if (!dobValidation.isValid) {
        showFieldError('dateOfBirth', dobValidation.errors[0]);
        isValid = false;
    }
    
    // Caste validation
    const caste = document.getElementById('caste').value;
    if (!caste) {
        showFieldError('caste', 'Please select your category');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate education information step
 */
function validateEducationInfo() {
    let isValid = true;
    
    // Highest qualification validation
    const qualification = document.getElementById('highestQualification').value;
    if (!qualification) {
        showFieldError('highestQualification', 'Please select your highest qualification');
        isValid = false;
    }
    
    // Field of study validation
    const fieldOfStudy = document.getElementById('fieldOfStudy').value;
    if (!fieldOfStudy) {
        showFieldError('fieldOfStudy', 'Please select your field of study');
        isValid = false;
    }
    
    // Other field validation (if applicable)
    if (fieldOfStudy === 'other') {
        const otherField = document.getElementById('otherField').value.trim();
        if (!otherField) {
            showFieldError('otherField', 'Please specify your field of study');
            isValid = false;
        }
    }
    
    // Passing year validation
    const passingYear = document.getElementById('passingYear').value;
    if (!passingYear) {
        showFieldError('passingYear', 'Please select your year of passing');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate preferences step
 */
function validatePreferences() {
    let isValid = true;
    
    // Domain of interest validation
    const domainOfInterest = document.getElementById('domainOfInterest').value;
    if (!domainOfInterest) {
        showFieldError('domainOfInterest', 'Please select your domain of interest');
        isValid = false;
    }
    
    return isValid;
}

/**
 * Validate individual field
 */
function validateField(fieldId, value, type) {
    let validation;
    
    switch (type) {
        case 'name':
            validation = validationManager.validateName(value, { required: true });
            break;
        case 'dateOfBirth':
            validation = validationManager.validateDateOfBirth(value, { required: true });
            break;
        default:
            return;
    }
    
    if (!validation.isValid) {
        showFieldError(fieldId, validation.errors[0]);
    } else {
        clearFieldError(fieldId);
    }
}

/**
 * Generate profile summary for final step
 */
function generateProfileSummary() {
    const summaryContainer = document.getElementById('profileSummary');
    if (!summaryContainer) return;
    
    // Collect form data
    const formData = collectFormData();
    
    const summaryHTML = `
        <div class="summary-section">
            <h3 class="summary-title">
                <i class="fas fa-user" aria-hidden="true"></i>
                Personal Information
            </h3>
            <div class="summary-content">
                <div class="summary-item">
                    <div class="summary-label">Full Name</div>
                    <div class="summary-value">${formData.fullName || 'Not provided'}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Date of Birth</div>
                    <div class="summary-value">${formatDate(formData.dateOfBirth) || 'Not provided'}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Category</div>
                    <div class="summary-value">${formatCaste(formData.caste) || 'Not provided'}</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3 class="summary-title">
                <i class="fas fa-graduation-cap" aria-hidden="true"></i>
                Education Details
            </h3>
            <div class="summary-content">
                <div class="summary-item">
                    <div class="summary-label">Highest Qualification</div>
                    <div class="summary-value">${formatQualification(formData.highestQualification) || 'Not provided'}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Field of Study</div>
                    <div class="summary-value">${formatFieldOfStudy(formData.fieldOfStudy, formData.otherField) || 'Not provided'}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Year of Passing</div>
                    <div class="summary-value">${formData.passingYear || 'Not provided'}</div>
                </div>
            </div>
        </div>
        
        <div class="summary-section">
            <h3 class="summary-title">
                <i class="fas fa-heart" aria-hidden="true"></i>
                Preferences
            </h3>
            <div class="summary-content">
                <div class="summary-item">
                    <div class="summary-label">Domain of Interest</div>
                    <div class="summary-value">${formatDomainOfInterest(formData.domainOfInterest) || 'Not provided'}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Notification Frequency</div>
                    <div class="summary-value">${formatNotificationFrequency(formData.notificationFrequency) || 'Immediate'}</div>
                </div>
            </div>
        </div>
    `;
    
    summaryContainer.innerHTML = summaryHTML;
}

/**
 * Collect all form data
 */
function collectFormData() {
    return {
        fullName: document.getElementById('fullName')?.value.trim() || '',
        dateOfBirth: document.getElementById('dateOfBirth')?.value || '',
        caste: document.getElementById('caste')?.value || '',
        highestQualification: document.getElementById('highestQualification')?.value || '',
        fieldOfStudy: document.getElementById('fieldOfStudy')?.value || '',
        otherField: document.getElementById('otherField')?.value.trim() || '',
        passingYear: document.getElementById('passingYear')?.value || '',
        domainOfInterest: document.getElementById('domainOfInterest')?.value || '',
        emailNotifications: document.getElementById('emailNotifications')?.checked || false,
        deadlineReminders: document.getElementById('deadlineReminders')?.checked || false,
        resultNotifications: document.getElementById('resultNotifications')?.checked || false,
        notificationFrequency: document.querySelector('input[name="notificationFrequency"]:checked')?.value || 'immediate'
    };
}

/**
 * Handle form submission
 */
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateCurrentStep()) {
        return;
    }
    
    // Show loading state
    setSubmitLoading(true);
    
    try {
        // Collect form data
        const formData = collectFormData();
        
        // Prepare profile data
        const profileData = {
            fullName: formData.fullName,
            dateOfBirth: formData.dateOfBirth,
            caste: formData.caste,
            educationDetails: JSON.stringify({
                highestQualification: formData.highestQualification,
                fieldOfStudy: formData.fieldOfStudy,
                otherField: formData.otherField,
                passingYear: formData.passingYear
            }),
            domainOfInterest: formData.domainOfInterest,
            preferences: {
                emailNotifications: formData.emailNotifications,
                deadlineReminders: formData.deadlineReminders,
                resultNotifications: formData.resultNotifications,
                notificationFrequency: formData.notificationFrequency
            }
        };
        
        // Update user profile
        const result = authManager.updateProfile(profileData);
        
        if (result.success) {
            // Show success modal
            showSuccessModal();
        } else {
            throw new Error(result.error || 'Failed to update profile');
        }
        
    } catch (error) {
        console.error('Profile submission error:', error);
        showError(error.message || 'Failed to save profile. Please try again.');
        setSubmitLoading(false);
    }
}

/**
 * Show success modal
 */
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Handle keyboard navigation
 */
function handleKeyboardNavigation(e) {
    if (e.key === 'Enter' && e.ctrlKey) {
        // Ctrl+Enter to go to next step or submit
        if (currentStep < totalSteps) {
            nextStep();
        } else {
            const submitButton = document.getElementById('submitButton');
            if (submitButton && !submitButton.disabled) {
                submitButton.click();
            }
        }
    } else if (e.key === 'Escape') {
        // Escape to close modal
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
            activeModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }
}

// ==================== UI HELPER FUNCTIONS ====================

/**
 * Show field error message
 */
function showFieldError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}-error`);
    const field = document.getElementById(fieldId);
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
    
    if (field) {
        field.classList.add('error');
    }
}

/**
 * Clear field error message
 */
function clearFieldError(fieldId) {
    const errorElement = document.getElementById(`${fieldId}-error`);
    const field = document.getElementById(fieldId);
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
    }
    
    if (field) {
        field.classList.remove('error');
    }
}

/**
 * Clear all error messages
 */
function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
    
    const errorFields = document.querySelectorAll('.form-input.error, .form-select.error');
    errorFields.forEach(field => {
        field.classList.remove('error');
    });
    
    // Clear general error
    const generalError = document.getElementById('general-error');
    if (generalError) {
        generalError.textContent = '';
        generalError.style.display = 'none';
    }
}

/**
 * Show general error message
 */
function showError(message) {
    const generalError = document.getElementById('general-error');
    if (generalError) {
        generalError.textContent = message;
        generalError.style.display = 'block';
    }
}

/**
 * Set submit button loading state
 */
function setSubmitLoading(loading) {
    const button = document.getElementById('submitButton');
    const buttonText = button?.querySelector('.btn-text');
    const spinner = button?.querySelector('.btn-spinner');
    
    if (button && buttonText && spinner) {
        button.disabled = loading;
        buttonText.style.display = loading ? 'none' : 'inline';
        spinner.style.display = loading ? 'inline' : 'none';
    }
}

// ==================== FORMATTING FUNCTIONS ====================

/**
 * Format date for display
 */
function formatDate(dateString) {
    if (!dateString) return '';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        return dateString;
    }
}

/**
 * Format caste for display
 */
function formatCaste(caste) {
    const casteMap = {
        'general': 'General',
        'obc': 'OBC (Other Backward Classes)',
        'sc': 'SC (Scheduled Caste)',
        'st': 'ST (Scheduled Tribe)',
        'ews': 'EWS (Economically Weaker Section)'
    };
    
    return casteMap[caste] || caste;
}

/**
 * Format qualification for display
 */
function formatQualification(qualification) {
    const qualificationMap = {
        '10th': '10th Standard',
        '12th': '12th Standard',
        'diploma': 'Diploma',
        'graduation': 'Graduation (Bachelor\'s)',
        'postgraduation': 'Post Graduation (Master\'s)',
        'phd': 'PhD/Doctorate'
    };
    
    return qualificationMap[qualification] || qualification;
}

/**
 * Format field of study for display
 */
function formatFieldOfStudy(fieldOfStudy, otherField) {
    if (fieldOfStudy === 'other' && otherField) {
        return otherField;
    }
    
    const fieldMap = {
        'engineering': 'Engineering & Technology',
        'medical': 'Medical & Health Sciences',
        'commerce': 'Commerce & Management',
        'arts': 'Arts & Humanities',
        'science': 'Pure Sciences',
        'law': 'Law',
        'agriculture': 'Agriculture'
    };
    
    return fieldMap[fieldOfStudy] || fieldOfStudy;
}

/**
 * Format domain of interest for display
 */
function formatDomainOfInterest(domain) {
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
    
    return domainMap[domain] || domain;
}

/**
 * Format notification frequency for display
 */
function formatNotificationFrequency(frequency) {
    const frequencyMap = {
        'immediate': 'Immediate',
        'daily': 'Daily Digest',
        'weekly': 'Weekly Summary'
    };
    
    return frequencyMap[frequency] || frequency;
}

// ==================== GLOBAL FUNCTIONS ====================

/**
 * Logout function (called from header)
 */
function logout() {
    if (authManager) {
        authManager.logout();
    } else {
        window.location.href = 'index.html';
    }
}