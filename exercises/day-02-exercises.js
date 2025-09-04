// Day 2: Asynchronous Programming in Node.js - Exercises

const fs = require('fs');
const path = require('path');

/**
 * Exercise 1: Callback to Promise Conversion
 * 
 * Instructions:
 * 1. Take the provided callback-based function that reads a file
 * 2. Create a new version that returns a Promise instead
 * 3. Demonstrate the usage of both versions
 */

// Callback-based function
function readFileCallback(filePath, callback) {
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      callback(err, null);
      return;
    }
    callback(null, data);
  });
}

// Your code: Convert to Promise-based function
function readFilePromise(filePath) {
  // Implement the Promise-based version here
}

// Demonstrate both versions
const testFilePath = path.join(__dirname, 'test-file.txt');

// Create a test file for the exercise
fs.writeFileSync(testFilePath, 'This is a test file for Day 2 exercises.');

// Test callback version
console.log('Testing callback version:');
// Your code here

// Test Promise version
console.log('\nTesting Promise version:');
// Your code here

// Test async/await with your Promise version
console.log('\nTesting async/await with Promise version:');
// Your code here


/**
 * Exercise 2: Sequential vs. Parallel Execution
 * 
 * Instructions:
 * 1. Create a function that simulates an asynchronous operation (e.g., API call)
 * 2. Implement a sequential processing function using async/await
 * 3. Implement a parallel processing function using Promise.all()
 * 4. Compare the execution time of both approaches
 */

// Simulated asynchronous operation (e.g., API call)
function simulateApiCall(id) {
  return new Promise((resolve) => {
    // Simulate variable response time between 100-300ms
    const delay = 100 + Math.floor(Math.random() * 200);
    setTimeout(() => {
      resolve({ id, data: `Result for ID ${id}`, delay });
    }, delay);
  });
}

// Your code: Implement sequential processing
async function processSequentially(ids) {
  // Process each ID sequentially and return results
}

// Your code: Implement parallel processing
async function processInParallel(ids) {
  // Process all IDs in parallel and return results
}

// Test and compare both approaches
async function compareApproaches() {
  const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  
  console.log('\nComparing sequential vs parallel execution:');
  
  // Test sequential processing
  // Your code here
  
  // Test parallel processing
  // Your code here
}

// Run the comparison
// compareApproaches();


/**
 * Exercise 3: Implement a Concurrency Limiter
 * 
 * Instructions:
 * 1. Implement a concurrency limiter class or function
 * 2. The limiter should accept a maximum number of concurrent operations
 * 3. Process an array of items respecting the concurrency limit
 * 4. Ensure all operations complete successfully
 * 5. Add proper error handling
 */

// Your code: Implement a concurrency limiter
class ConcurrencyLimiter {
  // Implement the concurrency limiter
}

// Test the concurrency limiter
async function testConcurrencyLimiter() {
  const ids = Array.from({ length: 20 }, (_, i) => i + 1);
  const limiter = new ConcurrencyLimiter(3); // Allow 3 concurrent operations
  
  console.log('\nTesting concurrency limiter with 20 tasks and limit of 3:');
  
  // Your code here to process ids with the limiter
}

// Run the concurrency limiter test
// testConcurrencyLimiter();


// Uncomment the function calls to run the exercises
// Clean up the test file when done
// fs.unlinkSync(testFilePath);