/**
 * User and Exam Data Models for Government Exam Information Website
 * Provides data validation, serialization, and integrity checks
 * Requirements: 2.2, 5.5
 */

/**
 * User Model Class
 * Handles user data validation, serialization, and integrity checks
 */
class User {
    constructor(userData = {}) {
        this.id = userData.id || null;
        this.email = userData.email || '';
        this.password = userData.password || '';
        this.role = userData.role || 'user';
        this.profile = {
            fullName: userData.profile?.fullName || '',
            dateOfBirth: userData.profile?.dateOfBirth || '',
            educationDetails: userData.profile?.educationDetails || '',
            caste: userData.profile?.caste || '',
            domainOfInterest: userData.profile?.domainOfInterest || ''
        };
        this.createdAt = userData.createdAt || null;
        this.updatedAt = userData.updatedAt || null;
        this.lastLogin = userData.lastLogin || null;
        this.isProfileComplete = userData.isProfileComplete || false;
    }

    /**
     * Validate user data
     * @returns {Object} Validation result with isValid boolean and errors array
     */
    validate() {
        const errors = [];

        // Email validation
        if (!this.email || !this.isValidEmail(this.email)) {
            errors.push('Valid email address is required');
        }

        // Password validation (only if password is provided)
        if (this.password && !this.isValidPassword(this.password)) {
            errors.push('Password must be at least 8 characters long and contain letters and numbers');
        }

        // Role validation
        if (!this.role || !['user', 'admin'].includes(this.role)) {
            errors.push('Role must be either "user" or "admin"');
        }

        // Profile validation if profile data exists
        const profileValidation = this.validateProfile();
        if (!profileValidation.isValid) {
            errors.push(...profileValidation.errors);
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate profile data
     * @returns {Object} Validation result with isValid boolean and errors array
     */
    validateProfile() {
        const errors = [];

        // Full name validation
        if (this.profile.fullName && !this.isValidName(this.profile.fullName)) {
            errors.push('Full name must be at least 2 characters long and contain only letters and spaces');
        }

        // Date of birth validation
        if (this.profile.dateOfBirth && !this.isValidDateOfBirth(this.profile.dateOfBirth)) {
            errors.push('Date of birth must be a valid date and age must be between 16 and 65 years');
        }

        // Education details validation
        if (this.profile.educationDetails && this.profile.educationDetails.trim().length < 3) {
            errors.push('Education details must be at least 3 characters long');
        }

        // Caste validation (if provided)
        if (this.profile.caste && this.profile.caste.trim().length < 2) {
            errors.push('Caste must be at least 2 characters long');
        }

        // Domain of interest validation
        if (this.profile.domainOfInterest && this.profile.domainOfInterest.trim().length < 2) {
            errors.push('Domain of interest must be at least 2 characters long');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Check if profile is complete
     * @returns {boolean} True if all required profile fields are filled
     */
    checkProfileCompleteness() {
        const requiredFields = ['fullName', 'dateOfBirth', 'educationDetails', 'caste', 'domainOfInterest'];
        const isComplete = requiredFields.every(field => 
            this.profile[field] && this.profile[field].toString().trim().length > 0
        );
        
        this.isProfileComplete = isComplete;
        return isComplete;
    }

    /**
     * Serialize user data for Local Storage
     * @returns {string} JSON string representation of user data
     */
    serialize() {
        try {
            const userData = {
                id: this.id,
                email: this.email,
                password: this.password,
                role: this.role,
                profile: { ...this.profile },
                createdAt: this.createdAt,
                updatedAt: this.updatedAt,
                lastLogin: this.lastLogin,
                isProfileComplete: this.isProfileComplete
            };

            return JSON.stringify(userData);
        } catch (error) {
            throw new Error(`User serialization failed: ${error.message}`);
        }
    }

    /**
     * Deserialize user data from Local Storage
     * @param {string} jsonString JSON string representation of user data
     * @returns {User} User instance
     */
    static deserialize(jsonString) {
        try {
            const userData = JSON.parse(jsonString);
            return new User(userData);
        } catch (error) {
            throw new Error(`User deserialization failed: ${error.message}`);
        }
    }

    /**
     * Check data integrity
     * @returns {Object} Integrity check result with isValid boolean and errors array
     */
    checkIntegrity() {
        const errors = [];

        // Check required fields
        if (!this.id) {
            errors.push('User ID is missing');
        }

        if (!this.email) {
            errors.push('Email is missing');
        }

        if (!this.role) {
            errors.push('Role is missing');
        }

        // Check data types
        if (this.id && typeof this.id !== 'string') {
            errors.push('User ID must be a string');
        }

        if (this.email && typeof this.email !== 'string') {
            errors.push('Email must be a string');
        }

        if (this.profile && typeof this.profile !== 'object') {
            errors.push('Profile must be an object');
        }

        // Check timestamps
        if (this.createdAt && !this.isValidTimestamp(this.createdAt)) {
            errors.push('Created timestamp is invalid');
        }

        if (this.updatedAt && !this.isValidTimestamp(this.updatedAt)) {
            errors.push('Updated timestamp is invalid');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get user data without sensitive information
     * @returns {Object} User data without password
     */
    toSafeObject() {
        const { password, ...safeUserData } = this;
        return safeUserData;
    }

    /**
     * Update profile data
     * @param {Object} profileData New profile data
     * @returns {boolean} True if update was successful
     */
    updateProfile(profileData) {
        try {
            // Validate new profile data
            const tempUser = new User({ profile: profileData });
            const validation = tempUser.validateProfile();
            
            if (!validation.isValid) {
                throw new Error(`Profile validation failed: ${validation.errors.join(', ')}`);
            }

            // Update profile
            this.profile = { ...this.profile, ...profileData };
            this.updatedAt = new Date().toISOString();
            this.checkProfileCompleteness();

            return true;
        } catch (error) {
            console.error('Profile update failed:', error);
            return false;
        }
    }

    // ==================== VALIDATION HELPER METHODS ====================

    /**
     * Validate email format
     * @param {string} email Email address to validate
     * @returns {boolean} True if email is valid
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     * @param {string} password Password to validate
     * @returns {boolean} True if password is valid
     */
    isValidPassword(password) {
        // At least 8 characters, contains letters and numbers
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{8,}$/;
        return passwordRegex.test(password);
    }

    /**
     * Validate name format
     * @param {string} name Name to validate
     * @returns {boolean} True if name is valid
     */
    isValidName(name) {
        // At least 2 characters, only letters, spaces, and common name characters
        const nameRegex = /^[A-Za-z\s\-\.]{2,}$/;
        return nameRegex.test(name.trim());
    }

    /**
     * Validate date of birth
     * @param {string} dateOfBirth Date string to validate
     * @returns {boolean} True if date is valid and age is appropriate
     */
    isValidDateOfBirth(dateOfBirth) {
        try {
            const birthDate = new Date(dateOfBirth);
            
            // Check if date is valid
            if (isNaN(birthDate.getTime())) {
                return false;
            }

            // Check age range (16-65 years)
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            return age >= 16 && age <= 65;
        } catch (error) {
            return false;
        }
    }

    /**
     * Validate timestamp format
     * @param {string} timestamp Timestamp to validate
     * @returns {boolean} True if timestamp is valid
     */
    isValidTimestamp(timestamp) {
        try {
            const date = new Date(timestamp);
            return date instanceof Date && !isNaN(date.getTime());
        } catch (error) {
            return false;
        }
    }
}

/**
 * Exam Model Class
 * Handles exam data validation, serialization, and integrity checks
 */
class Exam {
    constructor(examData = {}) {
        this.id = examData.id || null;
        this.title = examData.title || '';
        this.description = examData.description || '';
        this.domain = examData.domain || '';
        this.applicationFee = examData.applicationFee || 0;
        this.applicationDeadline = examData.applicationDeadline || '';
        this.examDate = examData.examDate || '';
        this.resultDate = examData.resultDate || '';
        this.eligibilityCriteria = examData.eligibilityCriteria || [];
        this.isActive = examData.isActive !== undefined ? examData.isActive : true;
        this.createdBy = examData.createdBy || '';
        this.createdAt = examData.createdAt || null;
        this.updatedAt = examData.updatedAt || null;
    }

    /**
     * Validate exam data
     * @returns {Object} Validation result with isValid boolean and errors array
     */
    validate() {
        const errors = [];

        // Title validation
        if (!this.title || this.title.trim().length < 3) {
            errors.push('Exam title must be at least 3 characters long');
        }

        // Description validation
        if (!this.description || this.description.trim().length < 10) {
            errors.push('Exam description must be at least 10 characters long');
        }

        // Domain validation
        if (!this.domain || this.domain.trim().length < 2) {
            errors.push('Exam domain must be at least 2 characters long');
        }

        // Application fee validation
        if (this.applicationFee !== undefined && (isNaN(this.applicationFee) || this.applicationFee < 0)) {
            errors.push('Application fee must be a valid non-negative number');
        }

        // Date validations
        if (this.applicationDeadline && !this.isValidDate(this.applicationDeadline)) {
            errors.push('Application deadline must be a valid date');
        }

        if (this.examDate && !this.isValidDate(this.examDate)) {
            errors.push('Exam date must be a valid date');
        }

        if (this.resultDate && !this.isValidDate(this.resultDate)) {
            errors.push('Result date must be a valid date');
        }

        // Date logic validation
        if (this.applicationDeadline && this.examDate) {
            if (new Date(this.applicationDeadline) >= new Date(this.examDate)) {
                errors.push('Application deadline must be before exam date');
            }
        }

        if (this.examDate && this.resultDate) {
            if (new Date(this.examDate) >= new Date(this.resultDate)) {
                errors.push('Exam date must be before result date');
            }
        }

        // Eligibility criteria validation
        if (this.eligibilityCriteria && !Array.isArray(this.eligibilityCriteria)) {
            errors.push('Eligibility criteria must be an array');
        }

        if (this.eligibilityCriteria && this.eligibilityCriteria.length === 0) {
            errors.push('At least one eligibility criterion is required');
        }

        // Created by validation
        if (!this.createdBy || this.createdBy.trim().length === 0) {
            errors.push('Created by field is required');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Serialize exam data for Local Storage
     * @returns {string} JSON string representation of exam data
     */
    serialize() {
        try {
            const examData = {
                id: this.id,
                title: this.title,
                description: this.description,
                domain: this.domain,
                applicationFee: this.applicationFee,
                applicationDeadline: this.applicationDeadline,
                examDate: this.examDate,
                resultDate: this.resultDate,
                eligibilityCriteria: [...this.eligibilityCriteria],
                isActive: this.isActive,
                createdBy: this.createdBy,
                createdAt: this.createdAt,
                updatedAt: this.updatedAt
            };

            return JSON.stringify(examData);
        } catch (error) {
            throw new Error(`Exam serialization failed: ${error.message}`);
        }
    }

    /**
     * Deserialize exam data from Local Storage
     * @param {string} jsonString JSON string representation of exam data
     * @returns {Exam} Exam instance
     */
    static deserialize(jsonString) {
        try {
            const examData = JSON.parse(jsonString);
            return new Exam(examData);
        } catch (error) {
            throw new Error(`Exam deserialization failed: ${error.message}`);
        }
    }

    /**
     * Check data integrity
     * @returns {Object} Integrity check result with isValid boolean and errors array
     */
    checkIntegrity() {
        const errors = [];

        // Check required fields
        if (!this.id) {
            errors.push('Exam ID is missing');
        }

        if (!this.title) {
            errors.push('Exam title is missing');
        }

        if (!this.domain) {
            errors.push('Exam domain is missing');
        }

        // Check data types
        if (this.id && typeof this.id !== 'string') {
            errors.push('Exam ID must be a string');
        }

        if (this.title && typeof this.title !== 'string') {
            errors.push('Exam title must be a string');
        }

        if (this.applicationFee !== undefined && typeof this.applicationFee !== 'number') {
            errors.push('Application fee must be a number');
        }

        if (this.eligibilityCriteria && !Array.isArray(this.eligibilityCriteria)) {
            errors.push('Eligibility criteria must be an array');
        }

        if (this.isActive !== undefined && typeof this.isActive !== 'boolean') {
            errors.push('isActive must be a boolean');
        }

        // Check timestamps
        if (this.createdAt && !this.isValidTimestamp(this.createdAt)) {
            errors.push('Created timestamp is invalid');
        }

        if (this.updatedAt && !this.isValidTimestamp(this.updatedAt)) {
            errors.push('Updated timestamp is invalid');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Check if exam is upcoming
     * @returns {boolean} True if exam date is in the future
     */
    isUpcoming() {
        if (!this.examDate) return false;
        return new Date(this.examDate) > new Date();
    }

    /**
     * Check if results are available
     * @returns {boolean} True if result date has passed
     */
    hasResults() {
        if (!this.resultDate) return false;
        return new Date(this.resultDate) <= new Date();
    }

    /**
     * Check if applications are open
     * @returns {boolean} True if application deadline has not passed
     */
    isApplicationOpen() {
        if (!this.applicationDeadline) return false;
        return new Date(this.applicationDeadline) > new Date();
    }

    /**
     * Get exam status
     * @returns {string} Status of the exam (upcoming, ongoing, completed, results_available)
     */
    getStatus() {
        const now = new Date();
        const examDate = new Date(this.examDate);
        const resultDate = this.resultDate ? new Date(this.resultDate) : null;

        if (resultDate && now >= resultDate) {
            return 'results_available';
        } else if (now >= examDate) {
            return 'completed';
        } else if (now < examDate) {
            return 'upcoming';
        } else {
            return 'ongoing';
        }
    }

    /**
     * Update exam data
     * @param {Object} examData New exam data
     * @returns {boolean} True if update was successful
     */
    updateExam(examData) {
        try {
            // Create temporary exam with new data for validation
            const tempExam = new Exam({ ...this, ...examData });
            const validation = tempExam.validate();
            
            if (!validation.isValid) {
                throw new Error(`Exam validation failed: ${validation.errors.join(', ')}`);
            }

            // Update exam data
            Object.assign(this, examData);
            this.updatedAt = new Date().toISOString();

            return true;
        } catch (error) {
            console.error('Exam update failed:', error);
            return false;
        }
    }

    // ==================== VALIDATION HELPER METHODS ====================

    /**
     * Validate date format
     * @param {string} dateString Date string to validate
     * @returns {boolean} True if date is valid
     */
    isValidDate(dateString) {
        try {
            const date = new Date(dateString);
            return date instanceof Date && !isNaN(date.getTime());
        } catch (error) {
            return false;
        }
    }

    /**
     * Validate timestamp format
     * @param {string} timestamp Timestamp to validate
     * @returns {boolean} True if timestamp is valid
     */
    isValidTimestamp(timestamp) {
        try {
            const date = new Date(timestamp);
            return date instanceof Date && !isNaN(date.getTime());
        } catch (error) {
            return false;
        }
    }
}

/**
 * Data Corruption Detection Utility
 * Provides methods to detect and handle data corruption in Local Storage
 */
class DataIntegrityChecker {
    /**
     * Check integrity of all stored data
     * @param {DataManager} dataManager DataManager instance
     * @returns {Object} Integrity check result
     */
    static checkAllData(dataManager) {
        const results = {
            isValid: true,
            errors: [],
            warnings: [],
            corruptedItems: []
        };

        try {
            // Check users data
            const users = dataManager.getItem(dataManager.storageKeys.USERS) || [];
            if (Array.isArray(users)) {
                users.forEach((userData, index) => {
                    try {
                        const user = new User(userData);
                        const integrity = user.checkIntegrity();
                        if (!integrity.isValid) {
                            results.isValid = false;
                            results.errors.push(`User ${index}: ${integrity.errors.join(', ')}`);
                            results.corruptedItems.push({ type: 'user', index, id: userData.id });
                        }
                    } catch (error) {
                        results.isValid = false;
                        results.errors.push(`User ${index}: Failed to validate - ${error.message}`);
                        results.corruptedItems.push({ type: 'user', index, id: userData.id });
                    }
                });
            } else {
                results.isValid = false;
                results.errors.push('Users data is not an array');
            }

            // Check exams data
            const exams = dataManager.getItem(dataManager.storageKeys.EXAMS) || [];
            if (Array.isArray(exams)) {
                exams.forEach((examData, index) => {
                    try {
                        const exam = new Exam(examData);
                        const integrity = exam.checkIntegrity();
                        if (!integrity.isValid) {
                            results.isValid = false;
                            results.errors.push(`Exam ${index}: ${integrity.errors.join(', ')}`);
                            results.corruptedItems.push({ type: 'exam', index, id: examData.id });
                        }
                    } catch (error) {
                        results.isValid = false;
                        results.errors.push(`Exam ${index}: Failed to validate - ${error.message}`);
                        results.corruptedItems.push({ type: 'exam', index, id: examData.id });
                    }
                });
            } else {
                results.isValid = false;
                results.errors.push('Exams data is not an array');
            }

            // Check session data
            const session = dataManager.getCurrentSession();
            if (session) {
                if (!session.userId || !session.email) {
                    results.warnings.push('Session data is incomplete');
                }
            }

        } catch (error) {
            results.isValid = false;
            results.errors.push(`Data integrity check failed: ${error.message}`);
        }

        return results;
    }

    /**
     * Attempt to repair corrupted data
     * @param {DataManager} dataManager DataManager instance
     * @param {Array} corruptedItems List of corrupted items
     * @returns {Object} Repair result
     */
    static repairCorruptedData(dataManager, corruptedItems) {
        const results = {
            repaired: 0,
            removed: 0,
            failed: 0,
            errors: []
        };

        try {
            const userCorruptions = corruptedItems.filter(item => item.type === 'user');
            const examCorruptions = corruptedItems.filter(item => item.type === 'exam');

            // Repair users
            if (userCorruptions.length > 0) {
                const users = dataManager.getItem(dataManager.storageKeys.USERS) || [];
                const validUsers = users.filter((user, index) => {
                    const isCorrupted = userCorruptions.some(corruption => corruption.index === index);
                    if (isCorrupted) {
                        results.removed++;
                        return false;
                    }
                    return true;
                });
                dataManager.setItem(dataManager.storageKeys.USERS, validUsers);
            }

            // Repair exams
            if (examCorruptions.length > 0) {
                const exams = dataManager.getItem(dataManager.storageKeys.EXAMS) || [];
                const validExams = exams.filter((exam, index) => {
                    const isCorrupted = examCorruptions.some(corruption => corruption.index === index);
                    if (isCorrupted) {
                        results.removed++;
                        return false;
                    }
                    return true;
                });
                dataManager.setItem(dataManager.storageKeys.EXAMS, validExams);
            }

        } catch (error) {
            results.failed++;
            results.errors.push(`Repair failed: ${error.message}`);
        }

        return results;
    }
}

// Export classes for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { User, Exam, DataIntegrityChecker };
} else if (typeof window !== 'undefined') {
    window.User = User;
    window.Exam = Exam;
    window.DataIntegrityChecker = DataIntegrityChecker;
}