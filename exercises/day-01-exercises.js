// Day 1: Node.js Architecture & Core Modules - Exercises

/**
 * Exercise 1: Create a Simple HTTP Server
 * 
 * Instructions:
 * 1. Use the http core module
 * 2. Create a server that listens on port 3000
 * 3. Respond with "Hello, World!" for all requests
 * 4. Include proper headers for text/plain content
 */

// Your code for Exercise 1 here
const http = require('http');

// Create HTTP server and listen on port 3000


// Test: Run this file with Node.js and visit http://localhost:3000 in your browser


/**
 * Exercise 2: File System Operations
 * 
 * Instructions:
 * 1. Use the fs core module
 * 2. Create a new file synchronously with some content
 * 3. Read the file asynchronously and log its contents
 * 4. Append additional content to the file asynchronously
 * 5. Read the updated file synchronously and log its contents
 */

// Your code for Exercise 2 here
const fs = require('fs');

// Create file synchronously


// Read file asynchronously


// Append to file asynchronously


// Read updated file synchronously


/**
 * Exercise 3: Custom Event Emitter
 * 
 * Instructions:
 * 1. Use the events core module
 * 2. Create a custom Logger class that extends EventEmitter
 * 3. Implement methods for info, warn, and error logs that emit corresponding events
 * 4. Set up listeners for each event type that log messages with timestamps
 * 5. Demonstrate the logger by triggering various log events
 */

// Your code for Exercise 3 here
const EventEmitter = require('events');

// Create Logger class extending EventEmitter


// Set up event listeners


// Demonstrate logger functionality


// Run this file with Node.js to test your solutions
// node day-01-exercises.js