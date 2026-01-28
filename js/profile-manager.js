/**
 * ProfileManager Class for Government Exam Information Website
 * Handles profile viewing and editing functionality
 * Requirements: 3.6
 */

class ProfileManager {
    constructor(dataManager, authManager, validationManager) {
        this.dataManager = dataManager;
        this.authManager = authManager;
        this.validationManager = validationManager;
        this.currentUser = null;
        this.isEditing = false;
        
        this.init();
    }

    /**
     * Initialize Profile Manager
     */
    init() {
        this.currentUser = this.authManager.getCurrentUser();
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }
        
        this.setupEventListeners();
    }

    /**
     * Setup event listeners for profile management
     */
    setupEventListeners() {
        // Edit profile button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="edit-profile"]') || 
                e.target.closest('[data-action="edit-profile"]')) {
                e.preventDefault();
                this.showEditProfileModal();
            }
        });

        // Save profile button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="save-profile"]')) {
                e.preventDefault();
                this.saveProfile();
            }
        });

        // Cancel edit button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="cancel-edit"]')) {
                e.preventDefault();
                this.cancelEdit();
            }
        });

        // Close modal button
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action="close-modal"]')) {
                e.preventDefault();
                this.closeEditModal();
            }
        });

        // Form validation on input
        document.addEventListener('input', (e) => {
            if (e.target.matches('#editProfileForm input, #editProfileForm select')) {
                this.validateField(e.target);
            }
        });
    }

    /**
     * Show edit profile modal
     */
    showEditProfileModal() {
        const modal = this.createEditProfileModal();
        document.body.appendChild(modal);
        
        // Populate form with current data
        this.populateEditForm();
        
        // Show modal
        setTimeout(() => {
            modal.style.display = 'flex';
            modal.setAttribute('aria-hidden', 'false');
            
            // Focus first input
            const firstInput = modal.querySelector('input');
            if (firstInput) {
                firstInput.focus();
            }
        }, 10);
    }

    /**
     * Create edit profile modal HTML
     */
    createEditProfileModal() {
        const modal = document.createElement('div');
        modal.className = 'modal profile-edit-modal';
        modal.id = 'editProfileModal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-labelledby', 'edit-profile-title');
        modal.setAttribute('aria-hidden', 'true');
        
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2 id="edit-profile-title" class="modal-title">
                        <i class="fas fa-user-edit" aria-hidden="true"></i>
                        Edit Profile
                    </h2>
                    <button class="modal-close" data-action="close-modal" aria-label="Close modal">
                        <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="editProfileForm" class="profile-edit-form">
                        <div class="form-row">
                            <div class="form-group">
                                <label for="editFullName" class="form-label">
                                    Full Name <span class="required">*</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="editFullName" 
                                    name="fullName"
                                    class="form-input" 
                                    required
                                    placeholder="Enter your full name"
                                >
                                <div class="form-error" id="editFullName-error"></div>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="editEmail" class="form-label">
                                    Email Address
                                </label>
                                <input 
                                    type="email" 
                                    id="editEmail" 
                                    name="email"
                                    class="form-input" 
                                    readonly
                                    title="Email cannot be changed"
                                >
                                <small class="form-help">Email address cannot be changed</small>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="editDateOfBirth" class="form-label">
                                    Date of Birth <span class="required">*</span>
                                </label>
                                <input 
                                    type="date" 
                                    id="editDateOfBirth" 
                                    name="dateOfBirth"
                                    class="form-input" 
                                    required
                                >
                                <div class="form-error" id="editDateOfBirth-error"></div>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="editEducationDetails" class="form-label">
                                    Education Details <span class="required">*</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="editEducationDetails" 
                                    name="educationDetails"
                                    class="form-input" 
                                    required
                                    placeholder="e.g., Bachelor of Engineering"
                                >
                                <div class="form-error" id="editEducationDetails-error"></div>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="editCaste" class="form-label">
                                    Category <span class="required">*</span>
                                </label>
                                <select id="editCaste" name="caste" class="form-select" required>
                                    <option value="">Select Category</option>
                                    <option value="General">General</option>
                                    <option value="OBC">OBC (Other Backward Classes)</option>
                                    <option value="SC">SC (Scheduled Caste)</option>
                                    <option value="ST">ST (Scheduled Tribe)</option>
                                    <option value="EWS">EWS (Economically Weaker Section)</option>
                                </select>
                                <div class="form-error" id="editCaste-error"></div>
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="editDomainOfInterest" class="form-label">
                                    Domain of Interest <span class="required">*</span>
                                </label>
                                <select id="editDomainOfInterest" name="domainOfInterest" class="form-select" required>
                                    <option value="">Select Domain</option>
                                    <option value="engineering">Engineering Services</option>
                                    <option value="medical">Medical Services</option>
                                    <option value="banking">Banking & Finance</option>
                                    <option value="railway">Railway Services</option>
                                    <option value="ssc">Staff Selection Commission (SSC)</option>
                                    <option value="upsc">Union Public Service Commission (UPSC)</option>
                                    <option value="defense">Defense Services</option>
                                    <option value="teaching">Teaching & Education</option>
                                    <option value="police">Police & Security</option>
                                    <option value="judicial">Judicial Services</option>
                                </select>
                                <div class="form-error" id="editDomainOfInterest-error"></div>
                            </div>
                        </div>

                        <div class="form-actions">
                            <button type="button" class="btn btn-secondary" data-action="cancel-edit">
                                <i class="fas fa-times" aria-hidden="true"></i>
                                Cancel
                            </button>
                            <button type="button" class="btn btn-primary" data-action="save-profile">
                                <i class="fas fa-save" aria-hidden="true"></i>
                                Save Changes
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        return modal;
    }

    /**
     * Populate edit form with current user data
     */
    populateEditForm() {
        const form = document.getElementById('editProfileForm');
        if (!form || !this.currentUser.profile) return;

        const profile = this.currentUser.profile;
        
        // Populate form fields
        const fields = {
            'editFullName': profile.fullName || '',
            'editEmail': this.currentUser.email || '',
            'editDateOfBirth': profile.dateOfBirth || '',
            'editEducationDetails': profile.educationDetails || '',
            'editCaste': profile.caste || '',
            'editDomainOfInterest': profile.domainOfInterest || ''
        };

        Object.entries(fields).forEach(([fieldId, value]) => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.value = value;
            }
        });
    }

    /**
     * Validate individual form field
     */
    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        const errorElement = document.getElementById(`${field.id}-error`);
        
        let isValid = true;
        let errorMessage = '';

        // Clear previous error
        field.classList.remove('error');
        if (errorElement) {
            errorElement.textContent = '';
        }

        // Validate based on field type
        switch (fieldName) {
            case 'fullName':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Full name is required';
                } else if (value.length < 2) {
                    isValid = false;
                    errorMessage = 'Full name must be at least 2 characters long';
                } else if (!/^[a-zA-Z\s.'-]+$/.test(value)) {
                    isValid = false;
                    errorMessage = 'Full name can only contain letters, spaces, dots, hyphens, and apostrophes';
                }
                break;

            case 'dateOfBirth':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Date of birth is required';
                } else if (!this.validationManager.isValidDate(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid date';
                } else if (!this.validationManager.isValidAge(value)) {
                    isValid = false;
                    errorMessage = 'Age must be between 16 and 65 years';
                }
                break;

            case 'educationDetails':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Education details are required';
                } else if (value.length < 3) {
                    isValid = false;
                    errorMessage = 'Education details must be at least 3 characters long';
                }
                break;

            case 'caste':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Category selection is required';
                }
                break;

            case 'domainOfInterest':
                if (!value) {
                    isValid = false;
                    errorMessage = 'Domain of interest is required';
                }
                break;
        }

        // Show error if validation failed
        if (!isValid) {
            field.classList.add('error');
            if (errorElement) {
                errorElement.textContent = errorMessage;
            }
        }

        return isValid;
    }

    /**
     * Validate entire form
     */
    validateForm() {
        const form = document.getElementById('editProfileForm');
        if (!form) return false;

        const fields = form.querySelectorAll('input[required], select[required]');
        let isFormValid = true;

        fields.forEach(field => {
            const isFieldValid = this.validateField(field);
            if (!isFieldValid) {
                isFormValid = false;
            }
        });

        return isFormValid;
    }

    /**
     * Save profile changes
     */
    async saveProfile() {
        try {
            // Validate form
            if (!this.validateForm()) {
                this.showNotification('Please fix the errors before saving', 'error');
                return;
            }

            // Show loading state
            const saveButton = document.querySelector('[data-action="save-profile"]');
            const originalText = saveButton.innerHTML;
            saveButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
            saveButton.disabled = true;

            // Get form data
            const form = document.getElementById('editProfileForm');
            const formData = new FormData(form);
            
            const profileData = {
                fullName: formData.get('fullName').trim(),
                dateOfBirth: formData.get('dateOfBirth'),
                educationDetails: formData.get('educationDetails').trim(),
                caste: formData.get('caste'),
                domainOfInterest: formData.get('domainOfInterest')
            };

            // Update profile in database
            const updatedUser = this.dataManager.updateUserProfile(this.currentUser.id, profileData);
            
            if (updatedUser) {
                // Update current user object
                this.currentUser = updatedUser;
                
                // Update session
                this.authManager.updateCurrentUser(updatedUser);
                
                // Close modal
                this.closeEditModal();
                
                // Show success message
                this.showNotification('Profile updated successfully!', 'success');
                
                // Refresh dashboard if UIController is available
                if (window.GovExamApp && window.GovExamApp.uiController) {
                    window.GovExamApp.uiController.currentUser = updatedUser;
                    window.GovExamApp.uiController.renderUserHeader();
                    window.GovExamApp.uiController.renderProfileSummary();
                    window.GovExamApp.uiController.renderUserDashboard();
                }
                
                // Update any profile displays on the page
                this.updateProfileDisplays();
                
            } else {
                throw new Error('Failed to update profile');
            }

        } catch (error) {
            console.error('Error saving profile:', error);
            this.showNotification('Failed to save profile. Please try again.', 'error');
        } finally {
            // Restore button state
            const saveButton = document.querySelector('[data-action="save-profile"]');
            if (saveButton) {
                saveButton.innerHTML = originalText;
                saveButton.disabled = false;
            }
        }
    }

    /**
     * Cancel profile editing
     */
    cancelEdit() {
        this.closeEditModal();
    }

    /**
     * Close edit profile modal
     */
    closeEditModal() {
        const modal = document.getElementById('editProfileModal');
        if (modal) {
            modal.style.display = 'none';
            modal.setAttribute('aria-hidden', 'true');
            
            // Remove modal from DOM after animation
            setTimeout(() => {
                if (modal.parentElement) {
                    modal.remove();
                }
            }, 300);
        }
    }

    /**
     * Update profile displays throughout the page
     */
    updateProfileDisplays() {
        const profile = this.currentUser.profile;
        
        // Update user name displays
        const userNameElements = document.querySelectorAll('#userName, #userNameNav, #welcomeUserName');
        userNameElements.forEach(element => {
            if (element && profile.fullName) {
                element.textContent = profile.fullName;
            }
        });

        // Update domain displays
        const userDomainElements = document.querySelectorAll('#userDomain');
        userDomainElements.forEach(element => {
            if (element && profile.domainOfInterest) {
                element.textContent = this.formatDomainOfInterest(profile.domainOfInterest);
            }
        });

        // Update email displays
        const userEmailElements = document.querySelectorAll('#userEmail');
        userEmailElements.forEach(element => {
            if (element) {
                element.textContent = this.currentUser.email;
            }
        });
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
     * Show notification message
     */
    showNotification(message, type = 'info') {
        if (window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, type);
        } else {
            // Fallback notification
            alert(message);
        }
    }

    /**
     * Get current user profile data
     */
    getCurrentProfile() {
        return this.currentUser ? this.currentUser.profile : null;
    }

    /**
     * Check if profile is complete
     */
    isProfileComplete() {
        return this.currentUser ? this.currentUser.isProfileComplete : false;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProfileManager;
} else if (typeof window !== 'undefined') {
    window.ProfileManager = ProfileManager;
}