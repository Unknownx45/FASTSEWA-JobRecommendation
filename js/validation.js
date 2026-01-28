/**
 * ValidationManager Class for Government Exam Information Website
 * Provides comprehensive form validation, input sanitization, and security validation
 * Requirements: 8.2, 8.4
 */

class ValidationManager {
    constructor() {
        // Validation rules configuration
        this.rules = {
            email: {
                required: true,
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                maxLength: 254,
                message: 'Please enter a valid email address'
            },
            password: {
                required: true,
                minLength: 8,
                maxLength: 128,
                patterns: {
                    uppercase: /[A-Z]/,
                    lowercase: /[a-z]/,
                    number: /\d/,
                    special: /[!@#$%^&*(),.?":{}|<>]/
                },
                message: 'Password must be at least 8 characters with uppercase, lowercase, and number'
            },
            name: {
                required: true,
                minLength: 2,
                maxLength: 100,
                pattern: /^[A-Za-z\s\-\.\']+$/,
                message: 'Name must contain only letters, spaces, hyphens, dots, and apostrophes'
            },
            dateOfBirth: {
                required: true,
                minAge: 16,
                maxAge: 65,
                message: 'Age must be between 16 and 65 years'
            },
            phone: {
                required: false,
                pattern: /^[\+]?[1-9][\d]{0,15}$/,
                message: 'Please enter a valid phone number'
            },
            text: {
                required: false,
                minLength: 1,
                maxLength: 1000,
                message: 'Text is too long'
            }
        };

        // Common validation messages
        this.messages = {
            required: 'This field is required',
            email: 'Please enter a valid email address',
            minLength: 'Must be at least {min} characters long',
            maxLength: 'Must be no more than {max} characters long',
            pattern: 'Invalid format',
            dateInvalid: 'Please enter a valid date',
            ageRange: 'Age must be between {min} and {max} years',
            passwordWeak: 'Password is too weak',
            mismatch: 'Fields do not match'
        };

        // Sanitization patterns
        this.sanitizePatterns = {
            html: /<[^>]*>/g,
            script: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
            sql: /('|(\\')|(;)|(\\)|(--)|(\s*(union|select|insert|delete|update|drop|create|alter|exec|execute)\s*)/gi,
            xss: /[<>\"'&]/g
        };
    }

    /**
     * Validate email format and requirements
     * @param {string} email Email address to validate
     * @param {Object} options Validation options
     * @returns {Object} Validation result
     */
    validateEmail(email, options = {}) {
        const rules = { ...this.rules.email, ...options };
        const errors = [];

        // Required check
        if (rules.required && (!email || email.trim().length === 0)) {
            errors.push(this.messages.required);
        }

        if (email && email.trim().length > 0) {
            const trimmedEmail = email.trim().toLowerCase();

            // Length check
            if (trimmedEmail.length > rules.maxLength) {
                errors.push(this.formatMessage(this.messages.maxLength, { max: rules.maxLength }));
            }

            // Format check
            if (!rules.pattern.test(trimmedEmail)) {
                errors.push(rules.message);
            }

            // Additional email-specific checks
            if (trimmedEmail.includes('..')) {
                errors.push('Email cannot contain consecutive dots');
            }

            if (trimmedEmail.startsWith('.') || trimmedEmail.endsWith('.')) {
                errors.push('Email cannot start or end with a dot');
            }

            // Check for common typos
            const commonDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
            const domain = trimmedEmail.split('@')[1];
            if (domain && this.isTypoInDomain(domain, commonDomains)) {
                errors.push(`Did you mean one of: ${commonDomains.join(', ')}?`);
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            sanitizedValue: email ? email.trim().toLowerCase() : ''
        };
    }

    /**
     * Validate password strength and requirements
     * @param {string} password Password to validate
     * @param {Object} options Validation options
     * @returns {Object} Validation result with strength assessment
     */
    validatePassword(password, options = {}) {
        const rules = { ...this.rules.password, ...options };
        const errors = [];
        const requirements = {
            minLength: false,
            hasUpperCase: false,
            hasLowerCase: false,
            hasNumbers: false,
            hasSpecialChar: false
        };

        // Required check
        if (rules.required && (!password || password.length === 0)) {
            errors.push(this.messages.required);
        }

        if (password && password.length > 0) {
            // Length checks
            if (password.length < rules.minLength) {
                errors.push(this.formatMessage(this.messages.minLength, { min: rules.minLength }));
            } else {
                requirements.minLength = true;
            }

            if (password.length > rules.maxLength) {
                errors.push(this.formatMessage(this.messages.maxLength, { max: rules.maxLength }));
            }

            // Pattern checks
            if (rules.patterns.uppercase.test(password)) {
                requirements.hasUpperCase = true;
            } else {
                errors.push('Password must contain at least one uppercase letter');
            }

            if (rules.patterns.lowercase.test(password)) {
                requirements.hasLowerCase = true;
            } else {
                errors.push('Password must contain at least one lowercase letter');
            }

            if (rules.patterns.number.test(password)) {
                requirements.hasNumbers = true;
            } else {
                errors.push('Password must contain at least one number');
            }

            if (rules.patterns.special.test(password)) {
                requirements.hasSpecialChar = true;
            }

            // Check for common weak passwords
            if (this.isCommonPassword(password)) {
                errors.push('This password is too common. Please choose a more unique password.');
            }

            // Check for sequential characters
            if (this.hasSequentialChars(password)) {
                errors.push('Password should not contain sequential characters (e.g., 123, abc)');
            }

            // Check for repeated characters
            if (this.hasRepeatedChars(password)) {
                errors.push('Password should not contain too many repeated characters');
            }
        }

        // Calculate strength score
        const strength = this.calculatePasswordStrength(password, requirements);

        return {
            isValid: errors.length === 0,
            errors,
            strength,
            requirements,
            score: this.getPasswordScore(requirements)
        };
    }

    /**
     * Validate name fields (full name, first name, last name)
     * @param {string} name Name to validate
     * @param {Object} options Validation options
     * @returns {Object} Validation result
     */
    validateName(name, options = {}) {
        const rules = { ...this.rules.name, ...options };
        const errors = [];

        // Required check
        if (rules.required && (!name || name.trim().length === 0)) {
            errors.push(this.messages.required);
        }

        if (name && name.trim().length > 0) {
            const trimmedName = name.trim();

            // Length checks
            if (trimmedName.length < rules.minLength) {
                errors.push(this.formatMessage(this.messages.minLength, { min: rules.minLength }));
            }

            if (trimmedName.length > rules.maxLength) {
                errors.push(this.formatMessage(this.messages.maxLength, { max: rules.maxLength }));
            }

            // Pattern check
            if (!rules.pattern.test(trimmedName)) {
                errors.push(rules.message);
            }

            // Additional name-specific checks
            if (trimmedName.includes('  ')) {
                errors.push('Name cannot contain multiple consecutive spaces');
            }

            if (/^\s|\s$/.test(name)) {
                errors.push('Name cannot start or end with spaces');
            }

            // Check for suspicious patterns
            if (/\d/.test(trimmedName)) {
                errors.push('Name should not contain numbers');
            }

            if (trimmedName.length < 2) {
                errors.push('Name is too short');
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            sanitizedValue: name ? this.sanitizeName(name.trim()) : ''
        };
    }

    /**
     * Validate date of birth with age range checking
     * @param {string|Date} dateOfBirth Date of birth to validate
     * @param {Object} options Validation options
     * @returns {Object} Validation result
     */
    validateDateOfBirth(dateOfBirth, options = {}) {
        const rules = { ...this.rules.dateOfBirth, ...options };
        const errors = [];

        // Required check
        if (rules.required && (!dateOfBirth || dateOfBirth.toString().trim().length === 0)) {
            errors.push(this.messages.required);
        }

        if (dateOfBirth) {
            let date;
            
            // Parse date
            if (dateOfBirth instanceof Date) {
                date = dateOfBirth;
            } else {
                date = new Date(dateOfBirth);
            }

            // Check if date is valid
            if (isNaN(date.getTime())) {
                errors.push(this.messages.dateInvalid);
            } else {
                const today = new Date();
                const age = this.calculateAge(date, today);

                // Future date check
                if (date > today) {
                    errors.push('Date of birth cannot be in the future');
                }

                // Age range check
                if (age < rules.minAge) {
                    errors.push(this.formatMessage(this.messages.ageRange, { 
                        min: rules.minAge, 
                        max: rules.maxAge 
                    }));
                }

                if (age > rules.maxAge) {
                    errors.push(this.formatMessage(this.messages.ageRange, { 
                        min: rules.minAge, 
                        max: rules.maxAge 
                    }));
                }

                // Reasonable date range (not too far in the past)
                const minDate = new Date();
                minDate.setFullYear(today.getFullYear() - rules.maxAge - 10);
                
                if (date < minDate) {
                    errors.push('Please enter a valid date of birth');
                }
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            age: dateOfBirth ? this.calculateAge(new Date(dateOfBirth)) : null,
            sanitizedValue: dateOfBirth ? new Date(dateOfBirth).toISOString().split('T')[0] : ''
        };
    }

    /**
     * Validate phone number
     * @param {string} phone Phone number to validate
     * @param {Object} options Validation options
     * @returns {Object} Validation result
     */
    validatePhone(phone, options = {}) {
        const rules = { ...this.rules.phone, ...options };
        const errors = [];

        // Required check
        if (rules.required && (!phone || phone.trim().length === 0)) {
            errors.push(this.messages.required);
        }

        if (phone && phone.trim().length > 0) {
            const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');

            // Pattern check
            if (!rules.pattern.test(cleanPhone)) {
                errors.push(rules.message);
            }

            // Length check
            if (cleanPhone.length < 10 || cleanPhone.length > 15) {
                errors.push('Phone number must be between 10 and 15 digits');
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            sanitizedValue: phone ? this.sanitizePhone(phone.trim()) : ''
        };
    }

    /**
     * Validate required field completion
     * @param {Array} fields Array of field objects with name and value
     * @returns {Object} Validation result
     */
    validateRequiredFields(fields) {
        const errors = [];
        const missingFields = [];

        fields.forEach(field => {
            if (!field.value || field.value.toString().trim().length === 0) {
                missingFields.push(field.name);
                errors.push(`${field.displayName || field.name} is required`);
            }
        });

        return {
            isValid: errors.length === 0,
            errors,
            missingFields
        };
    }

    /**
     * Validate form data against schema
     * @param {Object} data Form data to validate
     * @param {Object} schema Validation schema
     * @returns {Object} Validation result
     */
    validateForm(data, schema) {
        const errors = {};
        const sanitizedData = {};
        let isValid = true;

        Object.keys(schema).forEach(fieldName => {
            const fieldRules = schema[fieldName];
            const fieldValue = data[fieldName];
            let result;

            // Apply appropriate validation based on field type
            switch (fieldRules.type) {
                case 'email':
                    result = this.validateEmail(fieldValue, fieldRules);
                    break;
                case 'password':
                    result = this.validatePassword(fieldValue, fieldRules);
                    break;
                case 'name':
                    result = this.validateName(fieldValue, fieldRules);
                    break;
                case 'dateOfBirth':
                    result = this.validateDateOfBirth(fieldValue, fieldRules);
                    break;
                case 'phone':
                    result = this.validatePhone(fieldValue, fieldRules);
                    break;
                case 'text':
                    result = this.validateText(fieldValue, fieldRules);
                    break;
                default:
                    result = this.validateGeneric(fieldValue, fieldRules);
            }

            if (!result.isValid) {
                errors[fieldName] = result.errors;
                isValid = false;
            }

            sanitizedData[fieldName] = result.sanitizedValue !== undefined ? 
                result.sanitizedValue : fieldValue;
        });

        return {
            isValid,
            errors,
            sanitizedData
        };
    }

    // ==================== SANITIZATION METHODS ====================

    /**
     * Sanitize HTML input to prevent XSS attacks
     * @param {string} input Input string to sanitize
     * @returns {string} Sanitized string
     */
    sanitizeHtml(input) {
        if (!input || typeof input !== 'string') return '';
        
        return input
            .replace(this.sanitizePatterns.script, '')
            .replace(this.sanitizePatterns.html, '')
            .replace(this.sanitizePatterns.xss, (match) => {
                const entities = {
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#x27;',
                    '&': '&amp;'
                };
                return entities[match] || match;
            });
    }

    /**
     * Sanitize input for SQL injection prevention
     * @param {string} input Input string to sanitize
     * @returns {string} Sanitized string
     */
    sanitizeSql(input) {
        if (!input || typeof input !== 'string') return '';
        
        return input.replace(this.sanitizePatterns.sql, '');
    }

    /**
     * Sanitize name input
     * @param {string} name Name to sanitize
     * @returns {string} Sanitized name
     */
    sanitizeName(name) {
        if (!name || typeof name !== 'string') return '';
        
        return name
            .trim()
            .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
            .replace(/[^\w\s\-\.\']/g, '')  // Remove special characters except allowed ones
            .substring(0, 100);  // Limit length
    }

    /**
     * Sanitize phone number
     * @param {string} phone Phone number to sanitize
     * @returns {string} Sanitized phone number
     */
    sanitizePhone(phone) {
        if (!phone || typeof phone !== 'string') return '';
        
        return phone.replace(/[^\d\+\-\(\)\s]/g, '').trim();
    }

    /**
     * General input sanitization
     * @param {string} input Input to sanitize
     * @returns {string} Sanitized input
     */
    sanitizeInput(input) {
        if (!input || typeof input !== 'string') return '';
        
        return this.sanitizeHtml(input).trim();
    }

    // ==================== HELPER METHODS ====================

    /**
     * Calculate age from date of birth
     * @param {Date} birthDate Date of birth
     * @param {Date} currentDate Current date (optional)
     * @returns {number} Age in years
     */
    calculateAge(birthDate, currentDate = new Date()) {
        const birth = new Date(birthDate);
        const current = new Date(currentDate);
        
        let age = current.getFullYear() - birth.getFullYear();
        const monthDiff = current.getMonth() - birth.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && current.getDate() < birth.getDate())) {
            age--;
        }
        
        return age;
    }

    /**
     * Calculate password strength
     * @param {string} password Password to assess
     * @param {Object} requirements Requirements object
     * @returns {string} Strength level (weak, medium, strong)
     */
    calculatePasswordStrength(password, requirements) {
        if (!password) return 'weak';
        
        const score = this.getPasswordScore(requirements);
        
        if (score >= 4 && password.length >= 12) return 'strong';
        if (score >= 3 && password.length >= 8) return 'medium';
        return 'weak';
    }

    /**
     * Get password score based on requirements
     * @param {Object} requirements Requirements object
     * @returns {number} Score (0-5)
     */
    getPasswordScore(requirements) {
        return Object.values(requirements).filter(Boolean).length;
    }

    /**
     * Check if password is commonly used
     * @param {string} password Password to check
     * @returns {boolean} True if password is common
     */
    isCommonPassword(password) {
        const commonPasswords = [
            'password', '123456', '123456789', 'qwerty', 'abc123',
            'password123', 'admin', 'letmein', 'welcome', 'monkey',
            'dragon', 'master', 'shadow', 'superman', 'michael'
        ];
        
        return commonPasswords.includes(password.toLowerCase());
    }

    /**
     * Check for sequential characters in password
     * @param {string} password Password to check
     * @returns {boolean} True if contains sequential characters
     */
    hasSequentialChars(password) {
        const sequences = ['123', '234', '345', '456', '567', '678', '789', 
                          'abc', 'bcd', 'cde', 'def', 'efg', 'fgh', 'ghi'];
        
        return sequences.some(seq => 
            password.toLowerCase().includes(seq) || 
            password.toLowerCase().includes(seq.split('').reverse().join(''))
        );
    }

    /**
     * Check for repeated characters in password
     * @param {string} password Password to check
     * @returns {boolean} True if has too many repeated characters
     */
    hasRepeatedChars(password) {
        const charCount = {};
        let maxCount = 0;
        
        for (let char of password.toLowerCase()) {
            charCount[char] = (charCount[char] || 0) + 1;
            maxCount = Math.max(maxCount, charCount[char]);
        }
        
        return maxCount > Math.ceil(password.length / 3);
    }

    /**
     * Check if domain might be a typo of common domains
     * @param {string} domain Domain to check
     * @param {Array} commonDomains Array of common domains
     * @returns {boolean} True if might be a typo
     */
    isTypoInDomain(domain, commonDomains) {
        return commonDomains.some(commonDomain => {
            const distance = this.levenshteinDistance(domain, commonDomain);
            return distance === 1 && domain !== commonDomain;
        });
    }

    /**
     * Calculate Levenshtein distance between two strings
     * @param {string} str1 First string
     * @param {string} str2 Second string
     * @returns {number} Edit distance
     */
    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }

    /**
     * Validate generic text field
     * @param {string} text Text to validate
     * @param {Object} rules Validation rules
     * @returns {Object} Validation result
     */
    validateText(text, rules) {
        const errors = [];

        if (rules.required && (!text || text.trim().length === 0)) {
            errors.push(this.messages.required);
        }

        if (text && text.trim().length > 0) {
            if (rules.minLength && text.trim().length < rules.minLength) {
                errors.push(this.formatMessage(this.messages.minLength, { min: rules.minLength }));
            }

            if (rules.maxLength && text.trim().length > rules.maxLength) {
                errors.push(this.formatMessage(this.messages.maxLength, { max: rules.maxLength }));
            }

            if (rules.pattern && !rules.pattern.test(text)) {
                errors.push(rules.message || this.messages.pattern);
            }
        }

        return {
            isValid: errors.length === 0,
            errors,
            sanitizedValue: text ? this.sanitizeInput(text.trim()) : ''
        };
    }

    /**
     * Validate generic field
     * @param {any} value Value to validate
     * @param {Object} rules Validation rules
     * @returns {Object} Validation result
     */
    validateGeneric(value, rules) {
        const errors = [];

        if (rules.required && (value === undefined || value === null || value === '')) {
            errors.push(this.messages.required);
        }

        return {
            isValid: errors.length === 0,
            errors,
            sanitizedValue: value
        };
    }

    /**
     * Format message with placeholders
     * @param {string} message Message template
     * @param {Object} params Parameters to replace
     * @returns {string} Formatted message
     */
    formatMessage(message, params) {
        let formatted = message;
        Object.keys(params).forEach(key => {
            formatted = formatted.replace(`{${key}}`, params[key]);
        });
        return formatted;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ValidationManager;
} else if (typeof window !== 'undefined') {
    window.ValidationManager = ValidationManager;
}