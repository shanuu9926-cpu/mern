# Day 11: Authentication Strategies (JWT, OAuth)

## Topic Overview

Authentication is a critical aspect of web application security that verifies the identity of users and systems. This topic covers various authentication strategies with a focus on JSON Web Tokens (JWT) and OAuth, exploring their implementation, security considerations, and best practices in Node.js applications.

## Detailed Explanation

### Authentication Fundamentals

#### 1. **Authentication vs. Authorization**

- **Authentication**: Verifies who a user is (identity verification)
- **Authorization**: Determines what a user can do (permission verification)

#### 2. **Authentication Factors**

- **Something you know**: Passwords, PINs, security questions
- **Something you have**: Mobile devices, security tokens, smart cards
- **Something you are**: Biometrics (fingerprints, facial recognition)
- **Somewhere you are**: Location-based authentication
- **Something you do**: Behavioral biometrics (typing patterns, gestures)

#### 3. **Common Authentication Methods**

- **Session-based Authentication**: Server maintains session state
- **Token-based Authentication**: Stateless authentication using tokens
- **Certificate-based Authentication**: Using digital certificates
- **Biometric Authentication**: Using physical characteristics
- **Multi-factor Authentication (MFA)**: Combining multiple authentication methods

### JSON Web Tokens (JWT)

#### 1. **JWT Structure**

A JWT consists of three parts separated by dots (`.`):

- **Header**: Contains the token type and signing algorithm
  ```json
  {
    "alg": "HS256",
    "typ": "JWT"
  }
  ```

- **Payload**: Contains the claims (user data and metadata)
  ```json
  {
    "sub": "1234567890",
    "name": "John Doe",
    "iat": 1516239022,
    "exp": 1516242622
  }
  ```

- **Signature**: Verifies the token hasn't been altered
  ```
  HMACSHA256(
    base64UrlEncode(header) + "." +
    base64UrlEncode(payload),
    secret
  )
  ```

#### 2. **JWT Claims**

- **Registered Claims**: Predefined claims like `iss` (issuer), `exp` (expiration time), `sub` (subject), `aud` (audience)
- **Public Claims**: Custom claims defined in the IANA JSON Web Token Registry
- **Private Claims**: Custom claims created for sharing information between parties

#### 3. **JWT Authentication Flow**

1. User logs in with credentials
2. Server validates credentials and generates a JWT
3. Server sends the JWT to the client
4. Client stores the JWT (localStorage, cookies, etc.)
5. Client includes the JWT in subsequent requests (Authorization header)
6. Server validates the JWT signature and processes the request

#### 4. **JWT Implementation in Node.js**

```javascript
const jwt = require('jsonwebtoken');

// Generate a token
function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

// Verify a token
function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}
```

#### 5. **JWT Security Considerations**

- **Token Storage**: Secure storage in HttpOnly cookies or secure localStorage
- **Token Expiration**: Short-lived tokens with refresh token mechanism
- **Sensitive Data**: Avoid storing sensitive information in the payload
- **Signature Algorithm**: Use strong algorithms (RS256 over HS256 for larger systems)
- **Secret Key Management**: Secure storage and rotation of secret keys
- **HTTPS**: Always use HTTPS to prevent token interception

### OAuth 2.0

#### 1. **OAuth 2.0 Overview**

OAuth 2.0 is an authorization framework that enables third-party applications to obtain limited access to a user's account on a server without exposing the user's credentials.

#### 2. **OAuth 2.0 Roles**

- **Resource Owner**: The user who owns the data
- **Client**: The application requesting access to the user's data
- **Authorization Server**: Issues access tokens after authenticating the resource owner
- **Resource Server**: Hosts the protected resources and accepts access tokens

#### 3. **OAuth 2.0 Grant Types**

- **Authorization Code**: For server-side applications
- **Implicit**: For browser-based or mobile applications (less secure, deprecated)
- **Resource Owner Password Credentials**: For trusted applications
- **Client Credentials**: For application access (no user involved)
- **Refresh Token**: For obtaining a new access token without re-authentication

#### 4. **OAuth 2.0 Flow (Authorization Code)**

1. Client redirects user to authorization server
2. User authenticates and approves the client's access request
3. Authorization server redirects back to client with an authorization code
4. Client exchanges the authorization code for an access token
5. Client uses the access token to access protected resources

#### 5. **OAuth 2.0 Implementation in Node.js**

```javascript
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/auth/google/callback'
  },
  function(accessToken, refreshToken, profile, done) {
    // Find or create user in your database
    User.findOrCreate({ googleId: profile.id }, function (err, user) {
      return done(err, user);
    });
  }
));

// Routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  function(req, res) {
    // Successful authentication, redirect home
    res.redirect('/');
  });
```

#### 6. **OAuth 2.0 Security Considerations**

- **PKCE (Proof Key for Code Exchange)**: Prevents authorization code interception
- **State Parameter**: Prevents CSRF attacks
- **Redirect URI Validation**: Prevents open redirector attacks
- **Token Storage**: Secure storage of tokens
- **Scope Limitation**: Request only necessary permissions
- **Token Expiration**: Use short-lived access tokens

### Combining JWT and OAuth

#### 1. **OAuth for Authentication, JWT for Session Management**

A common pattern is to use OAuth for initial authentication and JWT for subsequent session management:

1. User authenticates via OAuth provider (Google, Facebook, etc.)
2. Server creates a user record or retrieves existing user
3. Server generates a JWT containing user information
4. Client uses the JWT for subsequent API requests

#### 2. **Implementation Example**

```javascript
app.get('/auth/google/callback', 
  passport.authenticate('google', { failureRedirect: '/login' }),
  function(req, res) {
    // Generate JWT after successful OAuth authentication
    const token = jwt.sign(
      { id: req.user.id, email: req.user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    // Send token to client (via cookie, response, or redirect)
    res.cookie('token', token, { httpOnly: true });
    res.redirect('/');
  });
```

### Other Authentication Strategies

#### 1. **Social Authentication**

Leveraging social media platforms for authentication using OAuth:

- Google, Facebook, Twitter, GitHub, LinkedIn, etc.
- Simplifies user registration and login
- Reduces password fatigue for users

#### 2. **Passwordless Authentication**

Authentication without passwords:

- Email magic links
- SMS one-time passwords (OTP)
- WebAuthn/FIDO2 (biometric authentication)

#### 3. **API Keys**

Simple authentication for machine-to-machine communication:

- Static keys for service authentication
- Rate limiting and usage tracking
- Different from user authentication

## Interview Questions & Answers

### Q1: What are the key differences between JWT and session-based authentication?

**Answer**: 

JWT (JSON Web Token) and session-based authentication differ in several key aspects:

**State Management**:
- JWT: Stateless - the server doesn't need to store session information as all necessary data is contained within the token itself
- Session: Stateful - the server stores session information in memory or a database, and only a session ID is sent to the client

**Storage**:
- JWT: Stored on the client side (localStorage, cookies, etc.)
- Session: Session ID stored on client (typically in cookies), with session data stored on server

**Scalability**:
- JWT: More scalable for distributed systems as no server-side storage is required
- Session: Requires session synchronization across multiple servers or a centralized session store

**Performance**:
- JWT: Reduces database lookups but increases payload size in each request
- Session: Requires database lookup for each request but sends minimal data between client and server

**Security Considerations**:
- JWT: Cannot be invalidated before expiration without additional backend logic
- Session: Can be immediately invalidated on the server side

**Use Cases**:
- JWT: Better for microservices, distributed systems, and cross-domain scenarios
- Session: Better for monolithic applications and when immediate session invalidation is required

The choice between JWT and session-based authentication depends on the specific requirements of the application, including scalability needs, security requirements, and system architecture.

### Q2: How would you implement secure token-based authentication in a Node.js application?

**Answer**: 

Implementing secure token-based authentication in a Node.js application involves several key steps and best practices:

**1. Setup and Dependencies**:
```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config(); // For environment variables
```

**2. User Authentication and Token Generation**:
```javascript
app.post('/login', async (req, res) => {
  try {
    // Find user by email
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Verify password
    const validPassword = await bcrypt.compare(req.body.password, user.password);
    if (!validPassword) return res.status(401).json({ message: 'Invalid credentials' });
    
    // Generate access token
    const accessToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' } // Short-lived access token
    );
    
    // Generate refresh token
    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );
    
    // Store refresh token in database
    await User.findByIdAndUpdate(user._id, { refreshToken });
    
    // Send tokens to client
    res.cookie('refreshToken', refreshToken, { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    
    return res.json({ accessToken });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});
```

**3. Token Verification Middleware**:
```javascript
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) return res.status(401).json({ message: 'Access denied' });
  
  try {
    const verified = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}
```

**4. Refresh Token Endpoint**:
```javascript
app.post('/refresh-token', async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });
  
  try {
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    // Find user with this refresh token
    const user = await User.findOne({ _id: decoded.id, refreshToken });
    if (!user) return res.status(403).json({ message: 'Invalid refresh token' });
    
    // Generate new access token
    const accessToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );
    
    return res.json({ accessToken });
  } catch (error) {
    return res.status(403).json({ message: 'Invalid refresh token' });
  }
});
```

**5. Logout Endpoint**:
```javascript
app.post('/logout', authenticateToken, async (req, res) => {
  try {
    // Clear refresh token in database
    await User.findByIdAndUpdate(req.user.id, { refreshToken: null });
    
    // Clear cookie
    res.clearCookie('refreshToken');
    
    return res.json({ message: 'Logged out successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error' });
  }
});
```

**6. Security Best Practices**:
- Use environment variables for secrets
- Implement HTTPS
- Set appropriate token expiration times
- Use HttpOnly, secure, and SameSite cookies
- Implement CSRF protection
- Rotate JWT secrets periodically
- Validate and sanitize all user inputs
- Implement rate limiting for authentication endpoints

**7. Error Handling and Logging**:
```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

// Implement proper logging for authentication events
function logAuthEvent(user, event, success, ip) {
  // Log authentication events for security monitoring
  console.log(`Auth event: ${event}, User: ${user}, Success: ${success}, IP: ${ip}`);
  // In production, use a proper logging system
}
```

This implementation provides a secure foundation for token-based authentication with refresh tokens, proper error handling, and security best practices. In a production environment, additional security measures like rate limiting, IP-based restrictions, and comprehensive logging would be recommended.

### Q3: Explain the OAuth 2.0 authorization flow and its security considerations.

**Answer**: 

**OAuth 2.0 Authorization Flow (Authorization Code Grant)**

The Authorization Code grant type is the most common and secure OAuth 2.0 flow, especially for web applications. Here's how it works:

1. **Client Initialization**:
   - The client application registers with the authorization server and receives a client ID and client secret
   - The client configures authorized redirect URIs

2. **Authorization Request**:
   - The client redirects the user to the authorization server with parameters:
     - `response_type=code`
     - `client_id` (the client's identifier)
     - `redirect_uri` (where to send the authorization code)
     - `scope` (requested permissions)
     - `state` (random string to prevent CSRF attacks)

3. **User Authentication and Consent**:
   - The user authenticates with the authorization server
   - The user approves or denies the requested permissions

4. **Authorization Code Grant**:
   - If approved, the authorization server redirects back to the client's redirect URI with:
     - An authorization code
     - The same state parameter (for verification)

5. **Token Request**:
   - The client makes a server-to-server request to the token endpoint with:
     - The authorization code
     - Client ID and client secret
     - Redirect URI (must match the original request)

6. **Token Response**:
   - The authorization server validates the request and responds with:
     - Access token
     - Refresh token (optional)
     - Token type (usually "Bearer")
     - Expiration time
     - Scope (granted permissions)

7. **Resource Access**:
   - The client uses the access token to request protected resources from the resource server
   - The resource server validates the token and serves the requested resources if valid

**Security Considerations**

1. **PKCE (Proof Key for Code Exchange)**:
   - Protects against authorization code interception attacks
   - Essential for public clients (mobile apps, SPAs)
   - Process:
     - Client generates a code verifier (random string)
     - Client creates a code challenge (hash of the verifier)
     - Authorization request includes the code challenge
     - Token request includes the original code verifier for verification

2. **State Parameter**:
   - Prevents cross-site request forgery (CSRF) attacks
   - Should be a cryptographically random string
   - Verified when the authorization code is received

3. **Redirect URI Validation**:
   - Authorization server must strictly validate redirect URIs
   - Only pre-registered URIs should be allowed
   - Prevents open redirector attacks

4. **Token Security**:
   - Access tokens should be short-lived (typically 1 hour or less)
   - Refresh tokens should be long-lived but securely stored
   - Use HTTPS for all OAuth-related communications

5. **Scope Limitation**:
   - Request only the minimum necessary permissions
   - Users should be clearly informed about requested permissions
   - Authorization server should enforce scope restrictions

6. **Client Authentication**:
   - Confidential clients (with server-side component) should use client authentication
   - Public clients should implement PKCE

7. **Token Storage**:
   - Access tokens should be stored securely (memory for SPAs, secure storage for mobile)
   - Refresh tokens must be stored with higher security (HttpOnly cookies, secure storage)

8. **Token Revocation**:
   - Implement token revocation endpoints
   - Allow users to revoke access from third-party applications

9. **Additional Security Measures**:
   - Implement rate limiting on token endpoints
   - Monitor for suspicious authentication patterns
   - Use strong encryption for all sensitive data
   - Regularly rotate client secrets and tokens

By implementing these security considerations, OAuth 2.0 can provide a secure authorization framework for third-party access to protected resources without exposing user credentials.

### Q4: What are the security vulnerabilities associated with JWT and how would you mitigate them?

**Answer**: 

**JWT Security Vulnerabilities and Mitigations**

1. **Weak Signature Algorithm**
   - **Vulnerability**: Using weak algorithms like "none" or symmetric algorithms (HS256) when asymmetric algorithms are more appropriate
   - **Mitigation**: 
     - Use strong algorithms (RS256, ES256) for larger systems
     - Never accept tokens with "none" algorithm
     - Explicitly specify the expected algorithm when verifying tokens
     ```javascript
     jwt.verify(token, publicKey, { algorithms: ['RS256'] });
     ```

2. **Sensitive Data in Payload**
   - **Vulnerability**: JWTs are base64-encoded, not encrypted, so payload data is visible to anyone with the token
   - **Mitigation**:
     - Never store sensitive data (passwords, PII) in the payload
     - Use JWE (JSON Web Encryption) for sensitive data
     - Store only identifiers and minimal necessary information

3. **Token Theft**
   - **Vulnerability**: Stolen tokens can be used until they expire
   - **Mitigation**:
     - Store tokens in HttpOnly cookies with Secure and SameSite flags
     - Implement short expiration times (15-60 minutes)
     - Use refresh token rotation
     - Bind tokens to specific contexts (IP, device fingerprint)
     ```javascript
     // Set secure cookie
     res.cookie('token', token, {
       httpOnly: true,
       secure: true,
       sameSite: 'strict'
     });
     ```

4. **Lack of Token Revocation**
   - **Vulnerability**: JWTs cannot be invalidated before expiration
   - **Mitigation**:
     - Implement a token blacklist for revoked tokens
     - Use Redis or similar for efficient blacklist checking
     - Use short-lived access tokens with refresh tokens
     ```javascript
     // Check if token is blacklisted
     async function verifyToken(req, res, next) {
       const token = getTokenFromRequest(req);
       if (await redisClient.get(`blacklist:${token}`)) {
         return res.status(401).json({ message: 'Token revoked' });
       }
       // Continue with normal verification
     }
     ```

5. **JWT Replay Attacks**
   - **Vulnerability**: Valid tokens can be captured and reused
   - **Mitigation**:
     - Include a nonce claim in the token
     - Implement token binding (RFC 8471)
     - Use one-time-use tokens for critical operations

6. **Weak Secret Keys**
   - **Vulnerability**: Weak or compromised secret keys can allow token forgery
   - **Mitigation**:
     - Use strong, randomly generated secrets (at least 256 bits)
     - Implement key rotation policies
     - Use asymmetric keys (public/private key pairs) for larger systems
     ```javascript
     // Generate a strong secret
     const crypto = require('crypto');
     const secret = crypto.randomBytes(64).toString('hex');
     ```

7. **Missing Expiration**
   - **Vulnerability**: Tokens without expiration never become invalid
   - **Mitigation**:
     - Always include `exp` (expiration time) claim
     - Set reasonable expiration times based on security requirements
     ```javascript
     jwt.sign(payload, secret, { expiresIn: '15m' });
     ```

8. **Insecure Token Transmission**
   - **Vulnerability**: Tokens transmitted over insecure channels can be intercepted
   - **Mitigation**:
     - Always use HTTPS
     - Use secure cookies or Authorization header
     - Implement proper CORS policies

9. **Insufficient Validation**
   - **Vulnerability**: Not validating all required claims
   - **Mitigation**:
     - Validate issuer (`iss`), audience (`aud`), expiration (`exp`), and issued at (`iat`) claims
     - Implement proper error handling for validation failures
     ```javascript
     jwt.verify(token, secret, {
       algorithms: ['HS256'],
       issuer: 'your-app-name',
       audience: 'your-api'
     });
     ```

10. **Cross-Site Request Forgery (CSRF)**
    - **Vulnerability**: JWTs stored in cookies can be vulnerable to CSRF
    - **Mitigation**:
      - Implement anti-CSRF tokens
      - Use SameSite cookie attribute
      - Require additional headers for sensitive operations

11. **Improper Error Handling**
    - **Vulnerability**: Detailed error messages can reveal information about the token structure
    - **Mitigation**:
      - Use generic error messages
      - Log detailed errors server-side only
      - Implement proper exception handling

By addressing these vulnerabilities with the appropriate mitigations, you can significantly enhance the security of JWT-based authentication in your applications.

## Practical Exercise

Implement a complete authentication system for a RESTful API using both JWT and OAuth 2.0:

1. Create user registration and login endpoints with JWT authentication
2. Implement password hashing and validation
3. Add social login with Google OAuth 2.0
4. Implement refresh token functionality
5. Create middleware for protecting routes
6. Add token revocation and logout functionality
7. Implement proper error handling and security headers

Test your implementation with Postman or a similar API testing tool, ensuring all authentication flows work correctly and securely.