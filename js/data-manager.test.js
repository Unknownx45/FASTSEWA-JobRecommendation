/**
 * Unit Tests for DataManager Class
 * Tests CRUD operations, validation, and error handling
 */

// Mock localStorage for testing
class MockLocalStorage {
    constructor() {
        this.store = {};
    }
    
    getItem(key) {
        return this.store[key] || null;
    }
    
    setItem(key, value) {
        if (typeof value !== 'string') {
            throw new Error('Value must be a string');
        }
        this.store[key] = value;
    }
    
    removeItem(key) {
        delete this.store[key];
    }
    
    clear() {
        this.store = {};
    }
    
    get length() {
        return Object.keys(this.store).length;
    }
    
    key(index) {
        const keys = Object.keys(this.store);
        return keys[index] || null;
    }
}

// Setup test environment
function setupTestEnvironment() {
    // Mock localStorage
    global.localStorage = new MockLocalStorage();
    
    // Mock console methods to avoid noise in tests
    global.console = {
        log: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
        info: jest.fn()
    };
    
    // Mock window object
    global.window = {
        GovExamApp: {
            ui: {
                showNotification: jest.fn()
            }
        }
    };
}

// Load DataManager class
const DataManager = require('./data-manager.js');

describe('DataManager', () => {
    let dataManager;
    
    beforeEach(() => {
        setupTestEnvironment();
        dataManager = new DataManager();
    });
    
    afterEach(() => {
        global.localStorage.clear();
    });

    describe('Initialization', () => {
        test('should initialize with default storage keys', () => {
            expect(dataManager.storageKeys).toBeDefined();
            expect(dataManager.storageKeys.USERS).toBe('users');
            expect(dataManager.storageKeys.EXAMS).toBe('exams');
            expect(dataManager.storageKeys.CURRENT_SESSION).toBe('session');
        });

        test('should initialize storage with default data', () => {
            const users = dataManager.getItem(dataManager.storageKeys.USERS);
            const exams = dataManager.getItem(dataManager.storageKeys.EXAMS);
            
            expect(Array.isArray(users)).toBe(true);
            expect(Array.isArray(exams)).toBe(true);
            expect(exams.length).toBeGreaterThan(0);
        });
    });

    describe('Basic CRUD Operations', () => {
        test('should store and retrieve data correctly', () => {
            const testData = { test: 'value', number: 123 };
            const success = dataManager.setItem('test_key', testData);
            const retrieved = dataManager.getItem('test_key');
            
            expect(success).toBe(true);
            expect(retrieved).toEqual(testData);
        });

        test('should return null for non-existent keys', () => {
            const result = dataManager.getItem('non_existent_key');
            expect(result).toBeNull();
        });

        test('should remove items correctly', () => {
            dataManager.setItem('test_key', { test: 'value' });
            const success = dataManager.removeItem('test_key');
            const retrieved = dataManager.getItem('test_key');
            
            expect(success).toBe(true);
            expect(retrieved).toBeNull();
        });
    });

    describe('User CRUD Operations', () => {
        const validUser = {
            email: 'test@example.com',
            password: 'password123',
            role: 'user',
            profile: {
                fullName: 'Test User',
                dateOfBirth: '1990-01-01',
                educationDetails: 'Bachelor Degree',
                caste: 'General',
                domainOfInterest: 'Civil Services'
            }
        };

        test('should save user with valid data', () => {
            const savedUser = dataManager.saveUser(validUser);
            
            expect(savedUser).toBeDefined();
            expect(savedUser.id).toBeDefined();
            expect(savedUser.email).toBe(validUser.email);
            expect(savedUser.createdAt).toBeDefined();
            expect(savedUser.updatedAt).toBeDefined();
        });

        test('should generate unique ID for new users', () => {
            const user1 = dataManager.saveUser({ ...validUser, email: 'user1@example.com' });
            const user2 = dataManager.saveUser({ ...validUser, email: 'user2@example.com' });
            
            expect(user1.id).toBeDefined();
            expect(user2.id).toBeDefined();
            expect(user1.id).not.toBe(user2.id);
        });

        test('should prevent duplicate email registration', () => {
            dataManager.saveUser(validUser);
            
            expect(() => {
                dataManager.saveUser({ ...validUser, email: validUser.email });
            }).toThrow('User with this email already exists');
        });

        test('should retrieve user by ID', () => {
            const savedUser = dataManager.saveUser(validUser);
            const retrievedUser = dataManager.getUser(savedUser.id);
            
            expect(retrievedUser).toBeDefined();
            expect(retrievedUser.id).toBe(savedUser.id);
            expect(retrievedUser.email).toBe(savedUser.email);
            expect(retrievedUser.password).toBeUndefined(); // Password should be excluded
        });

        test('should retrieve user by email', () => {
            const savedUser = dataManager.saveUser(validUser);
            const retrievedUser = dataManager.getUserByEmail(validUser.email);
            
            expect(retrievedUser).toBeDefined();
            expect(retrievedUser.id).toBe(savedUser.id);
            expect(retrievedUser.email).toBe(validUser.email);
        });

        test('should update user profile', () => {
            const savedUser = dataManager.saveUser(validUser);
            const updatedProfile = {
                fullName: 'Updated Name',
                domainOfInterest: 'Banking'
            };
            
            const updatedUser = dataManager.updateUserProfile(savedUser.id, updatedProfile);
            
            expect(updatedUser).toBeDefined();
            expect(updatedUser.profile.fullName).toBe('Updated Name');
            expect(updatedUser.profile.domainOfInterest).toBe('Banking');
            expect(updatedUser.updatedAt).toBeDefined();
        });

        test('should delete user', () => {
            const savedUser = dataManager.saveUser(validUser);
            const success = dataManager.deleteUser(savedUser.id);
            const retrievedUser = dataManager.getUser(savedUser.id);
            
            expect(success).toBe(true);
            expect(retrievedUser).toBeNull();
        });

        test('should get all users without passwords', () => {
            dataManager.saveUser({ ...validUser, email: 'user1@example.com' });
            dataManager.saveUser({ ...validUser, email: 'user2@example.com' });
            
            const allUsers = dataManager.getAllUsers();
            
            expect(Array.isArray(allUsers)).toBe(true);
            expect(allUsers.length).toBeGreaterThanOrEqual(2);
            allUsers.forEach(user => {
                expect(user.password).toBeUndefined();
            });
        });
    });

    describe('Exam CRUD Operations', () => {
        const validExam = {
            title: 'Test Exam 2024',
            description: 'Test exam description',
            domain: 'Test Domain',
            applicationFee: 100,
            applicationDeadline: '2024-03-15',
            examDate: '2024-06-02',
            resultDate: '2024-08-15',
            eligibilityCriteria: ['Test criteria'],
            isActive: true,
            createdBy: 'admin'
        };

        test('should save exam with valid data', () => {
            const savedExam = dataManager.saveExam(validExam);
            
            expect(savedExam).toBeDefined();
            expect(savedExam.id).toBeDefined();
            expect(savedExam.title).toBe(validExam.title);
            expect(savedExam.createdAt).toBeDefined();
            expect(savedExam.updatedAt).toBeDefined();
        });

        test('should retrieve exam by ID', () => {
            const savedExam = dataManager.saveExam(validExam);
            const retrievedExam = dataManager.getExam(savedExam.id);
            
            expect(retrievedExam).toBeDefined();
            expect(retrievedExam.id).toBe(savedExam.id);
            expect(retrievedExam.title).toBe(savedExam.title);
        });

        test('should get exams by domain', () => {
            const exam1 = { ...validExam, domain: 'Civil Services' };
            const exam2 = { ...validExam, domain: 'Banking', title: 'Banking Exam' };
            
            dataManager.saveExam(exam1);
            dataManager.saveExam(exam2);
            
            const civilServiceExams = dataManager.getExamsByDomain('Civil Services');
            const bankingExams = dataManager.getExamsByDomain('Banking');
            
            expect(civilServiceExams.length).toBeGreaterThanOrEqual(1);
            expect(bankingExams.length).toBeGreaterThanOrEqual(1);
            
            civilServiceExams.forEach(exam => {
                expect(exam.domain.toLowerCase()).toContain('civil services'.toLowerCase());
            });
        });

        test('should get upcoming exams', () => {
            const futureDate = new Date();
            futureDate.setMonth(futureDate.getMonth() + 2);
            
            const upcomingExam = {
                ...validExam,
                examDate: futureDate.toISOString().split('T')[0]
            };
            
            dataManager.saveExam(upcomingExam);
            const upcomingExams = dataManager.getUpcomingExams();
            
            expect(Array.isArray(upcomingExams)).toBe(true);
            expect(upcomingExams.length).toBeGreaterThanOrEqual(1);
        });

        test('should delete exam', () => {
            const savedExam = dataManager.saveExam(validExam);
            const success = dataManager.deleteExam(savedExam.id);
            const retrievedExam = dataManager.getExam(savedExam.id);
            
            expect(success).toBe(true);
            expect(retrievedExam).toBeNull();
        });
    });

    describe('Session Management', () => {
        test('should create and retrieve session', () => {
            const userId = 'test_user_id';
            const userEmail = 'test@example.com';
            const userRole = 'user';
            
            const success = dataManager.createSession(userId, userEmail, userRole);
            const session = dataManager.getCurrentSession();
            
            expect(success).toBe(true);
            expect(session).toBeDefined();
            expect(session.userId).toBe(userId);
            expect(session.email).toBe(userEmail);
            expect(session.role).toBe(userRole);
            expect(session.isActive).toBe(true);
        });

        test('should update session activity', () => {
            const userId = 'test_user_id';
            dataManager.createSession(userId, 'test@example.com', 'user');
            
            const originalSession = dataManager.getCurrentSession();
            const originalActivity = originalSession.lastActivity;
            
            // Wait a bit to ensure timestamp difference
            setTimeout(() => {
                const success = dataManager.updateSessionActivity();
                const updatedSession = dataManager.getCurrentSession();
                
                expect(success).toBe(true);
                expect(updatedSession.lastActivity).not.toBe(originalActivity);
            }, 10);
        });

        test('should end session', () => {
            dataManager.createSession('test_user_id', 'test@example.com', 'user');
            
            const success = dataManager.endSession();
            const session = dataManager.getCurrentSession();
            
            expect(success).toBe(true);
            expect(session).toBeNull();
        });
    });

    describe('Data Validation', () => {
        test('should validate user data correctly', () => {
            const validUserData = {
                email: 'test@example.com',
                password: 'password123',
                role: 'user'
            };
            
            const invalidUserData = {
                email: 'invalid-email',
                password: '123',
                role: 'invalid-role'
            };
            
            const validResult = dataManager.validateUserData(validUserData);
            const invalidResult = dataManager.validateUserData(invalidUserData);
            
            expect(validResult.isValid).toBe(true);
            expect(validResult.errors).toHaveLength(0);
            
            expect(invalidResult.isValid).toBe(false);
            expect(invalidResult.errors.length).toBeGreaterThan(0);
        });

        test('should validate profile data correctly', () => {
            const validProfile = {
                fullName: 'John Doe',
                dateOfBirth: '1990-01-01'
            };
            
            const invalidProfile = {
                fullName: 'A',
                dateOfBirth: 'invalid-date'
            };
            
            const validResult = dataManager.validateProfileData(validProfile);
            const invalidResult = dataManager.validateProfileData(invalidProfile);
            
            expect(validResult.isValid).toBe(true);
            expect(invalidResult.isValid).toBe(false);
        });

        test('should validate exam data correctly', () => {
            const validExam = {
                title: 'Valid Exam Title',
                domain: 'Valid Domain',
                applicationFee: 100,
                applicationDeadline: '2024-03-15',
                examDate: '2024-06-02'
            };
            
            const invalidExam = {
                title: 'AB',
                domain: 'A',
                applicationFee: -100,
                applicationDeadline: 'invalid-date'
            };
            
            const validResult = dataManager.validateExamData(validExam);
            const invalidResult = dataManager.validateExamData(invalidExam);
            
            expect(validResult.isValid).toBe(true);
            expect(invalidResult.isValid).toBe(false);
        });

        test('should validate email format', () => {
            expect(dataManager.isValidEmail('test@example.com')).toBe(true);
            expect(dataManager.isValidEmail('invalid-email')).toBe(false);
            expect(dataManager.isValidEmail('test@')).toBe(false);
            expect(dataManager.isValidEmail('@example.com')).toBe(false);
        });

        test('should validate date format', () => {
            expect(dataManager.isValidDate('2024-01-01')).toBe(true);
            expect(dataManager.isValidDate('invalid-date')).toBe(false);
            expect(dataManager.isValidDate('2024-13-01')).toBe(false);
        });

        test('should validate age range', () => {
            const validAge = new Date();
            validAge.setFullYear(validAge.getFullYear() - 25);
            
            const tooYoung = new Date();
            tooYoung.setFullYear(tooYoung.getFullYear() - 10);
            
            const tooOld = new Date();
            tooOld.setFullYear(tooOld.getFullYear() - 70);
            
            expect(dataManager.isValidAge(validAge.toISOString().split('T')[0])).toBe(true);
            expect(dataManager.isValidAge(tooYoung.toISOString().split('T')[0])).toBe(false);
            expect(dataManager.isValidAge(tooOld.toISOString().split('T')[0])).toBe(false);
        });
    });

    describe('Data Export', () => {
        test('should export user data', () => {
            const user = {
                email: 'test@example.com',
                password: 'password123',
                role: 'user',
                profile: {
                    fullName: 'Test User',
                    domainOfInterest: 'Civil Services'
                }
            };
            
            const savedUser = dataManager.saveUser(user);
            const exportData = dataManager.exportUserData(savedUser.id);
            
            expect(exportData).toBeDefined();
            expect(exportData.user).toBeDefined();
            expect(exportData.user.id).toBe(savedUser.id);
            expect(exportData.exportDate).toBeDefined();
            expect(exportData.version).toBeDefined();
        });

        test('should throw error for non-existent user export', () => {
            expect(() => {
                dataManager.exportUserData('non_existent_id');
            }).toThrow('User not found');
        });
    });

    describe('Admin Functions', () => {
        test('should log transactions', () => {
            dataManager.logTransaction('test_action', 'entity_id', 'entity_name');
            const transactions = dataManager.getAdminTransactions();
            
            expect(Array.isArray(transactions)).toBe(true);
            expect(transactions.length).toBeGreaterThanOrEqual(1);
            
            const lastTransaction = transactions[0];
            expect(lastTransaction.action).toBe('test_action');
            expect(lastTransaction.entityId).toBe('entity_id');
            expect(lastTransaction.entityName).toBe('entity_name');
        });

        test('should get system statistics', () => {
            const stats = dataManager.getSystemStats();
            
            expect(stats).toBeDefined();
            expect(typeof stats.totalUsers).toBe('number');
            expect(typeof stats.totalExams).toBe('number');
            expect(typeof stats.activeExams).toBe('number');
            expect(stats.lastUpdated).toBeDefined();
        });
    });

    describe('Error Handling', () => {
        test('should handle invalid JSON gracefully', () => {
            // Manually set invalid JSON in localStorage
            global.localStorage.setItem('govexam_test', 'invalid json {');
            
            const result = dataManager.getItem('test');
            expect(result).toBeNull();
        });

        test('should handle missing required parameters', () => {
            expect(() => {
                dataManager.saveUser({});
            }).toThrow();
            
            expect(() => {
                dataManager.getUser();
            }).toThrow('User ID is required');
            
            expect(() => {
                dataManager.saveExam({});
            }).toThrow();
        });

        test('should handle storage quota errors', () => {
            // Mock localStorage to throw quota error
            const originalSetItem = global.localStorage.setItem;
            global.localStorage.setItem = jest.fn(() => {
                const error = new Error('QuotaExceededError');
                error.name = 'QuotaExceededError';
                throw error;
            });
            
            const result = dataManager.setItem('test', { large: 'data' });
            expect(result).toBe(false);
            
            // Restore original method
            global.localStorage.setItem = originalSetItem;
        });
    });

    describe('Utility Functions', () => {
        test('should generate unique IDs', () => {
            const id1 = dataManager.generateId();
            const id2 = dataManager.generateId();
            
            expect(id1).toBeDefined();
            expect(id2).toBeDefined();
            expect(id1).not.toBe(id2);
            expect(id1).toMatch(/^id_/);
        });

        test('should hash passwords', () => {
            const password = 'testpassword123';
            const hash = dataManager.hashPassword(password);
            
            expect(hash).toBeDefined();
            expect(hash).not.toBe(password);
            expect(hash).toMatch(/^hash_/);
        });

        test('should check profile completeness', () => {
            const completeProfile = {
                fullName: 'John Doe',
                dateOfBirth: '1990-01-01',
                educationDetails: 'Bachelor Degree',
                caste: 'General',
                domainOfInterest: 'Civil Services'
            };
            
            const incompleteProfile = {
                fullName: 'John Doe',
                dateOfBirth: '1990-01-01'
            };
            
            expect(dataManager.checkProfileCompleteness(completeProfile)).toBe(true);
            expect(dataManager.checkProfileCompleteness(incompleteProfile)).toBe(false);
        });
    });
});

// Export test suite for potential use in other test files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MockLocalStorage,
        setupTestEnvironment
    };
}