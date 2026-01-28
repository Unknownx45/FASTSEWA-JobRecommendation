/**
 * Simple validation script for DataManager functionality
 * Run this in browser console to test DataManager
 */

function validateDataManager() {
    console.log('=== DataManager Validation Test ===');
    
    try {
        // Test 1: Check if DataManager is available
        if (typeof DataManager === 'undefined') {
            console.error('❌ DataManager class not found');
            return false;
        }
        console.log('✅ DataManager class is available');
        
        // Test 2: Initialize DataManager
        const dm = new DataManager();
        console.log('✅ DataManager initialized successfully');
        
        // Test 3: Test basic storage operations
        const testData = { test: 'validation', timestamp: Date.now() };
        const setResult = dm.setItem('validation_test', testData);
        const getData = dm.getItem('validation_test');
        
        if (setResult && getData && getData.test === 'validation') {
            console.log('✅ Basic storage operations work');
        } else {
            console.error('❌ Basic storage operations failed');
            return false;
        }
        
        // Test 4: Test user operations
        const testUser = {
            email: 'validation@test.com',
            password: 'testpass123',
            role: 'user',
            profile: {
                fullName: 'Validation User',
                dateOfBirth: '1990-01-01',
                educationDetails: 'Test Education',
                caste: 'General',
                domainOfInterest: 'Civil Services'
            }
        };
        
        const savedUser = dm.saveUser(testUser);
        if (savedUser && savedUser.id && savedUser.email === testUser.email) {
            console.log('✅ User save operation works');
            
            const retrievedUser = dm.getUser(savedUser.id);
            if (retrievedUser && retrievedUser.id === savedUser.id) {
                console.log('✅ User retrieval works');
            } else {
                console.error('❌ User retrieval failed');
                return false;
            }
        } else {
            console.error('❌ User save operation failed');
            return false;
        }
        
        // Test 5: Test exam operations
        const testExam = {
            title: 'Validation Test Exam',
            description: 'Test exam for validation',
            domain: 'Test Domain',
            applicationFee: 100,
            applicationDeadline: '2024-06-01',
            examDate: '2024-07-01',
            isActive: true,
            createdBy: 'admin'
        };
        
        const savedExam = dm.saveExam(testExam);
        if (savedExam && savedExam.id && savedExam.title === testExam.title) {
            console.log('✅ Exam save operation works');
        } else {
            console.error('❌ Exam save operation failed');
            return false;
        }
        
        // Test 6: Test validation functions
        const emailValid = dm.isValidEmail('test@example.com');
        const emailInvalid = dm.isValidEmail('invalid-email');
        const dateValid = dm.isValidDate('2024-01-01');
        const dateInvalid = dm.isValidDate('invalid-date');
        
        if (emailValid && !emailInvalid && dateValid && !dateInvalid) {
            console.log('✅ Validation functions work correctly');
        } else {
            console.error('❌ Validation functions failed');
            return false;
        }
        
        // Test 7: Test session management
        const sessionCreated = dm.createSession(savedUser.id, savedUser.email, savedUser.role);
        const currentSession = dm.getCurrentSession();
        
        if (sessionCreated && currentSession && currentSession.userId === savedUser.id) {
            console.log('✅ Session management works');
        } else {
            console.error('❌ Session management failed');
            return false;
        }
        
        // Test 8: Test error handling
        try {
            dm.getUser(); // Should throw error
            console.error('❌ Error handling failed - should have thrown error');
            return false;
        } catch (error) {
            if (error.message.includes('required')) {
                console.log('✅ Error handling works correctly');
            } else {
                console.error('❌ Unexpected error message:', error.message);
                return false;
            }
        }
        
        console.log('🎉 All DataManager validation tests passed!');
        return true;
        
    } catch (error) {
        console.error('❌ Validation failed with error:', error);
        return false;
    }
}

// Auto-run validation if in browser
if (typeof window !== 'undefined') {
    // Wait for DOM and scripts to load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(validateDataManager, 1000);
        });
    } else {
        setTimeout(validateDataManager, 1000);
    }
}

// Export for manual testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = validateDataManager;
}