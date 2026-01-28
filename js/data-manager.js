/**
 * DataManager Class for Government Exam Information Website
 * Handles all Local Storage CRUD operations with data validation and error handling
 * Requirements: 6.1, 6.2, 6.3
 */

class DataManager {
    constructor() {
        this.storagePrefix = 'govexam_';
        this.storageKeys = {
            USERS: 'users',
            EXAMS: 'exams',
            CURRENT_SESSION: 'session',
            USER_PREFERENCES: 'preferences',
            ADMIN_DATA: 'admin_data'
        };
        
        // Initialize storage if not exists
        this.initializeStorage();
    }

    /**
     * Initialize storage with default data structure
     */
    initializeStorage() {
        try {
            // Initialize users array if not exists
            if (!this.getItem(this.storageKeys.USERS)) {
                this.setItem(this.storageKeys.USERS, []);
            }
            
            // Initialize exams array if not exists
            if (!this.getItem(this.storageKeys.EXAMS)) {
                this.setItem(this.storageKeys.EXAMS, this.getDefaultExamData());
            }
            
            // Initialize admin data if not exists
            if (!this.getItem(this.storageKeys.ADMIN_DATA)) {
                this.setItem(this.storageKeys.ADMIN_DATA, {
                    transactions: [],
                    systemStats: {
                        totalUsers: 0,
                        totalExams: 0,
                        lastUpdated: new Date().toISOString()
                    }
                });
            }
        } catch (error) {
            console.error('Failed to initialize storage:', error);
            throw new Error('Storage initialization failed');
        }
    }

    /**
     * Get default exam data for initial setup
     */
    getDefaultExamData() {
        return [
            {
                id: 'exam_001',
                title: 'UPSC Civil Services Examination 2024',
                description: 'The Union Public Service Commission conducts Civil Services Examination for recruitment to various Central Services.',
                domain: 'Civil Services',
                applicationFee: 100,
                applicationDeadline: '2024-03-15',
                examDate: '2024-06-02',
                resultDate: '2024-08-15',
                eligibilityCriteria: [
                    'Graduate degree from recognized university',
                    'Age between 21-32 years',
                    'Indian citizenship required'
                ],
                isActive: true,
                createdBy: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                id: 'exam_002',
                title: 'SSC Combined Graduate Level Examination 2024',
                description: 'Staff Selection Commission conducts CGL exam for recruitment to various Group B and Group C posts.',
                domain: 'Staff Selection',
                applicationFee: 50,
                applicationDeadline: '2024-02-28',
                examDate: '2024-04-20',
                resultDate: '2024-06-30',
                eligibilityCriteria: [
                    'Bachelor degree from recognized university',
                    'Age between 18-27 years',
                    'Computer knowledge required'
                ],
                isActive: true,
                createdBy: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                id: 'exam_003',
                title: 'IBPS Bank PO Examination 2024',
                description: 'Institute of Banking Personnel Selection conducts PO exam for recruitment in public sector banks.',
                domain: 'Banking',
                applicationFee: 175,
                applicationDeadline: '2024-03-10',
                examDate: '2024-05-15',
                resultDate: '2024-07-20',
                eligibilityCriteria: [
                    'Graduate degree in any discipline',
                    'Age between 20-30 years',
                    'Computer literacy required'
                ],
                isActive: true,
                createdBy: 'admin',
                createdAt: new Date().toISOString()
            }
        ];
    }

    /**
     * Generic method to get item from localStorage with error handling
     */
    getItem(key) {
        try {
            const fullKey = this.storagePrefix + key;
            const item = localStorage.getItem(fullKey);
            
            if (item === null) {
                return null;
            }
            
            const parsedItem = JSON.parse(item);
            
            // Validate data integrity
            if (!this.validateDataIntegrity(key, parsedItem)) {
                console.warn(`Data integrity check failed for key: ${key}`);
                return null;
            }
            
            return parsedItem;
        } catch (error) {
            console.error(`Error reading from localStorage (key: ${key}):`, error);
            this.handleStorageError(error, 'read', key);
            return null;
        }
    }

    /**
     * Generic method to set item in localStorage with error handling
     */
    setItem(key, value) {
        try {
            // Validate data before storing
            if (!this.validateDataBeforeStorage(key, value)) {
                throw new Error(`Invalid data format for key: ${key}`);
            }
            
            const fullKey = this.storagePrefix + key;
            const serializedValue = JSON.stringify(value);
            
            // Check storage quota before writing
            this.checkStorageQuota(serializedValue.length);
            
            localStorage.setItem(fullKey, serializedValue);
            
            // Update admin stats if applicable
            this.updateAdminStats(key, 'create');
            
            return true;
        } catch (error) {
            console.error(`Error writing to localStorage (key: ${key}):`, error);
            this.handleStorageError(error, 'write', key);
            return false;
        }
    }

    /**
     * Generic method to remove item from localStorage
     */
    removeItem(key) {
        try {
            const fullKey = this.storagePrefix + key;
            localStorage.removeItem(fullKey);
            
            // Update admin stats if applicable
            this.updateAdminStats(key, 'delete');
            
            return true;
        } catch (error) {
            console.error(`Error removing from localStorage (key: ${key}):`, error);
            this.handleStorageError(error, 'delete', key);
            return false;
        }
    }

    /**
     * Clear all application data from localStorage
     */
    clearAllData() {
        try {
            const keys = Object.keys(localStorage);
            const appKeys = keys.filter(key => key.startsWith(this.storagePrefix));
            
            appKeys.forEach(key => {
                localStorage.removeItem(key);
            });
            
            return true;
        } catch (error) {
            console.error('Error clearing all data:', error);
            this.handleStorageError(error, 'clear', 'all');
            return false;
        }
    }

    // ==================== USER CRUD OPERATIONS ====================

    /**
     * Save user data
     */
    saveUser(userData) {
        try {
            // Validate user data
            const validationResult = this.validateUserData(userData);
            if (!validationResult.isValid) {
                throw new Error(`User validation failed: ${validationResult.errors.join(', ')}`);
            }
            
            const users = this.getItem(this.storageKeys.USERS) || [];
            
            // Check for duplicate email
            const existingUser = users.find(user => user.email === userData.email);
            if (existingUser && existingUser.id !== userData.id) {
                throw new Error('User with this email already exists');
            }
            
            // Generate ID if not provided
            if (!userData.id) {
                userData.id = this.generateId();
            }
            
            // Add timestamps
            const now = new Date().toISOString();
            if (!userData.createdAt) {
                userData.createdAt = now;
            }
            userData.updatedAt = now;
            
            // Hash password if provided
            if (userData.password) {
                userData.password = this.hashPassword(userData.password);
            }
            
            // Add or update user
            const userIndex = users.findIndex(user => user.id === userData.id);
            if (userIndex >= 0) {
                users[userIndex] = { ...users[userIndex], ...userData };
            } else {
                users.push(userData);
            }
            
            const success = this.setItem(this.storageKeys.USERS, users);
            if (success) {
                this.logTransaction('user_save', userData.id, userData.email);
            }
            
            return success ? userData : null;
        } catch (error) {
            console.error('Error saving user:', error);
            throw error;
        }
    }

    /**
     * Get user by ID
     */
    getUser(userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }
            
            const users = this.getItem(this.storageKeys.USERS) || [];
            const user = users.find(user => user.id === userId);
            
            if (user) {
                // Return user without password for security
                const { password, ...userWithoutPassword } = user;
                return userWithoutPassword;
            }
            
            return null;
        } catch (error) {
            console.error('Error getting user:', error);
            throw error;
        }
    }

    /**
     * Get user by email
     */
    getUserByEmail(email) {
        try {
            if (!email) {
                throw new Error('Email is required');
            }
            
            const users = this.getItem(this.storageKeys.USERS) || [];
            return users.find(user => user.email === email) || null;
        } catch (error) {
            console.error('Error getting user by email:', error);
            throw error;
        }
    }

    /**
     * Get all users (admin only)
     */
    getAllUsers() {
        try {
            const users = this.getItem(this.storageKeys.USERS) || [];
            
            // Return users without passwords for security
            return users.map(user => {
                const { password, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
        } catch (error) {
            console.error('Error getting all users:', error);
            throw error;
        }
    }

    /**
     * Update user profile
     */
    updateUserProfile(userId, profileData) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }
            
            const users = this.getItem(this.storageKeys.USERS) || [];
            const userIndex = users.findIndex(user => user.id === userId);
            
            if (userIndex === -1) {
                throw new Error('User not found');
            }
            
            // Validate profile data
            const validationResult = this.validateProfileData(profileData);
            if (!validationResult.isValid) {
                throw new Error(`Profile validation failed: ${validationResult.errors.join(', ')}`);
            }
            
            // Update user profile
            users[userIndex] = {
                ...users[userIndex],
                profile: { ...users[userIndex].profile, ...profileData },
                updatedAt: new Date().toISOString(),
                isProfileComplete: this.checkProfileCompleteness(profileData)
            };
            
            const success = this.setItem(this.storageKeys.USERS, users);
            if (success) {
                this.logTransaction('profile_update', userId, users[userIndex].email);
            }
            
            return success ? users[userIndex] : null;
        } catch (error) {
            console.error('Error updating user profile:', error);
            throw error;
        }
    }

    /**
     * Delete user
     */
    deleteUser(userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }
            
            const users = this.getItem(this.storageKeys.USERS) || [];
            const userIndex = users.findIndex(user => user.id === userId);
            
            if (userIndex === -1) {
                throw new Error('User not found');
            }
            
            const deletedUser = users[userIndex];
            users.splice(userIndex, 1);
            
            const success = this.setItem(this.storageKeys.USERS, users);
            if (success) {
                this.logTransaction('user_delete', userId, deletedUser.email);
            }
            
            return success;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    // ==================== EXAM CRUD OPERATIONS ====================

    /**
     * Save exam data
     */
    saveExam(examData) {
        try {
            // Validate exam data
            const validationResult = this.validateExamData(examData);
            if (!validationResult.isValid) {
                throw new Error(`Exam validation failed: ${validationResult.errors.join(', ')}`);
            }
            
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            
            // Generate ID if not provided
            if (!examData.id) {
                examData.id = this.generateId();
            }
            
            // Add timestamps
            const now = new Date().toISOString();
            if (!examData.createdAt) {
                examData.createdAt = now;
            }
            examData.updatedAt = now;
            
            // Add or update exam
            const examIndex = exams.findIndex(exam => exam.id === examData.id);
            if (examIndex >= 0) {
                exams[examIndex] = { ...exams[examIndex], ...examData };
            } else {
                exams.push(examData);
            }
            
            const success = this.setItem(this.storageKeys.EXAMS, exams);
            if (success) {
                this.logTransaction('exam_save', examData.id, examData.title);
            }
            
            return success ? examData : null;
        } catch (error) {
            console.error('Error saving exam:', error);
            throw error;
        }
    }

    /**
     * Get exam by ID
     */
    getExam(examId) {
        try {
            if (!examId) {
                throw new Error('Exam ID is required');
            }
            
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            return exams.find(exam => exam.id === examId) || null;
        } catch (error) {
            console.error('Error getting exam:', error);
            throw error;
        }
    }

    /**
     * Get exams by domain of interest
     */
    getExamsByDomain(domain) {
        try {
            if (!domain) {
                return this.getAllExams();
            }
            
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            return exams.filter(exam => 
                exam.isActive && 
                exam.domain.toLowerCase().includes(domain.toLowerCase())
            );
        } catch (error) {
            console.error('Error getting exams by domain:', error);
            throw error;
        }
    }

    /**
     * Get all exams
     */
    getAllExams() {
        try {
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            return exams.filter(exam => exam.isActive);
        } catch (error) {
            console.error('Error getting all exams:', error);
            throw error;
        }
    }

    /**
     * Get upcoming exams
     */
    getUpcomingExams(limit = 10) {
        try {
            const exams = this.getAllExams();
            const now = new Date();
            
            return exams
                .filter(exam => new Date(exam.examDate) > now)
                .sort((a, b) => new Date(a.examDate) - new Date(b.examDate))
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting upcoming exams:', error);
            throw error;
        }
    }

    /**
     * Get recent results
     */
    getRecentResults(limit = 10) {
        try {
            const exams = this.getAllExams();
            const now = new Date();
            
            return exams
                .filter(exam => exam.resultDate && new Date(exam.resultDate) <= now)
                .sort((a, b) => new Date(b.resultDate) - new Date(a.resultDate))
                .slice(0, limit);
        } catch (error) {
            console.error('Error getting recent results:', error);
            throw error;
        }
    }

    /**
     * Delete exam
     */
    deleteExam(examId) {
        try {
            if (!examId) {
                throw new Error('Exam ID is required');
            }
            
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            const examIndex = exams.findIndex(exam => exam.id === examId);
            
            if (examIndex === -1) {
                throw new Error('Exam not found');
            }
            
            const deletedExam = exams[examIndex];
            exams.splice(examIndex, 1);
            
            const success = this.setItem(this.storageKeys.EXAMS, exams);
            if (success) {
                this.logTransaction('exam_delete', examId, deletedExam.title);
            }
            
            return success;
        } catch (error) {
            console.error('Error deleting exam:', error);
            throw error;
        }
    }

    // ==================== SESSION MANAGEMENT ====================

    /**
     * Create user session
     */
    createSession(userId, userEmail, userRole) {
        try {
            const sessionData = {
                userId,
                email: userEmail,
                role: userRole,
                loginTime: new Date().toISOString(),
                isActive: true,
                lastActivity: new Date().toISOString()
            };
            
            const success = this.setItem(this.storageKeys.CURRENT_SESSION, sessionData);
            if (success) {
                this.logTransaction('login', userId, userEmail);
            }
            
            return success;
        } catch (error) {
            console.error('Error creating session:', error);
            throw error;
        }
    }

    /**
     * Get current session
     */
    getCurrentSession() {
        try {
            return this.getItem(this.storageKeys.CURRENT_SESSION);
        } catch (error) {
            console.error('Error getting current session:', error);
            return null;
        }
    }

    /**
     * Update session activity
     */
    updateSessionActivity() {
        try {
            const session = this.getCurrentSession();
            if (session && session.isActive) {
                session.lastActivity = new Date().toISOString();
                return this.setItem(this.storageKeys.CURRENT_SESSION, session);
            }
            return false;
        } catch (error) {
            console.error('Error updating session activity:', error);
            return false;
        }
    }

    /**
     * End user session
     */
    endSession() {
        try {
            const session = this.getCurrentSession();
            if (session) {
                this.logTransaction('logout', session.userId, session.email);
            }
            
            return this.removeItem(this.storageKeys.CURRENT_SESSION);
        } catch (error) {
            console.error('Error ending session:', error);
            return false;
        }
    }

    // ==================== DATA EXPORT/IMPORT ====================

    /**
     * Export user data for backup
     */
    exportUserData(userId) {
        try {
            if (!userId) {
                throw new Error('User ID is required');
            }
            
            const user = this.getUser(userId);
            if (!user) {
                throw new Error('User not found');
            }
            
            const preferences = this.getItem(this.storageKeys.USER_PREFERENCES) || {};
            const userPreferences = preferences[userId] || {};
            
            const exportData = {
                user,
                preferences: userPreferences,
                exportDate: new Date().toISOString(),
                version: '1.0'
            };
            
            this.logTransaction('data_export', userId, user.email);
            
            return exportData;
        } catch (error) {
            console.error('Error exporting user data:', error);
            throw error;
        }
    }

    // ==================== VALIDATION METHODS ====================

    /**
     * Validate user data
     */
    validateUserData(userData) {
        const errors = [];
        
        if (!userData.email || !this.isValidEmail(userData.email)) {
            errors.push('Valid email is required');
        }
        
        if (userData.password && userData.password.length < 8) {
            errors.push('Password must be at least 8 characters long');
        }
        
        if (!userData.role || !['user', 'admin'].includes(userData.role)) {
            errors.push('Valid role is required (user or admin)');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate profile data
     */
    validateProfileData(profileData) {
        const errors = [];
        
        if (profileData.fullName && profileData.fullName.trim().length < 2) {
            errors.push('Full name must be at least 2 characters long');
        }
        
        if (profileData.dateOfBirth && !this.isValidDate(profileData.dateOfBirth)) {
            errors.push('Valid date of birth is required');
        }
        
        if (profileData.dateOfBirth && !this.isValidAge(profileData.dateOfBirth)) {
            errors.push('Age must be between 16 and 65 years');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate exam data
     */
    validateExamData(examData) {
        const errors = [];
        
        if (!examData.title || examData.title.trim().length < 3) {
            errors.push('Exam title must be at least 3 characters long');
        }
        
        if (!examData.domain || examData.domain.trim().length < 2) {
            errors.push('Exam domain is required');
        }
        
        if (examData.applicationFee !== undefined && (isNaN(examData.applicationFee) || examData.applicationFee < 0)) {
            errors.push('Application fee must be a valid positive number');
        }
        
        if (examData.applicationDeadline && !this.isValidDate(examData.applicationDeadline)) {
            errors.push('Valid application deadline is required');
        }
        
        if (examData.examDate && !this.isValidDate(examData.examDate)) {
            errors.push('Valid exam date is required');
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Generate unique ID
     */
    generateId() {
        return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    }

    /**
     * Simple password hashing (for demo purposes)
     */
    hashPassword(password) {
        // In a real application, use a proper hashing library
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return 'hash_' + Math.abs(hash).toString(36);
    }

    /**
     * Validate email format
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate date format
     */
    isValidDate(dateString) {
        const date = new Date(dateString);
        return date instanceof Date && !isNaN(date.getTime());
    }

    /**
     * Validate age range
     */
    isValidAge(dateOfBirth) {
        const birthDate = new Date(dateOfBirth);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age >= 16 && age <= 65;
    }

    /**
     * Check profile completeness
     */
    checkProfileCompleteness(profileData) {
        const requiredFields = ['fullName', 'dateOfBirth', 'educationDetails', 'caste', 'domainOfInterest'];
        return requiredFields.every(field => 
            profileData[field] && profileData[field].toString().trim().length > 0
        );
    }

    /**
     * Validate data integrity
     */
    validateDataIntegrity(key, data) {
        try {
            if (key === this.storageKeys.USERS && Array.isArray(data)) {
                return data.every(user => user.id && user.email);
            }
            
            if (key === this.storageKeys.EXAMS && Array.isArray(data)) {
                return data.every(exam => exam.id && exam.title);
            }
            
            if (key === this.storageKeys.CURRENT_SESSION && typeof data === 'object') {
                return data.userId && data.email;
            }
            
            return true;
        } catch (error) {
            console.error('Data integrity validation failed:', error);
            return false;
        }
    }

    /**
     * Validate data before storage
     */
    validateDataBeforeStorage(key, data) {
        try {
            // Check if data can be serialized
            JSON.stringify(data);
            
            // Validate data structure based on key
            return this.validateDataIntegrity(key, data);
        } catch (error) {
            console.error('Data validation before storage failed:', error);
            return false;
        }
    }

    /**
     * Check storage quota
     */
    checkStorageQuota(dataSize) {
        try {
            // Estimate current storage usage
            let currentSize = 0;
            for (let key in localStorage) {
                if (key.startsWith(this.storagePrefix)) {
                    currentSize += localStorage[key].length;
                }
            }
            
            // Check if adding new data would exceed reasonable limit (5MB)
            const maxSize = 5 * 1024 * 1024; // 5MB
            if (currentSize + dataSize > maxSize) {
                throw new Error('Storage quota would be exceeded');
            }
        } catch (error) {
            if (error.name === 'QuotaExceededError' || error.message.includes('quota')) {
                throw new Error('Storage quota exceeded. Please clear some data.');
            }
            throw error;
        }
    }

    /**
     * Handle storage errors
     */
    handleStorageError(error, operation, key) {
        const errorInfo = {
            operation,
            key,
            timestamp: new Date().toISOString(),
            error: error.message
        };
        
        // Log error for debugging
        console.error('Storage error:', errorInfo);
        
        // Notify user based on error type
        if (error.name === 'QuotaExceededError' || error.message.includes('quota')) {
            this.notifyUser('Storage is full. Please clear some data to continue.', 'error');
        } else if (error.message.includes('not available')) {
            this.notifyUser('Local storage is not available. Some features may not work properly.', 'warning');
        } else {
            this.notifyUser('A storage error occurred. Please try again.', 'error');
        }
    }

    /**
     * Update admin statistics
     */
    updateAdminStats(key, operation) {
        try {
            if (key === this.storageKeys.USERS && operation === 'create') {
                const adminData = this.getItem(this.storageKeys.ADMIN_DATA) || {};
                if (!adminData.systemStats) {
                    adminData.systemStats = {};
                }
                
                const users = this.getItem(this.storageKeys.USERS) || [];
                adminData.systemStats.totalUsers = users.length;
                adminData.systemStats.lastUpdated = new Date().toISOString();
                
                this.setItem(this.storageKeys.ADMIN_DATA, adminData);
            }
        } catch (error) {
            console.error('Error updating admin stats:', error);
        }
    }

    /**
     * Log transaction for admin monitoring
     */
    logTransaction(action, entityId, entityName) {
        try {
            const adminData = this.getItem(this.storageKeys.ADMIN_DATA) || {};
            if (!adminData.transactions) {
                adminData.transactions = [];
            }
            
            const transaction = {
                id: this.generateId(),
                action,
                entityId,
                entityName,
                timestamp: new Date().toISOString(),
                sessionId: this.getCurrentSession()?.userId || 'system'
            };
            
            adminData.transactions.unshift(transaction);
            
            // Keep only last 100 transactions
            if (adminData.transactions.length > 100) {
                adminData.transactions = adminData.transactions.slice(0, 100);
            }
            
            this.setItem(this.storageKeys.ADMIN_DATA, adminData);
        } catch (error) {
            console.error('Error logging transaction:', error);
        }
    }

    /**
     * Get admin transactions
     */
    getAdminTransactions(limit = 50) {
        try {
            const adminData = this.getItem(this.storageKeys.ADMIN_DATA) || {};
            const transactions = adminData.transactions || [];
            
            return transactions.slice(0, limit);
        } catch (error) {
            console.error('Error getting admin transactions:', error);
            return [];
        }
    }

    /**
     * Get system statistics
     */
    getSystemStats() {
        try {
            const adminData = this.getItem(this.storageKeys.ADMIN_DATA) || {};
            const users = this.getItem(this.storageKeys.USERS) || [];
            const exams = this.getItem(this.storageKeys.EXAMS) || [];
            
            return {
                totalUsers: users.length,
                totalExams: exams.length,
                activeExams: exams.filter(exam => exam.isActive).length,
                lastUpdated: adminData.systemStats?.lastUpdated || new Date().toISOString()
            };
        } catch (error) {
            console.error('Error getting system stats:', error);
            return {
                totalUsers: 0,
                totalExams: 0,
                activeExams: 0,
                lastUpdated: new Date().toISOString()
            };
        }
    }

    /**
     * Notify user (placeholder for UI notification system)
     */
    notifyUser(message, type = 'info') {
        // This would integrate with the UI notification system
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // If GovExamApp is available, use its notification system
        if (typeof window !== 'undefined' && window.GovExamApp && window.GovExamApp.ui) {
            window.GovExamApp.ui.showNotification(message, type);
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataManager;
} else if (typeof window !== 'undefined') {
    window.DataManager = DataManager;
}