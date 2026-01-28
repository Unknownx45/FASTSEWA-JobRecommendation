/**
 * Checkpoint Test for Data Layer Functionality
 * Tests DataManager and Models to ensure they work correctly
 */

// Simple test runner
function runTest(testName, testFunction) {
    try {
        const result = testFunction();
        if (result !== false) {
            console.log(`✅ ${testName}: PASSED`);
            return true;
        } else {
            console.log(`❌ ${testName}: FAILED`);
            return false;
        }
    } catch (error) {
        console.log(`❌ ${testName}: ERROR - ${error.message}`);
        return false;
    }
}

// Test 1: Check if classes are available
function testClassAvailability() {
    if (typeof DataManager === 'undefined') {
        throw new Error('DataManager class not found');
    }
    if (typeof User === 'undefined') {
        throw new Error('User class not found');
    }
    if (typeof Exam === 'undefined') {
        throw new Error('Exam class not found');
    }
    return true;
}

// Test 2: DataManager initialization
function testDataManagerInit() {
    const dm = new DataManager();
    if (!dm || !dm.storageKeys) {
        throw new Error('DataManager initialization failed');
    }
    return true;
}

// Test 3: User model functionality
function testUserModel() {
    const user = new User({
        email: 'test@example.com',
        password: 'testpass123',
        role: 'user',
        profile: {
            fullName: 'Test User',
            dateOfBirth: '1990-01-01',
            educationDetails: 'Bachelor Degree',
            caste: 'General',
            domainOfInterest: 'Civil Services'
        }
    });
    
    const validation = user.validate();
    if (!validation.isValid) {
        throw new Error(`User validation failed: ${validation.errors.join(', ')}`);
    }
    
    const serialized = user.serialize();
    const deserialized = User.deserialize(serialized);
    if (deserialized.email !== user.email) {
        throw new Error('User serialization/deserialization failed');
    }
    
    return true;
}

// Test 4: Exam model functionality
function testExamModel() {
    const exam = new Exam({
        title: 'Test Exam 2024',
        description: 'This is a test exam for validation',
        domain: 'Civil Services',
        applicationFee: 100,
        applicationDeadline: '2024-03-15',
        examDate: '2024-06-02',
        resultDate: '2024-08-15',
        eligibilityCriteria: ['Graduate degree required'],
        createdBy: 'admin'
    });
    
    const validation = exam.validate();
    if (!validation.isValid) {
        throw new Error(`Exam validation failed: ${validation.errors.join(', ')}`);
    }
    
    const serialized = exam.serialize();
    const deserialized = Exam.deserialize(serialized);
    if (deserialized.title !== exam.title) {
        throw new Error('Exam serialization/deserialization failed');
    }
    
    return true;
}

// Test 5: DataManager CRUD operations
function testDataManagerCRUD() {
    const dm = new DataManager();
    
    // Test basic storage
    const testData = { test: 'value', timestamp: Date.now() };
    const setResult = dm.setItem('test_key', testData);
    const getData = dm.getItem('test_key');
    
    if (!setResult || !getData || getData.test !== 'value') {
        throw new Error('Basic storage operations failed');
    }
    
    // Test user operations
    const userData = {
        email: 'checkpoint@test.com',
        password: 'testpass123',
        role: 'user',
        profile: {
            fullName: 'Checkpoint User',
            dateOfBirth: '1990-01-01',
            educationDetails: 'Test Education',
            caste: 'General',
            domainOfInterest: 'Civil Services'
        }
    };
    
    const savedUser = dm.saveUser(userData);
    if (!savedUser || !savedUser.id) {
        throw new Error('User save operation failed');
    }
    
    const retrievedUser = dm.getUser(savedUser.id);
    if (!retrievedUser || retrievedUser.id !== savedUser.id) {
        throw new Error('User retrieval failed');
    }
    
    // Test exam operations
    const examData = {
        title: 'Checkpoint Test Exam',
        description: 'Test exam for checkpoint validation',
        domain: 'Test Domain',
        applicationFee: 100,
        applicationDeadline: '2024-06-01',
        examDate: '2024-07-01',
        eligibilityCriteria: ['Test criteria'],
        createdBy: 'admin'
    };
    
    const savedExam = dm.saveExam(examData);
    if (!savedExam || !savedExam.id) {
        throw new Error('Exam save operation failed');
    }
    
    return true;
}

// Test 6: Data integrity
function testDataIntegrity() {
    if (typeof DataIntegrityChecker === 'undefined') {
        throw new Error('DataIntegrityChecker not available');
    }
    
    // Create mock data manager for testing
    const mockDataManager = {
        storageKeys: { USERS: 'users', EXAMS: 'exams' },
        getItem: function(key) {
            if (key === 'users') {
                return [
                    { id: 'user_1', email: 'valid@example.com', role: 'user' },
                    { email: 'invalid@example.com' } // Missing required fields
                ];
            }
            return [];
        },
        getCurrentSession: () => ({ userId: 'user_1', email: 'test@example.com' })
    };
    
    const result = DataIntegrityChecker.checkAllData(mockDataManager);
    if (result.isValid) {
        throw new Error('Should have detected corrupted data');
    }
    
    return true;
}

// Run all tests
function runCheckpointTests() {
    console.log('🧪 Running Data Layer Checkpoint Tests...\n');
    
    const tests = [
        ['Class Availability', testClassAvailability],
        ['DataManager Initialization', testDataManagerInit],
        ['User Model Functionality', testUserModel],
        ['Exam Model Functionality', testExamModel],
        ['DataManager CRUD Operations', testDataManagerCRUD],
        ['Data Integrity Checking', testDataIntegrity]
    ];
    
    let passed = 0;
    let total = tests.length;
    
    tests.forEach(([name, testFunc]) => {
        if (runTest(name, testFunc)) {
            passed++;
        }
    });
    
    console.log(`\n📊 Test Results: ${passed}/${total} tests passed`);
    
    if (passed === total) {
        console.log('🎉 All checkpoint tests passed! Data layer is functioning correctly.');
        return true;
    } else {
        console.log(`❌ ${total - passed} tests failed. Data layer needs attention.`);
        return false;
    }
}

// Export for browser use
if (typeof window !== 'undefined') {
    window.runCheckpointTests = runCheckpointTests;
}