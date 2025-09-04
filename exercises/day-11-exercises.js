/**
 * Day 11 Exercises: Authentication Strategies (JWT, OAuth)
 * 
 * These exercises will help you practice implementing different authentication
 * strategies in Node.js applications, focusing on JWT and OAuth.
 */

/**
 * Exercise 1: JWT Authentication Implementation
 * 
 * Create a complete JWT authentication system with the following features:
 * - User registration and login
 * - JWT token generation and verification
 * - Protected routes
 * - Token refresh mechanism
 * 
 * Requirements:
 * 1. Use Express.js for the API
 * 2. Use MongoDB/Mongoose for the user database
 * 3. Implement proper password hashing with bcrypt
 * 4. Create middleware for route protection
 */

// TODO: Implement JWT Authentication

// 1. Set up Express and required dependencies
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

// 2. Create User model
// TODO: Define User schema and model

// 3. Implement user registration endpoint
// TODO: Create POST /api/auth/register endpoint

// 4. Implement user login endpoint
// TODO: Create POST /api/auth/login endpoint

// 5. Create authentication middleware
// TODO: Implement auth middleware function

// 6. Implement token refresh endpoint
// TODO: Create POST /api/auth/refresh endpoint

// 7. Create a protected route
// TODO: Create GET /api/profile endpoint that requires authentication

/**
 * Exercise 2: OAuth 2.0 Integration with Google
 * 
 * Implement OAuth 2.0 authentication using Google as the provider.
 * 
 * Requirements:
 * 1. Set up a Google OAuth application in Google Developer Console
 * 2. Implement the OAuth flow using passport.js
 * 3. Create a user profile from Google data
 * 4. Generate JWT tokens after successful OAuth authentication
 */

// TODO: Implement OAuth 2.0 with Google

// 1. Set up Passport.js with Google strategy
// TODO: Configure Passport with Google OAuth 2.0 strategy

// 2. Create OAuth routes
// TODO: Implement routes for Google authentication

// 3. Handle OAuth callback and JWT generation
// TODO: Create callback handler that generates JWT after successful OAuth login

/**
 * Exercise 3: Role-Based Access Control (RBAC)
 * 
 * Extend your JWT authentication system to include role-based access control.
 * 
 * Requirements:
 * 1. Modify the User model to include roles (admin, user, editor)
 * 2. Create middleware to check user roles
 * 3. Implement routes with different permission levels
 */

// TODO: Implement Role-Based Access Control

// 1. Update User model with roles
// TODO: Add roles field to User schema

// 2. Create role-checking middleware
// TODO: Implement middleware to verify user roles

// 3. Create routes with different permission requirements
// TODO: Implement routes accessible by different roles

/**
 * Exercise 4: Secure Password Reset Flow
 * 
 * Implement a secure password reset mechanism using email verification.
 * 
 * Requirements:
 * 1. Create an endpoint to request password reset
 * 2. Generate a secure, time-limited reset token
 * 3. Send an email with the reset link (simulate this part)
 * 4. Create an endpoint to process the password reset
 */

// TODO: Implement Secure Password Reset

// 1. Create password reset request endpoint
// TODO: Implement POST /api/auth/forgot-password endpoint

// 2. Generate and store reset token
// TODO: Create function to generate secure reset tokens

// 3. Simulate sending reset email
// TODO: Create function to "send" password reset email

// 4. Implement password reset endpoint
// TODO: Create POST /api/auth/reset-password endpoint

/**
 * Exercise 5: Multi-Factor Authentication
 * 
 * Implement a simple two-factor authentication system using time-based one-time passwords (TOTP).
 * 
 * Requirements:
 * 1. Use a library like speakeasy for TOTP generation
 * 2. Modify the User model to store TOTP secret
 * 3. Create endpoints to enable/disable 2FA
 * 4. Update the login flow to require 2FA when enabled
 */

// TODO: Implement Multi-Factor Authentication

// 1. Set up TOTP library
// TODO: Configure speakeasy or similar library

// 2. Update User model for 2FA
// TODO: Add 2FA fields to User schema

// 3. Create endpoint to enable 2FA
// TODO: Implement POST /api/auth/enable-2fa endpoint

// 4. Create endpoint to verify and activate 2FA
// TODO: Implement POST /api/auth/verify-2fa endpoint

// 5. Modify login flow to check for 2FA requirement
// TODO: Update login endpoint to handle 2FA

// Export any necessary functions or objects for testing
module.exports = {
  // Export your functions here
};