// Day 6 Exercises: Authentication & Authorization

// ========================================================
// Exercise 1: Implement JWT Authentication
// ========================================================
/*
  Create a simple Express server with JWT-based authentication.
  Implement the following:
  1. User registration with password hashing
  2. User login that issues a JWT
  3. A protected route that requires a valid JWT
  4. JWT verification middleware
*/

const express = require('express');
const bcrypt = require('bcrypt'); // You'll need to install this
const jwt = require('jsonwebtoken'); // You'll need to install this

const app = express();
app.use(express.json());

// In-memory user database (in a real app, you'd use a proper database)
const users = [];

// Secret key for JWT signing (in a real app, use environment variables)
const JWT_SECRET = 'your-secret-key';

// TODO: Implement user registration endpoint
// POST /api/register
// Request body should contain username and password
// Hash the password before storing
app.post('/api/register', async (req, res) => {
  // Your code here
});

// TODO: Implement user login endpoint
// POST /api/login
// Request body should contain username and password
// Verify credentials and issue a JWT if valid
app.post('/api/login', async (req, res) => {
  // Your code here
});

// TODO: Implement JWT verification middleware
const authenticateToken = (req, res, next) => {
  // Your code here
};

// TODO: Implement a protected route
// GET /api/protected
// Should return user information only if a valid JWT is provided
app.get('/api/protected', authenticateToken, (req, res) => {
  // Your code here
});

// Start the server
// app.listen(3000, () => console.log('Server running on port 3000'));

// ========================================================
// Exercise 2: Implement Role-Based Access Control (RBAC)
// ========================================================
/*
  Extend the JWT authentication system to include role-based access control.
  Implement the following:
  1. Add roles to user registration (admin, editor, viewer)
  2. Include the role in the JWT payload
  3. Create middleware to check for specific roles
  4. Create routes that are restricted to certain roles
*/

// TODO: Modify user registration to include a role
// POST /api/register-with-role
app.post('/api/register-with-role', async (req, res) => {
  // Your code here
});

// TODO: Implement role-based authorization middleware
const authorizeRole = (allowedRoles) => {
  return (req, res, next) => {
    // Your code here
  };
};

// TODO: Implement routes with different role requirements
// GET /api/admin-only - only accessible by admins
app.get('/api/admin-only', authenticateToken, authorizeRole(['admin']), (req, res) => {
  // Your code here
});

// GET /api/editor-content - accessible by admins and editors
app.get('/api/editor-content', authenticateToken, authorizeRole(['admin', 'editor']), (req, res) => {
  // Your code here
});

// ========================================================
// Exercise 3: Implement OAuth 2.0 with Passport.js
// ========================================================
/*
  Create an Express application that implements OAuth 2.0 authentication
  using Passport.js with a provider like Google.
  
  You'll need to:
  1. Set up a project in the Google Developer Console to get credentials
  2. Install passport and passport-google-oauth20
  3. Configure Passport with the Google strategy
  4. Implement the authentication routes
  5. Handle the authentication callback
  6. Create a protected route that requires authentication
  
  Note: This is a more advanced exercise that requires external setup.
  You may need to adapt it based on your specific environment.
*/

/*
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');

// Configure session
app.use(session({
  secret: 'your-session-secret',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// TODO: Configure Google Strategy
passport.use(new GoogleStrategy({
  clientID: 'YOUR_GOOGLE_CLIENT_ID',
  clientSecret: 'YOUR_GOOGLE_CLIENT_SECRET',
  callbackURL: 'http://localhost:3000/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
  // Your code here
}));

// Serialize and deserialize user
passport.serializeUser((user, done) => {
  // Your code here
});

passport.deserializeUser((id, done) => {
  // Your code here
});

// TODO: Implement authentication routes
// GET /auth/google
app.get('/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// TODO: Implement callback route
// GET /auth/google/callback
app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Your code here
  }
);

// TODO: Implement middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  // Your code here
};

// TODO: Implement a protected route
// GET /profile
app.get('/profile', isAuthenticated, (req, res) => {
  // Your code here
});
*/

// ========================================================
// Bonus Challenge: Implement Security Best Practices
// ========================================================
/*
  Enhance your authentication system with security best practices:
  
  1. Implement rate limiting for login attempts
  2. Add CSRF protection
  3. Set secure HTTP headers using Helmet
  4. Implement password strength validation
  5. Add account lockout after multiple failed attempts
  
  This is an open-ended challenge - implement as many features as you can!
*/

// Example of rate limiting (you'll need to install express-rate-limit)
/*
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again after 15 minutes'
});

// Apply rate limiting to login route
app.post('/api/login', loginLimiter, async (req, res) => {
  // Your login code here
});
*/

// Example of password strength validation
function validatePassword(password) {
  // Implement password validation logic
  // Return true if valid, false otherwise
}

module.exports = app; // Export for testing