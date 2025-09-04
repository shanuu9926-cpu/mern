# Day 11: Authentication Strategies (JWT, OAuth) - Exercises

## Overview

This set of exercises focuses on implementing various authentication strategies in Node.js applications, with a particular emphasis on JWT (JSON Web Tokens) and OAuth 2.0. Authentication is a critical aspect of web application security, and understanding these strategies is essential for building secure applications.

## Prerequisites

Before starting these exercises, make sure you have:

1. Node.js and npm installed
2. MongoDB installed and running locally (or access to a MongoDB Atlas cluster)
3. Basic understanding of Express.js and RESTful APIs
4. Postman or a similar API testing tool

## Required Dependencies

You'll need to install the following npm packages for these exercises:

```bash
npm install express mongoose bcrypt jsonwebtoken passport passport-google-oauth20 speakeasy qrcode express-rate-limit helmet cors dotenv
```

## Exercise 1: JWT Authentication Implementation

In this exercise, you'll implement a complete JWT authentication system with user registration, login, token generation, and protected routes.

### Tasks:

1. Set up an Express.js application with MongoDB connection
2. Create a User model with proper password hashing
3. Implement user registration and login endpoints
4. Create middleware for JWT verification
5. Implement token refresh functionality
6. Create protected routes that require authentication

### Testing:

Test your implementation using Postman or a similar tool:
1. Register a new user
2. Log in and receive a JWT
3. Access a protected route with the JWT
4. Try accessing a protected route without a valid JWT (should fail)
5. Test token refresh functionality

## Exercise 2: OAuth 2.0 Integration with Google

In this exercise, you'll implement OAuth 2.0 authentication using Google as the provider.

### Tasks:

1. Set up a Google OAuth application in the Google Developer Console
   - Go to https://console.developers.google.com/
   - Create a new project
   - Configure the OAuth consent screen
   - Create OAuth client ID credentials
   - Set authorized redirect URIs (e.g., http://localhost:3000/auth/google/callback)
2. Implement the OAuth flow using Passport.js
3. Create routes for initiating OAuth authentication and handling callbacks
4. Generate JWT tokens after successful OAuth authentication
5. Create or update user profiles based on Google data

### Testing:

1. Test the Google OAuth login flow
2. Verify that a JWT is generated after successful OAuth authentication
3. Confirm that user data is properly stored in your database

## Exercise 3: Role-Based Access Control (RBAC)

In this exercise, you'll extend your JWT authentication system to include role-based access control.

### Tasks:

1. Modify the User model to include roles (admin, user, editor)
2. Create middleware to check user roles
3. Implement routes with different permission levels
4. Add role assignment during user registration or via an admin route

### Testing:

1. Create users with different roles
2. Test access to routes with different permission requirements
3. Verify that users can only access routes appropriate for their role

## Exercise 4: Secure Password Reset Flow

In this exercise, you'll implement a secure password reset mechanism using email verification.

### Tasks:

1. Create an endpoint to request a password reset
2. Generate a secure, time-limited reset token
3. Simulate sending an email with the reset link
4. Create an endpoint to process the password reset
5. Implement proper validation and security measures

### Testing:

1. Request a password reset for a registered user
2. Use the reset token to set a new password
3. Verify that expired or used tokens are rejected
4. Confirm that the user can log in with the new password

## Exercise 5: Multi-Factor Authentication

In this exercise, you'll implement a simple two-factor authentication system using time-based one-time passwords (TOTP).

### Tasks:

1. Use a library like speakeasy for TOTP generation
2. Modify the User model to store TOTP secret
3. Create endpoints to enable/disable 2FA
4. Update the login flow to require 2FA when enabled
5. Generate QR codes for easy setup with authenticator apps

### Testing:

1. Enable 2FA for a user account
2. Scan the QR code with an authenticator app (e.g., Google Authenticator)
3. Test the login flow with 2FA
4. Verify that 2FA can be disabled

## Additional Challenges

If you complete all the exercises, try these additional challenges:

1. Implement social login with multiple providers (Facebook, GitHub, etc.)
2. Add rate limiting to prevent brute force attacks
3. Implement account lockout after multiple failed login attempts
4. Add CSRF protection for cookie-based authentication
5. Implement IP-based restrictions or suspicious activity detection

## Resources

- [JWT.io](https://jwt.io/) - Debugger and information about JWTs
- [OAuth 2.0 Simplified](https://aaronparecki.com/oauth-2-simplified/) - A guide to OAuth 2.0
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Passport.js Documentation](http://www.passportjs.org/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

## Submission

Your submission should include:

1. Complete code for all exercises
2. A brief explanation of your implementation choices
3. Instructions for testing your authentication system
4. Any challenges you encountered and how you resolved them