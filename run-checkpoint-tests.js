/**
 * Node.js Test Runner for Data Layer Checkpoint
 */

// Mock localStorage for Node.js environment
global.localStorage = {
    store: {},
    getItem: function(key) { 
        return this.store[key] || null; 
    },
    setItem: function(key, value) { 
        if (typeof value !== 'string') {
            throw new Error('Value must be a string');
        }
        this.store[key] = value; 
    },
    removeItem: function(key) { 
        delete this.store[key]; 
    },
    clear: function() { 
        this.store = {}; 
    }
};

// Mock window object
global.window = {
    GovExamApp: {
        ui: {
            showNotification: function(message, type) {
                console.log(`[${type.toUpperCase()}] ${message}`);
            }
        }
    }
};

// Load the modules
const fs = require('fs');

try {
    // Read and execute the models file
    console.log('Loading models...');
    const modelsCode = fs.readFileSync('js/models.js', 'utf8');
    eval(modelsCode);
    console.log('✅ Models loaded successfully');

    // Read and execute the data manager file
    console.log('Loading DataManager...');
    const dataManagerCode = fs.readFileSync('js/data-manager.js', 'utf8');
    eval(dataManagerCode);
    console.log('✅ DataManager loaded successfully');

    // Read and execute the checkpoint test file
    console.log('Loading checkpoint tests...');
    const checkpointCode = fs.readFileSync('test-checkpoint.js', 'utf8');
    eval(checkpointCode);
    console.log('✅ Checkpoint tests loaded successfully');

    console.log('\n' + '='.repeat(50));
    console.log('STARTING DATA LAYER CHECKPOINT TESTS');
    console.log('='.repeat(50) + '\n');

    // Run the tests
    const success = runCheckpointTests();
    
    console.log('\n' + '='.repeat(50));
    if (success) {
        console.log('🎉 CHECKPOINT PASSED: Data layer is functioning correctly!');
        process.exit(0);
    } else {
        console.log('❌ CHECKPOINT FAILED: Data layer needs attention!');
        process.exit(1);
    }

} catch (error) {
    console.error('❌ Test execution failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
}