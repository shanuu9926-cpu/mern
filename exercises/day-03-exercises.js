// Day 3: Event Loop & Performance Optimization - Exercises

/**
 * Exercise 1: Event Loop Visualization
 * 
 * Instructions:
 * 1. Use setTimeout(), setImmediate(), process.nextTick(), and a file I/O operation
 * 2. Log the order of execution for each callback
 * 3. Explain why the callbacks execute in the observed order
 */

const fs = require('fs');

console.log('Script start');

// Your code here: Add various timers and I/O operations
// Remember to log when each callback executes


// Expected output explanation:
// Add comments explaining the expected order of execution and why


/**
 * Exercise 2: Memory Leak Detection
 * 
 * Instructions:
 * 1. Create an Express server with an endpoint that has a memory leak
 * 2. Implement memory usage monitoring
 * 3. Add an endpoint to trigger garbage collection and log memory stats
 * 4. Fix the memory leak and demonstrate the improvement
 */

const express = require('express');
// Uncomment the following line to run the server
// const app = express();

// Global array that will cause a memory leak
const requestData = [];

// Your code here: Create routes including one with a memory leak


// Your code here: Implement memory usage monitoring


// Your code here: Add endpoint to trigger garbage collection


// Your code here: Implement the fixed version without memory leak


// Uncomment to start the server
// const PORT = 3000;
// app.listen(PORT, () => {
//   console.log(`Memory leak demo server running on port ${PORT}`);
//   console.log('Visit http://localhost:3000/leak to trigger the leak');
//   console.log('Visit http://localhost:3000/stats to see memory usage');
//   console.log('Visit http://localhost:3000/gc to trigger garbage collection');
//   console.log('Visit http://localhost:3000/fixed to use the fixed version');
// });


/**
 * Exercise 3: CPU-Intensive Task Optimization
 * 
 * Instructions:
 * 1. Create a function that calculates Fibonacci numbers recursively (intentionally inefficient)
 * 2. Implement an endpoint that uses this function directly (blocking the event loop)
 * 3. Create a worker thread implementation that offloads the calculation
 * 4. Compare the performance and event loop impact of both approaches
 */

// Inefficient recursive Fibonacci function
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Your code here: Create an Express endpoint that uses the fibonacci function directly


// Your code here: Implement a worker thread version
// const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');


// Your code here: Create an Express endpoint that uses the worker thread implementation


// Your code here: Add code to compare performance


// To run this exercise:
// 1. Uncomment the Express server code
// 2. Install required dependencies: npm install express
// 3. Run the script: node day-03-exercises.js
// 4. Use a tool like Apache Bench to test performance: ab -n 10 -c 2 http://localhost:3000/fibonacci/40