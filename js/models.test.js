/**
 * Unit Tests for User and Exam Models
 * Tests validation, serialization, and integrity checking functionality
 */

// Test helper functions
function runTest(testName, testFunction) {
    try {
        testFunction();
        console.log(`✅ ${testName}`);
        return true;
    } catch (error) {
        console.error(`❌ ${testName}: ${error.message}`);
        return false;
    }
}

function assertEqual(actual, expected, message) {
    if (actual !== expected) {
        throw new Error(`${message}: Expected ${expected}, got ${actual}`);
    }
}

function assertTrue(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function assertFalse(condition, message) {
    if (condition) {
        throw new Error(message);
    }
}

function assertArrayEqual(actual, expected, message) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(`${message}: Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
}

// ==================== USER MODEL TESTS ====================

function testUserCreation() {
    const user = new User({
        email: 'test@example.com',
        password: 'password123',
        role: 'user',
        profile: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-01',
            educationDetails: 'Bachelor of Science',
            caste: 'General',
            domainOfInterest: 'Civil Services'
        }
    });

    assertEqual(user.email, 'test@example.com', 'User email should be set correctly');
    assertEqual(user.role, 'user', 'User role should be set correctly');
    assertEqual(user.profile.fullName, 'John Doe', 'User full name should be set correctly');
}

function testUserValidation() {
    // Valid user
    const validUser = new User({
        email: 'valid@example.com',
        password: 'validpass123',
        role: 'user',
        profile: {
            fullName: 'Jane Smith',
            dateOfBirth: '1985-05-15',
            educationDetails: 'Master of Arts',
            caste: 'OBC',
            domainOfInterest: 'Banking'
        }
    });

    const validation = validUser.validate();
    assertTrue(validation.isValid, 'Valid user should pass validation');
    assertEqual(validation.errors.length, 0, 'Valid user should have no validation errors');

    // Invalid user - bad email
    const invalidUser = new User({
        email: 'invalid-email',
        password: 'short',
        role: 'invalid-role'
    });

    const invalidValidation = invalidUser.validate();
    assertFalse(invalidValidation.isValid, 'Invalid user should fail validation');
    assertTrue(invalidValidation.errors.length > 0, 'Invalid user should have validation errors');
}

function testUserEmailValidation() {
    const user = new User();

    assertTrue(user.isValidEmail('test@example.com'), 'Valid email should pass validation');
    assertTrue(user.isValidEmail('user.name@domain.co.uk'), 'Valid email with dots should pass validation');
    assertFalse(user.isValidEmail('invalid-email'), 'Invalid email should fail validation');
    assertFalse(user.isValidEmail('test@'), 'Incomplete email should fail validation');
    assertFalse(user.isValidEmail('@example.com'), 'Email without local part should fail validation');
}

function testUserPasswordValidation() {
    const user = new User();

    assertTrue(user.isValidPassword('password123'), 'Valid password should pass validation');
    assertTrue(user.isValidPassword('MyPass456'), 'Password with mixed case should pass validation');
    assertFalse(user.isValidPassword('short'), 'Short password should fail validation');
    assertFalse(user.isValidPassword('onlyletters'), 'Password without numbers should fail validation');
    assertFalse(user.isValidPassword('12345678'), 'Password without letters should fail validation');
}

function testUserDateOfBirthValidation() {
    const user = new User();

    assertTrue(user.isValidDateOfBirth('1990-01-01'), 'Valid date of birth should pass validation');
    assertTrue(user.isValidDateOfBirth('1980-12-25'), 'Valid date of birth should pass validation');
    assertFalse(user.isValidDateOfBirth('2010-01-01'), 'Too young age should fail validation');
    assertFalse(user.isValidDateOfBirth('1950-01-01'), 'Too old age should fail validation');
    assertFalse(user.isValidDateOfBirth('invalid-date'), 'Invalid date format should fail validation');
}

function testUserProfileCompleteness() {
    const user = new User({
        profile: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-01',
            educationDetails: 'Bachelor Degree',
            caste: 'General',
            domainOfInterest: 'Civil Services'
        }
    });

    assertTrue(user.checkProfileCompleteness(), 'Complete profile should return true');
    assertTrue(user.isProfileComplete, 'isProfileComplete should be set to true');

    // Incomplete profile
    const incompleteUser = new User({
        profile: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-01'
            // Missing other required fields
        }
    });

    assertFalse(incompleteUser.checkProfileCompleteness(), 'Incomplete profile should return false');
    assertFalse(incompleteUser.isProfileComplete, 'isProfileComplete should be set to false');
}

function testUserSerialization() {
    const userData = {
        id: 'user_123',
        email: 'test@example.com',
        password: 'password123',
        role: 'user',
        profile: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-01',
            educationDetails: 'Bachelor Degree',
            caste: 'General',
            domainOfInterest: 'Civil Services'
        },
        createdAt: '2024-01-01T00:00:00.000Z',
        isProfileComplete: true
    };

    const user = new User(userData);
    const serialized = user.serialize();
    
    assertTrue(typeof serialized === 'string', 'Serialized data should be a string');
    
    const deserialized = User.deserialize(serialized);
    assertEqual(deserialized.email, userData.email, 'Deserialized email should match original');
    assertEqual(deserialized.profile.fullName, userData.profile.fullName, 'Deserialized profile should match original');
}

function testUserIntegrityCheck() {
    // Valid user
    const validUser = new User({
        id: 'user_123',
        email: 'test@example.com',
        role: 'user',
        createdAt: '2024-01-01T00:00:00.000Z'
    });

    const integrity = validUser.checkIntegrity();
    assertTrue(integrity.isValid, 'Valid user should pass integrity check');

    // Invalid user - missing required fields
    const invalidUser = new User({
        // Missing id, email, role
    });

    const invalidIntegrity = invalidUser.checkIntegrity();
    assertFalse(invalidIntegrity.isValid, 'Invalid user should fail integrity check');
    assertTrue(invalidIntegrity.errors.length > 0, 'Invalid user should have integrity errors');
}

function testUserProfileUpdate() {
    const user = new User({
        email: 'test@example.com',
        profile: {
            fullName: 'John Doe',
            dateOfBirth: '1990-01-01'
        }
    });

    const newProfileData = {
        educationDetails: 'Master Degree',
        caste: 'General',
        domainOfInterest: 'Banking'
    };

    const success = user.updateProfile(newProfileData);
    assertTrue(success, 'Profile update should succeed');
    assertEqual(user.profile.educationDetails, 'Master Degree', 'Education details should be updated');
    assertTrue(user.updatedAt !== null, 'Updated timestamp should be set');
}

// ==================== EXAM MODEL TESTS ====================

function testExamCreation() {
    const exam = new Exam({
        title: 'UPSC Civil Services Examination',
        description: 'Civil Services Examination conducted by UPSC',
        domain: 'Civil Services',
        applicationFee: 100,
        applicationDeadline: '2024-03-15',
        examDate: '2024-06-02',
        resultDate: '2024-08-15',
        eligibilityCriteria: ['Graduate degree', 'Age 21-32'],
        createdBy: 'admin'
    });

    assertEqual(exam.title, 'UPSC Civil Services Examination', 'Exam title should be set correctly');
    assertEqual(exam.domain, 'Civil Services', 'Exam domain should be set correctly');
    assertEqual(exam.applicationFee, 100, 'Application fee should be set correctly');
}

function testExamValidation() {
    // Valid exam
    const validExam = new Exam({
        title: 'Valid Exam Title',
        description: 'This is a valid exam description with sufficient length',
        domain: 'Banking',
        applicationFee: 150,
        applicationDeadline: '2024-03-15',
        examDate: '2024-06-02',
        resultDate: '2024-08-15',
        eligibilityCriteria: ['Graduate degree required'],
        createdBy: 'admin'
    });

    const validation = validExam.validate();
    assertTrue(validation.isValid, 'Valid exam should pass validation');
    assertEqual(validation.errors.length, 0, 'Valid exam should have no validation errors');

    // Invalid exam
    const invalidExam = new Exam({
        title: 'AB', // Too short
        description: 'Short', // Too short
        domain: '', // Empty
        applicationFee: -50, // Negative
        applicationDeadline: 'invalid-date',
        eligibilityCriteria: [], // Empty array
        createdBy: '' // Empty
    });

    const invalidValidation = invalidExam.validate();
    assertFalse(invalidValidation.isValid, 'Invalid exam should fail validation');
    assertTrue(invalidValidation.errors.length > 0, 'Invalid exam should have validation errors');
}

function testExamDateLogicValidation() {
    // Test application deadline before exam date
    const exam = new Exam({
        title: 'Test Exam',
        description: 'Test exam description',
        domain: 'Test Domain',
        applicationDeadline: '2024-06-15', // After exam date
        examDate: '2024-06-02',
        eligibilityCriteria: ['Test criteria'],
        createdBy: 'admin'
    });

    const validation = exam.validate();
    assertFalse(validation.isValid, 'Exam with application deadline after exam date should fail validation');
    assertTrue(validation.errors.some(error => error.includes('Application deadline must be before exam date')), 
               'Should have specific error about application deadline');
}

function testExamSerialization() {
    const examData = {
        id: 'exam_123',
        title: 'Test Exam',
        description: 'Test exam description',
        domain: 'Test Domain',
        applicationFee: 100,
        applicationDeadline: '2024-03-15',
        examDate: '2024-06-02',
        resultDate: '2024-08-15',
        eligibilityCriteria: ['Graduate degree', 'Age 21-32'],
        isActive: true,
        createdBy: 'admin',
        createdAt: '2024-01-01T00:00:00.000Z'
    };

    const exam = new Exam(examData);
    const serialized = exam.serialize();
    
    assertTrue(typeof serialized === 'string', 'Serialized data should be a string');
    
    const deserialized = Exam.deserialize(serialized);
    assertEqual(deserialized.title, examData.title, 'Deserialized title should match original');
    assertEqual(deserialized.applicationFee, examData.applicationFee, 'Deserialized fee should match original');
    assertArrayEqual(deserialized.eligibilityCriteria, examData.eligibilityCriteria, 
                    'Deserialized criteria should match original');
}

function testExamIntegrityCheck() {
    // Valid exam
    const validExam = new Exam({
        id: 'exam_123',
        title: 'Test Exam',
        domain: 'Test Domain',
        createdAt: '2024-01-01T00:00:00.000Z'
    });

    const integrity = validExam.checkIntegrity();
    assertTrue(integrity.isValid, 'Valid exam should pass integrity check');

    // Invalid exam - wrong data types
    const invalidExam = new Exam({
        id: 123, // Should be string
        title: 'Test Exam',
        applicationFee: 'invalid', // Should be number
        eligibilityCriteria: 'not an array', // Should be array
        isActive: 'true' // Should be boolean
    });

    const invalidIntegrity = invalidExam.checkIntegrity();
    assertFalse(invalidIntegrity.isValid, 'Invalid exam should fail integrity check');
    assertTrue(invalidIntegrity.errors.length > 0, 'Invalid exam should have integrity errors');
}

function testExamStatusMethods() {
    const now = new Date();
    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
    const pastDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // 30 days ago

    // Upcoming exam
    const upcomingExam = new Exam({
        examDate: futureDate.toISOString().split('T')[0]
    });
    assertTrue(upcomingExam.isUpcoming(), 'Future exam should be upcoming');

    // Past exam
    const pastExam = new Exam({
        examDate: pastDate.toISOString().split('T')[0],
        resultDate: pastDate.toISOString().split('T')[0]
    });
    assertFalse(pastExam.isUpcoming(), 'Past exam should not be upcoming');
    assertTrue(pastExam.hasResults(), 'Past exam should have results');

    // Application open
    const openApplicationExam = new Exam({
        applicationDeadline: futureDate.toISOString().split('T')[0]
    });
    assertTrue(openApplicationExam.isApplicationOpen(), 'Future deadline should mean applications are open');
}

function testExamUpdate() {
    const exam = new Exam({
        title: 'Original Title',
        description: 'Original description',
        domain: 'Original Domain',
        eligibilityCriteria: ['Original criteria'],
        createdBy: 'admin'
    });

    const updateData = {
        title: 'Updated Title',
        description: 'Updated description with sufficient length',
        applicationFee: 200
    };

    const success = exam.updateExam(updateData);
    assertTrue(success, 'Exam update should succeed');
    assertEqual(exam.title, 'Updated Title', 'Title should be updated');
    assertEqual(exam.applicationFee, 200, 'Application fee should be updated');
    assertTrue(exam.updatedAt !== null, 'Updated timestamp should be set');
}

// ==================== DATA INTEGRITY CHECKER TESTS ====================

function testDataIntegrityChecker() {
    // Mock DataManager for testing
    const mockDataManager = {
        storageKeys: {
            USERS: 'users',
            EXAMS: 'exams'
        },
        getItem: function(key) {
            if (key === 'users') {
                return [
                    {
                        id: 'user_1',
                        email: 'valid@example.com',
                        role: 'user',
                        createdAt: '2024-01-01T00:00:00.000Z'
                    },
                    {
                        // Invalid user - missing required fields
                        email: 'invalid@example.com'
                    }
                ];
            }
            if (key === 'exams') {
                return [
                    {
                        id: 'exam_1',
                        title: 'Valid Exam',
                        domain: 'Test Domain',
                        createdAt: '2024-01-01T00:00:00.000Z'
                    }
                ];
            }
            return null;
        },
        getCurrentSession: function() {
            return { userId: 'user_1', email: 'test@example.com' };
        }
    };

    const integrityResult = DataIntegrityChecker.checkAllData(mockDataManager);
    
    assertFalse(integrityResult.isValid, 'Should detect corrupted data');
    assertTrue(integrityResult.errors.length > 0, 'Should have integrity errors');
    assertTrue(integrityResult.corruptedItems.length > 0, 'Should identify corrupted items');
}

// ==================== RUN ALL TESTS ====================

function runAllTests() {
    console.log('🧪 Running User and Exam Model Tests...\n');
    
    let passed = 0;
    let total = 0;

    // User Model Tests
    console.log('👤 User Model Tests:');
    total++; if (runTest('User Creation', testUserCreation)) passed++;
    total++; if (runTest('User Validation', testUserValidation)) passed++;
    total++; if (runTest('User Email Validation', testUserEmailValidation)) passed++;
    total++; if (runTest('User Password Validation', testUserPasswordValidation)) passed++;
    total++; if (runTest('User Date of Birth Validation', testUserDateOfBirthValidation)) passed++;
    total++; if (runTest('User Profile Completeness', testUserProfileCompleteness)) passed++;
    total++; if (runTest('User Serialization', testUserSerialization)) passed++;
    total++; if (runTest('User Integrity Check', testUserIntegrityCheck)) passed++;
    total++; if (runTest('User Profile Update', testUserProfileUpdate)) passed++;

    console.log('\n📋 Exam Model Tests:');
    total++; if (runTest('Exam Creation', testExamCreation)) passed++;
    total++; if (runTest('Exam Validation', testExamValidation)) passed++;
    total++; if (runTest('Exam Date Logic Validation', testExamDateLogicValidation)) passed++;
    total++; if (runTest('Exam Serialization', testExamSerialization)) passed++;
    total++; if (runTest('Exam Integrity Check', testExamIntegrityCheck)) passed++;
    total++; if (runTest('Exam Status Methods', testExamStatusMethods)) passed++;
    total++; if (runTest('Exam Update', testExamUpdate)) passed++;

    console.log('\n🔍 Data Integrity Checker Tests:');
    total++; if (runTest('Data Integrity Checker', testDataIntegrityChecker)) passed++;

    console.log(`\n📊 Test Results: ${passed}/${total} tests passed`);
    
    if (passed === total) {
        console.log('🎉 All tests passed!');
        return true;
    } else {
        console.log(`❌ ${total - passed} tests failed`);
        return false;
    }
}

// Run tests if this file is executed directly
if (typeof window !== 'undefined') {
    // Browser environment
    window.runModelTests = runAllTests;
} else if (typeof module !== 'undefined' && module.exports) {
    // Node.js environment
    module.exports = { runAllTests };
}

// Auto-run tests if models are available
if (typeof User !== 'undefined' && typeof Exam !== 'undefined') {
    runAllTests();
}