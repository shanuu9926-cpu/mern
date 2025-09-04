/**
 * Day 4 Exercises: Express.js Framework Fundamentals
 * 
 * This file contains starter code for the exercises related to Express.js.
 * Complete the exercises according to the instructions in the comments.
 */

// Import required modules
const express = require('express');

/**
 * Exercise 1: Basic Express Server with Routes
 * 
 * Instructions:
 * 1. Set up an Express server that listens on port 3000
 * 2. Create routes for GET, POST, PUT, and DELETE operations on a "users" resource
 * 3. Implement basic request logging middleware
 * 4. Add error handling for non-existent routes
 */

// Sample data
let users = [
  { id: 1, name: 'John Doe', email: 'john@example.com' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
];

// TODO: Create an Express application

// TODO: Implement request logging middleware

// TODO: Implement routes for the users resource
// GET /users - Get all users
// GET /users/:id - Get a specific user
// POST /users - Create a new user
// PUT /users/:id - Update a user
// DELETE /users/:id - Delete a user

// TODO: Implement error handling for non-existent routes

// TODO: Start the server

/**
 * Exercise 2: Express Router Implementation
 * 
 * Instructions:
 * 1. Create a separate router module for the users resource
 * 2. Implement all CRUD operations in the router
 * 3. Mount the router in the main application
 * 4. Add route-specific middleware to the router
 * 
 * Note: You can create a new file called 'userRoutes.js' for this exercise
 * and import it here, or you can implement it as a comment below.
 */

/*
// Example structure for userRoutes.js:

const express = require('express');
const router = express.Router();

// Router-specific middleware
// TODO: Implement middleware that logs information about user-related requests

// TODO: Implement CRUD routes
// GET / - Get all users
// GET /:id - Get a specific user
// POST / - Create a new user
// PUT /:id - Update a user
// DELETE /:id - Delete a user

module.exports = router;

// In main app:
// const userRoutes = require('./userRoutes');
// app.use('/users', userRoutes);
*/

/**
 * Exercise 3: Middleware Chain
 * 
 * Instructions:
 * 1. Create an Express application with at least 3 custom middleware functions
 * 2. Each middleware should modify the request or response object
 * 3. Implement both application-level and route-specific middleware
 * 4. Demonstrate the order of middleware execution
 */

// TODO: Create an Express application for middleware demonstration

// TODO: Implement at least 3 custom middleware functions
// Examples:
// - Request timestamp middleware
// - Request ID middleware
// - User agent logger middleware

// TODO: Apply middleware at application level

// TODO: Create routes with route-specific middleware

// TODO: Start the server

/**
 * Bonus Exercise: Error Handling in Express
 * 
 * Instructions:
 * 1. Create an Express application with routes that might throw errors
 * 2. Implement custom error handling middleware
 * 3. Create a route that throws a synchronous error
 * 4. Create a route that throws an asynchronous error
 * 5. Handle 404 errors for non-existent routes
 */

// TODO: Create an Express application for error handling demonstration

// TODO: Implement routes that might throw errors

// TODO: Implement custom error handling middleware

// TODO: Start the server

/**
 * Solution Examples (uncomment to see)
 */

/*
// Exercise 1 Solution
const app = express();

// Middleware for logging requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Parse JSON request bodies
app.use(express.json());

// Routes for users resource
app.get('/users', (req, res) => {
  res.json(users);
});

app.get('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

app.post('/users', (req, res) => {
  const newUser = {
    id: users.length + 1,
    name: req.body.name,
    email: req.body.email
  };
  users.push(newUser);
  res.status(201).json(newUser);
});

app.put('/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  
  user.name = req.body.name || user.name;
  user.email = req.body.email || user.email;
  
  res.json(user);
});

app.delete('/users/:id', (req, res) => {
  const userIndex = users.findIndex(u => u.id === parseInt(req.params.id));
  if (userIndex === -1) return res.status(404).json({ message: 'User not found' });
  
  const deletedUser = users.splice(userIndex, 1);
  res.json(deletedUser[0]);
});

// Error handling for non-existent routes
app.use((req, res, next) => {
  res.status(404).json({ message: `Cannot ${req.method} ${req.url}` });
});

// Start the server
app.listen(3000, () => {
  console.log('Server running on port 3000');
});
*/

/*
// Exercise 3 Solution
const middlewareApp = express();

// Middleware 1: Request timestamp
const timestampMiddleware = (req, res, next) => {
  req.timestamp = new Date().toISOString();
  console.log(`Request received at: ${req.timestamp}`);
  next();
};

// Middleware 2: Request ID
const requestIdMiddleware = (req, res, next) => {
  req.requestId = Math.random().toString(36).substring(2, 15);
  console.log(`Request ID assigned: ${req.requestId}`);
  next();
};

// Middleware 3: Response time tracker
const responseTimeMiddleware = (req, res, next) => {
  const start = Date.now();
  
  // Override res.send to calculate response time
  const originalSend = res.send;
  res.send = function(...args) {
    const responseTime = Date.now() - start;
    res.set('X-Response-Time', `${responseTime}ms`);
    console.log(`Response time: ${responseTime}ms`);
    return originalSend.apply(res, args);
  };
  
  next();
};

// Apply middleware at application level
middlewareApp.use(timestampMiddleware);
middlewareApp.use(requestIdMiddleware);
middlewareApp.use(responseTimeMiddleware);

// Route-specific middleware
const authMiddleware = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (!apiKey || apiKey !== 'secret-key') {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  console.log('Authentication successful');
  next();
};

// Public route
middlewareApp.get('/public', (req, res) => {
  res.json({
    message: 'This is a public endpoint',
    requestId: req.requestId,
    timestamp: req.timestamp
  });
});

// Protected route with route-specific middleware
middlewareApp.get('/protected', authMiddleware, (req, res) => {
  res.json({
    message: 'This is a protected endpoint',
    requestId: req.requestId,
    timestamp: req.timestamp
  });
});

// Start the server
middlewareApp.listen(3001, () => {
  console.log('Middleware demonstration server running on port 3001');
});
*/