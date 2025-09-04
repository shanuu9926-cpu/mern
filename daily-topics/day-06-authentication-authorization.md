# Day 6: Authentication and Authorization

## Topic Overview

Authentication and authorization are fundamental security concepts in web applications. Authentication verifies the identity of users, while authorization determines what actions they can perform. Today, we'll explore various authentication and authorization strategies for Node.js applications, focusing on implementation with Express.js.

## Detailed Explanation

### Authentication vs. Authorization

**Authentication** is the process of verifying the identity of a user, system, or entity. It answers the question: "Who are you?"

**Authorization** is the process of determining whether an authenticated entity has permission to access a resource or perform an action. It answers the question: "What are you allowed to do?"

### Authentication Strategies

#### 1. Session-Based Authentication

Session-based authentication is a stateful authentication method where the server creates and stores a session for the user after they log in. The session ID is then sent to the client as a cookie, which is included in subsequent requests.

**How it works**:

1. User submits login credentials (username/password)
2. Server verifies credentials against the database
3. If valid, server creates a session and stores session data
4. Server sends a session ID to the client as a cookie
5. Client includes the cookie in subsequent requests
6. Server validates the session ID and retrieves session data
7. When the user logs out, the server destroys the session

**Implementation with Express.js**:

```javascript
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();

// Configure session middleware
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
    httpOnly: true, // Prevents client-side JS from reading the cookie
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(express.json());

// Mock user database
const users = [
  {
    id: 1,
    username: 'user1',
    // Hashed password: 'password123'
    password: '$2b$10$rBiIQSQwZYdPGGJvT3Kqy.9JLwGGGuBPYNt9gWOXEDTeNVJGvTEOW'
  }
];

// Login route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  // Find user
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  // Create session
  req.session.userId = user.id;
  
  res.json({ message: 'Login successful' });
});

// Protected route
app.get('/profile', (req, res) => {
  // Check if user is authenticated
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Find user
  const user = users.find(u => u.id === req.session.userId);
  
  res.json({
    id: user.id,
    username: user.username
  });
});

// Logout route
app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logout successful' });
  });
});
```

**Pros**:
- Simple to implement and understand
- Works well with traditional web applications
- Server has full control over sessions

**Cons**:
- Requires session storage on the server (memory, database, etc.)
- Doesn't scale well in distributed systems without additional configuration
- Not ideal for stateless architectures like microservices

#### 2. Token-Based Authentication (JWT)

Token-based authentication is a stateless authentication method where the server generates a token (typically a JSON Web Token or JWT) after the user logs in. The client stores this token and includes it in subsequent requests.

**How it works**:

1. User submits login credentials
2. Server verifies credentials against the database
3. If valid, server generates a JWT containing user information and signs it
4. Server sends the JWT to the client
5. Client stores the JWT (typically in local storage or a cookie)
6. Client includes the JWT in the Authorization header of subsequent requests
7. Server verifies the JWT signature and extracts user information

**JWT Structure**:

A JWT consists of three parts separated by dots (.):
- Header: Contains the token type and signing algorithm
- Payload: Contains claims (user data, expiration time, etc.)
- Signature: Ensures the token hasn't been tampered with

**Implementation with Express.js**:

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());

// Secret key for signing JWTs
const JWT_SECRET = 'your-secret-key';

// Mock user database
const users = [
  {
    id: 1,
    username: 'user1',
    // Hashed password: 'password123'
    password: '$2b$10$rBiIQSQwZYdPGGJvT3Kqy.9JLwGGGuBPYNt9gWOXEDTeNVJGvTEOW',
    role: 'user'
  }
];

// Login route
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  
  // Find user
  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  
  // Generate JWT
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '1h' }
  );
  
  res.json({ token });
});

// Middleware to authenticate JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    req.user = user;
    next();
  });
};

// Protected route
app.get('/profile', authenticateToken, (req, res) => {
  res.json({
    id: req.user.id,
    username: req.user.username,
    role: req.user.role
  });
});
```

**Pros**:
- Stateless: No session storage required on the server
- Scalable: Works well in distributed systems
- Cross-domain: Can be used across different domains
- Mobile-friendly: Easy to use in mobile applications

**Cons**:
- Cannot be invalidated before expiration (without additional mechanisms)
- Token size can be larger than session IDs
- Sensitive data in the token (even if encrypted) could potentially be exposed

#### 3. OAuth 2.0

OAuth 2.0 is an authorization framework that enables third-party applications to obtain limited access to a user's account on a server. It's commonly used for social login (e.g., "Login with Google").

**OAuth 2.0 Roles**:

- Resource Owner: The user who owns the data
- Client: The application requesting access to the user's data
- Authorization Server: The server that authenticates the user and issues tokens
- Resource Server: The server hosting the protected resources

**OAuth 2.0 Grant Types**:

1. **Authorization Code**: Used by web applications with a server-side component
2. **Implicit**: Used by single-page applications (less secure, deprecated in OAuth 2.1)
3. **Resource Owner Password Credentials**: Used when there's a high level of trust between the client and the resource owner
4. **Client Credentials**: Used for server-to-server communication

**Implementation with Passport.js (Google OAuth)**:

```javascript
const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');

const app = express();

// Configure session
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Configure Google Strategy
passport.use(new GoogleStrategy({
  clientID: 'your-google-client-id',
  clientSecret: 'your-google-client-secret',
  callbackURL: 'http://localhost:3000/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
  // Find or create user in your database
  // For this example, we'll just use the profile object
  return done(null, profile);
}));

// Serialize and deserialize user
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// Routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, redirect home
    res.redirect('/');
  });

// Protected route
app.get('/profile', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  res.json(req.user);
});

// Logout route
app.get('/logout', (req, res) => {
  req.logout();
  res.redirect('/');
});
```

**Pros**:
- Delegates authentication to trusted providers
- Users don't need to create new accounts
- Reduces password fatigue for users
- Can provide access to provider APIs

**Cons**:
- Dependency on third-party services
- Complex to implement correctly
- May require additional user data storage

### Authorization Strategies

#### 1. Role-Based Access Control (RBAC)

RBAC is an approach to restricting system access to authorized users based on their roles within an organization.

**Implementation with Express.js**:

```javascript
// Middleware to check user role
const checkRole = (role) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    next();
  };
};

// Admin-only route
app.get('/admin/dashboard', authenticateToken, checkRole('admin'), (req, res) => {
  res.json({ message: 'Admin dashboard' });
});

// User route
app.get('/user/dashboard', authenticateToken, checkRole('user'), (req, res) => {
  res.json({ message: 'User dashboard' });
});
```

#### 2. Permission-Based Access Control

Permission-based access control is more granular than RBAC, allowing for specific permissions to be assigned to users or roles.

**Implementation with Express.js**:

```javascript
// Mock user database with permissions
const users = [
  {
    id: 1,
    username: 'admin',
    password: 'hashed_password',
    permissions: ['read:users', 'write:users', 'delete:users']
  },
  {
    id: 2,
    username: 'user',
    password: 'hashed_password',
    permissions: ['read:users']
  }
];

// Middleware to check permissions
const checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Find user in database to get permissions
    const user = users.find(u => u.id === req.user.id);
    
    if (!user || !user.permissions.includes(permission)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    next();
  };
};

// Routes with permission checks
app.get('/users', authenticateToken, checkPermission('read:users'), (req, res) => {
  res.json(users.map(u => ({ id: u.id, username: u.username })));
});

app.post('/users', authenticateToken, checkPermission('write:users'), (req, res) => {
  // Create user logic
  res.status(201).json({ message: 'User created' });
});

app.delete('/users/:id', authenticateToken, checkPermission('delete:users'), (req, res) => {
  // Delete user logic
  res.json({ message: 'User deleted' });
});
```

### Security Best Practices

#### 1. Password Security

- **Hashing**: Always hash passwords before storing them. Use bcrypt or Argon2.
- **Salt**: Use a unique salt for each password to prevent rainbow table attacks.
- **Work Factor**: Use an appropriate work factor to make brute force attacks computationally expensive.

```javascript
const bcrypt = require('bcrypt');

// Hash password
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Verify password
async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
```

#### 2. HTTPS

Always use HTTPS in production to encrypt data in transit.

```javascript
const https = require('https');
const fs = require('fs');
const express = require('express');

const app = express();

// HTTPS options
const options = {
  key: fs.readFileSync('path/to/private-key.pem'),
  cert: fs.readFileSync('path/to/certificate.pem')
};

// Create HTTPS server
https.createServer(options, app).listen(443, () => {
  console.log('HTTPS server running on port 443');
});
```

#### 3. CSRF Protection

Cross-Site Request Forgery (CSRF) attacks trick users into submitting unwanted requests. Protect against CSRF with tokens.

```javascript
const express = require('express');
const csrf = require('csurf');
const cookieParser = require('cookie-parser');

const app = express();

app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// CSRF protection middleware
const csrfProtection = csrf({ cookie: true });

// Form route with CSRF protection
app.get('/form', csrfProtection, (req, res) => {
  res.send(`
    <form action="/process" method="POST">
      <input type="hidden" name="_csrf" value="${req.csrfToken()}">
      <input type="text" name="name">
      <button type="submit">Submit</button>
    </form>
  `);
});

app.post('/process', csrfProtection, (req, res) => {
  res.send('Form processed!');
});
```

#### 4. Rate Limiting

Protect against brute force attacks and DoS attacks with rate limiting.

```javascript
const express = require('express');
const rateLimit = require('express-rate-limit');

const app = express();

// Rate limiting middleware
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: 'Too many login attempts, please try again after 15 minutes'
});

// Apply rate limiting to login route
app.post('/login', loginLimiter, (req, res) => {
  // Login logic
});
```

#### 5. Security Headers

Set security headers to protect against various attacks.

```javascript
const express = require('express');
const helmet = require('helmet');

const app = express();

// Use helmet to set security headers
app.use(helmet());
```

### Authentication and Authorization with Popular Libraries

#### 1. Passport.js

Passport.js is a popular authentication middleware for Node.js that supports various authentication strategies.

```javascript
const express = require('express');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const session = require('express-session');
const bcrypt = require('bcrypt');

const app = express();

// Configure session
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Mock user database
const users = [
  {
    id: 1,
    username: 'user1',
    password: '$2b$10$rBiIQSQwZYdPGGJvT3Kqy.9JLwGGGuBPYNt9gWOXEDTeNVJGvTEOW' // 'password123'
  }
];

// Configure Local Strategy
passport.use(new LocalStrategy(
  async (username, password, done) => {
    try {
      // Find user
      const user = users.find(u => u.username === username);
      if (!user) {
        return done(null, false, { message: 'Incorrect username' });
      }
      
      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return done(null, false, { message: 'Incorrect password' });
      }
      
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  }
));

// Serialize and deserialize user
passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((id, done) => {
  const user = users.find(u => u.id === id);
  done(null, user);
});

// Login route
app.post('/login', passport.authenticate('local', {
  successRedirect: '/profile',
  failureRedirect: '/login',
  failureFlash: true
}));

// Protected route
app.get('/profile', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  res.json({
    id: req.user.id,
    username: req.user.username
  });
});

// Logout route
app.get('/logout', (req, res) => {
  req.logout();
  res.redirect('/');
});
```

#### 2. JWT with jsonwebtoken

The jsonwebtoken library is commonly used for JWT-based authentication in Node.js.

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = 'your-secret-key';

// Login route
app.post('/login', (req, res) => {
  // Authenticate user (simplified)
  const { username, password } = req.body;
  
  // In a real app, verify credentials against database
  if (username === 'user1' && password === 'password123') {
    // Generate token
    const token = jwt.sign(
      { id: 1, username },
      JWT_SECRET,
      { expiresIn: '1h' }
    );
    
    res.json({ token });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

// Protected route
app.get('/profile', verifyToken, (req, res) => {
  res.json({
    id: req.user.id,
    username: req.user.username
  });
});
```

#### 3. OAuth with Passport.js

Passport.js provides strategies for various OAuth providers.

```javascript
const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');

const app = express();

// Configure session
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Configure Google Strategy
passport.use(new GoogleStrategy({
  clientID: 'your-google-client-id',
  clientSecret: 'your-google-client-secret',
  callbackURL: 'http://localhost:3000/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
  // Find or create user in your database
  // For this example, we'll just use the profile object
  return done(null, profile);
}));

// Serialize and deserialize user
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// Routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] }));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, redirect home
    res.redirect('/');
  });

// Protected route
app.get('/profile', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  res.json(req.user);
});
```

## Interview Questions & Answers

### Q1: What is the difference between authentication and authorization?

**Answer**: 

Authentication and authorization are two fundamental security concepts that work together to secure applications and data, but they serve different purposes:

**Authentication**:

- **Definition**: Authentication is the process of verifying the identity of a user, system, or entity.
- **Purpose**: It confirms that users are who they claim to be.
- **Question it answers**: "Who are you?"
- **Process**: Typically involves validating credentials such as username/password, biometrics, security tokens, or certificates.
- **Examples**: 
  - Logging into a website with username and password
  - Using fingerprint recognition to unlock a smartphone
  - Providing a JWT token in an API request
  - Social login (OAuth) with Google or Facebook

**Authorization**:

- **Definition**: Authorization is the process of determining whether an authenticated entity has permission to access a resource or perform an action.
- **Purpose**: It controls what authenticated users can do or access.
- **Question it answers**: "What are you allowed to do?"
- **Process**: Checks the user's permissions, roles, or privileges against access control rules.
- **Examples**:
  - An admin user can delete other users' accounts, but a regular user cannot
  - A premium subscriber can access exclusive content, but a free user cannot
  - A department manager can view reports for their department only
  - A user can edit their own profile but not others'

**Key Differences**:

1. **Sequence**: Authentication always comes before authorization. A system must know who you are before it can determine what you're allowed to do.

2. **Failure Messages**: 
   - Authentication failure: "Invalid username or password" (401 Unauthorized)
   - Authorization failure: "You don't have permission to access this resource" (403 Forbidden)

3. **Implementation**:
   - Authentication typically uses credentials, tokens, or identity providers
   - Authorization typically uses access control lists, role-based systems, or policy-based systems

4. **Data Requirements**:
   - Authentication requires identity data (credentials, biometrics, etc.)
   - Authorization requires permission data (roles, privileges, policies)

**In Practice**:

In a typical web application flow:

1. A user provides credentials (authentication)
2. The system verifies these credentials and establishes a session or issues a token
3. When the user attempts to access a resource or perform an action, the system checks if they have the necessary permissions (authorization)
4. The system grants or denies access based on the authorization check

Both authentication and authorization are essential components of a comprehensive security strategy. Authentication ensures that only legitimate users can access the system, while authorization ensures that authenticated users can only perform actions and access resources appropriate to their level of privilege.

### Q2: Explain the difference between session-based authentication and token-based authentication.

**Answer**: 

Session-based authentication and token-based authentication are two common approaches to managing user authentication in web applications. They differ significantly in how they maintain user state and handle subsequent requests after initial authentication.

**Session-Based Authentication**:

**How it works**:
1. User logs in with credentials (username/password)
2. Server verifies credentials and creates a session
3. Session ID is stored on the server (in memory, database, cache, etc.)
4. Server sends the session ID to the client as a cookie
5. Client includes the cookie in subsequent requests
6. Server validates the session ID and retrieves session data
7. When the user logs out, the server destroys the session

**Characteristics**:
- **Stateful**: The server maintains session state
- **Storage**: Session data is stored on the server
- **Client-side**: Only the session ID is stored (typically in a cookie)
- **Expiration**: Sessions can expire after a period of inactivity or can be manually invalidated

**Pros**:
- Server has complete control over sessions
- Sessions can be invalidated immediately when needed
- Less data is transmitted with each request (just the session ID)
- Works well with traditional web applications

**Cons**:
- Requires session storage on the server
- Doesn't scale well in distributed systems without additional configuration (like session replication or centralized session storage)
- Can be vulnerable to CSRF attacks if not properly protected
- Less suitable for cross-domain or mobile applications

**Token-Based Authentication (JWT)**:

**How it works**:
1. User logs in with credentials
2. Server verifies credentials and generates a token (typically a JWT)
3. Token contains encoded user data and is signed by the server
4. Server sends the token to the client
5. Client stores the token (localStorage, sessionStorage, or cookie)
6. Client includes the token in the Authorization header of subsequent requests
7. Server verifies the token signature and extracts user information

**Characteristics**:
- **Stateless**: The server doesn't store session data
- **Self-contained**: The token contains all necessary user information
- **Client-side**: The token is stored and managed by the client
- **Expiration**: Tokens have built-in expiration times

**Pros**:
- Stateless: No session storage required on the server
- Scalable: Works well in distributed systems and microservices
- Cross-domain: Can be used across different domains
- Mobile-friendly: Easy to use in mobile applications
- Reduced database lookups: User data is contained in the token

**Cons**:
- Cannot be invalidated before expiration (without additional mechanisms)
- Token size can be larger than session IDs (increasing bandwidth usage)
- Sensitive data in the token (even if encrypted) could potentially be exposed
- Requires careful implementation to avoid security issues

**Key Differences**:

1. **State Management**:
   - Session-based: Stateful (server stores session data)
   - Token-based: Stateless (server doesn't store token data)

2. **Storage Location**:
   - Session-based: Session data on server, session ID on client
   - Token-based: All data in the token, stored on client

3. **Scalability**:
   - Session-based: Requires session sharing in distributed environments
   - Token-based: Naturally works in distributed environments

4. **Invalidation**:
   - Session-based: Can be invalidated immediately
   - Token-based: Cannot be invalidated until expiration without additional mechanisms

5. **Cross-Domain Usage**:
   - Session-based: Challenging across domains (requires special configuration)
   - Token-based: Easily works across domains

6. **Security Considerations**:
   - Session-based: Vulnerable to CSRF if not protected
   - Token-based: Vulnerable to XSS and token theft if not properly secured

**When to Use Each**:

**Session-Based Authentication**:
- Traditional web applications with server-rendered pages
- Applications requiring immediate session invalidation
- When session data needs to be stored securely on the server
- When bandwidth is a concern (smaller cookie vs. larger token)

**Token-Based Authentication**:
- Single-page applications (SPAs)
- Mobile applications
- Microservices architectures
- Cross-domain applications
- APIs that need to be stateless

Many modern applications use a hybrid approach, combining the benefits of both methods. For example, using short-lived JWTs for API authentication with a refresh token mechanism that can be invalidated like a session.

### Q3: What are JSON Web Tokens (JWTs) and how do they work?

**Answer**: 

JSON Web Tokens (JWTs) are an open standard (RFC 7519) that defines a compact and self-contained way for securely transmitting information between parties as a JSON object. JWTs are commonly used for authentication and information exchange in web applications and APIs.

**Structure of a JWT**:

A JWT consists of three parts separated by dots (.):

1. **Header**: Contains metadata about the token, such as the type of token and the signing algorithm used.
   ```json
   {
     "alg": "HS256",
     "typ": "JWT"
   }
   ```

2. **Payload**: Contains the claims or assertions. Claims are statements about an entity (typically the user) and additional metadata.
   ```json
   {
     "sub": "1234567890",
     "name": "John Doe",
     "role": "admin",
     "iat": 1516239022,
     "exp": 1516242622
   }
   ```

3. **Signature**: Created by taking the encoded header, encoded payload, a secret, and the algorithm specified in the header, and signing them.
   ```
   HMACSHA256(
     base64UrlEncode(header) + "." +
     base64UrlEncode(payload),
     secret
   )
   ```

The final JWT looks like this:
```
xxxxx.yyyyy.zzzzz
```
Where xxxxx is the base64Url encoded header, yyyyy is the base64Url encoded payload, and zzzzz is the signature.

**Types of Claims in JWTs**:

1. **Registered Claims**: Predefined claims that are not mandatory but recommended:
   - `iss` (Issuer): Who issued the token
   - `sub` (Subject): Who the token is about
   - `aud` (Audience): Who the token is intended for
   - `exp` (Expiration Time): When the token expires
   - `nbf` (Not Before): When the token starts being valid
   - `iat` (Issued At): When the token was issued
   - `jti` (JWT ID): Unique identifier for the token

2. **Public Claims**: Custom claims defined by those using JWTs

3. **Private Claims**: Custom claims created to share information between parties

**How JWTs Work**:

1. **Authentication Process**:
   - User logs in with credentials
   - Server verifies credentials
   - Server creates a JWT with user information and signs it
   - Server sends the JWT to the client
   - Client stores the JWT (localStorage, sessionStorage, or cookie)

2. **Authorization Process**:
   - Client includes the JWT in the Authorization header of requests
   - Server verifies the JWT signature
   - If valid, server extracts user information from the payload
   - Server uses this information to authorize the request

**Verification Process**:

When the server receives a JWT, it:
1. Splits the token into its three parts
2. Base64Url decodes the header and payload
3. Verifies the signature by recreating it using the header, payload, and secret key
4. Checks if the token has expired
5. Validates any other claims as needed

**Security Considerations**:

1. **Signature**: The signature ensures the token hasn't been tampered with. It's created using a secret key that only the server knows.

2. **Information Exposure**: Since the payload is only base64Url encoded (not encrypted), sensitive information should not be included unless the JWT is transmitted over HTTPS.

3. **Token Storage**: JWTs should be stored securely to prevent theft:
   - For web applications: HttpOnly cookies with the Secure flag
   - For SPAs: Memory (not localStorage) or secure cookies

4. **Expiration**: JWTs should have a short expiration time to minimize the window of opportunity if a token is stolen.

5. **Token Revocation**: Standard JWTs cannot be revoked before expiration. Solutions include:
   - Short expiration times with refresh tokens
   - Token blacklisting (though this makes JWTs stateful)
   - Token versioning or rotation

**Implementation in Node.js**:

```javascript
const jwt = require('jsonwebtoken');

// Creating a JWT
const payload = {
  sub: '1234567890',
  name: 'John Doe',
  role: 'admin',
  iat: Math.floor(Date.now() / 1000)
};

const secret = 'your-secret-key';
const token = jwt.sign(payload, secret, { expiresIn: '1h' });

// Verifying a JWT
try {
  const decoded = jwt.verify(token, secret);
  console.log(decoded);
  // Use decoded information for authorization
} catch (error) {
  console.error('Invalid token:', error.message);
}
```

**Advantages of JWTs**:

1. **Stateless**: No need to store session data on the server
2. **Scalability**: Works well in distributed systems
3. **Cross-domain**: Can be used across different domains
4. **Mobile-friendly**: Easy to use in mobile applications
5. **Rich in information**: Can contain user data, reducing database lookups

**Disadvantages of JWTs**:

1. **Size**: Larger than session IDs, increasing bandwidth usage
2. **Invalidation**: Cannot be invalidated before expiration without additional mechanisms
3. **Security risks**: If not implemented correctly, can lead to security vulnerabilities
4. **Complexity**: More complex to implement correctly than session-based authentication

JWTs are a powerful tool for authentication and authorization, but they require careful implementation to ensure security. They're particularly well-suited for modern web applications, APIs, and microservices architectures.

### Q4: What is OAuth 2.0 and how does it work?

**Answer**: 

OAuth 2.0 is an authorization framework that enables third-party applications to obtain limited access to a user's account on a service provider, without exposing the user's credentials to the third-party application. It's widely used for implementing "Login with Google/Facebook/GitHub" functionality and for allowing applications to access APIs on behalf of users.

**Core Concepts of OAuth 2.0**:

**1. Roles**:

- **Resource Owner**: The user who owns the data (e.g., a Google user)
- **Client**: The application requesting access to the user's data (e.g., a mobile app)
- **Authorization Server**: The server that authenticates the user and issues tokens (e.g., Google's auth server)
- **Resource Server**: The server hosting the protected resources (e.g., Google's API server)

**2. Tokens**:

- **Access Token**: A credential used to access protected resources
- **Refresh Token**: A credential used to obtain new access tokens when they expire
- **Authorization Code**: A temporary code used to obtain tokens in the authorization code flow

**3. Scopes**:

Scopes define the specific permissions requested by the client (e.g., read-only access to user's profile, access to user's calendar, etc.).

**OAuth 2.0 Grant Types (Flows)**:

**1. Authorization Code Flow**:

This is the most common flow, used by web applications with a server-side component.

**Process**:
1. The client redirects the user to the authorization server
2. The user authenticates and approves the requested permissions
3. The authorization server redirects back to the client with an authorization code
4. The client exchanges the authorization code for access and refresh tokens
5. The client uses the access token to access protected resources

**Example Flow**:
```
+--------+                               +---------------+
|        |--(A)- Authorization Request ->|   Resource    |
|        |                               |     Owner     |
|        |<-(B)-- Authorization Grant ---|               |
|        |                               +---------------+
|        |
|        |                               +---------------+
|        |--(C)-- Authorization Grant -->| Authorization |
| Client |                               |     Server    |
|        |<-(D)----- Access Token -------|               |
|        |                               +---------------+
|        |
|        |                               +---------------+
|        |--(E)----- Access Token ------>|    Resource   |
|        |                               |     Server    |
|        |<-(F)--- Protected Resource ---|               |
+--------+                               +---------------+
```

**2. Implicit Flow**:

Historically used by single-page applications (SPAs) without a backend, though it's now deprecated in favor of the Authorization Code flow with PKCE.

**Process**:
1. The client redirects the user to the authorization server
2. The user authenticates and approves the requested permissions
3. The authorization server redirects back to the client with an access token in the URL fragment
4. The client extracts the access token from the URL
5. The client uses the access token to access protected resources

**3. Resource Owner Password Credentials Flow**:

Used when there's a high level of trust between the client and the resource owner.

**Process**:
1. The user provides their username and password directly to the client
2. The client sends these credentials to the authorization server
3. The authorization server returns an access token

**4. Client Credentials Flow**:

Used for server-to-server communication where no user is involved.

**Process**:
1. The client authenticates with the authorization server using its client ID and secret
2. The authorization server returns an access token

**5. Authorization Code Flow with PKCE (Proof Key for Code Exchange)**:

An extension of the Authorization Code flow that provides additional security for public clients.

**Process**:
1. The client creates a code verifier and a code challenge
2. The client redirects the user to the authorization server with the code challenge
3. The user authenticates and approves the requested permissions
4. The authorization server redirects back to the client with an authorization code
5. The client exchanges the authorization code and code verifier for tokens

**Implementation in Node.js with Passport.js**:

```javascript
const express = require('express');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const session = require('express-session');

const app = express();

// Configure session
app.use(session({
  secret: 'your-secret-key',
  resave: false,
  saveUninitialized: false
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Configure Google Strategy
passport.use(new GoogleStrategy({
  clientID: 'your-google-client-id',
  clientSecret: 'your-google-client-secret',
  callbackURL: 'http://localhost:3000/auth/google/callback',
  scope: ['profile', 'email']
}, (accessToken, refreshToken, profile, done) => {
  // Store user in database or session
  // accessToken can be used to make API calls to Google on behalf of the user
  return done(null, profile);
}));

// Serialize and deserialize user
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// Routes
app.get('/auth/google',
  passport.authenticate('google'));

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Successful authentication, redirect home
    res.redirect('/');
  });

// Protected route
app.get('/profile', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  res.json(req.user);
});
```

**Security Considerations**:

1. **HTTPS**: Always use HTTPS for all OAuth 2.0 interactions
2. **State Parameter**: Use the state parameter to prevent CSRF attacks
3. **PKCE**: Use PKCE for public clients to prevent authorization code interception
4. **Token Storage**: Store tokens securely
5. **Scope Validation**: Validate scopes on the resource server
6. **Token Validation**: Validate tokens before using them

**Advantages of OAuth 2.0**:

1. **Delegated Authorization**: Users can grant limited access to their resources without sharing credentials
2. **Standardized**: Widely adopted standard with many implementations
3. **Flexible**: Supports various client types and use cases
4. **Scalable**: Works well in distributed systems

**Disadvantages of OAuth 2.0**:

1. **Complexity**: More complex to implement correctly than basic authentication
2. **Security Risks**: If not implemented correctly, can lead to security vulnerabilities
3. **Dependency**: Relies on third-party authorization servers

**OAuth 2.0 vs. OpenID Connect**:

OAuth 2.0 is for authorization (granting access to resources), while OpenID Connect (OIDC) is an identity layer built on top of OAuth 2.0 for authentication (verifying user identity). OIDC adds an ID token that contains user identity information.

OAuth 2.0 is a powerful framework for secure authorization, widely used in modern web and mobile applications. It enables secure API access and social login functionality while protecting user credentials.

### Q5: What are some common security vulnerabilities in authentication systems and how can they be prevented?

**Answer**: 

Authentication systems are critical security components in applications, making them prime targets for attackers. Here are the most common security vulnerabilities in authentication systems and strategies to prevent them:

**1. Brute Force Attacks**

**Vulnerability**: Attackers attempt to gain access by systematically trying all possible combinations of passwords.

**Prevention Strategies**:
- **Rate Limiting**: Limit the number of login attempts within a time period
- **Account Lockout**: Temporarily lock accounts after multiple failed attempts
- **CAPTCHA**: Implement CAPTCHA after a few failed attempts
- **Progressive Delays**: Increase the delay between login attempts after failures
- **Monitoring**: Implement systems to detect and alert on unusual login patterns

**Implementation Example**:
```javascript
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many login attempts, please try again after 15 minutes'
});

app.post('/login', loginLimiter, (req, res) => {
  // Login logic
});
```

**2. Credential Stuffing**

**Vulnerability**: Attackers use leaked username/password pairs from other breaches to attempt login on your system.

**Prevention Strategies**:
- **Multi-factor Authentication (MFA)**: Require additional verification beyond passwords
- **Password Breach Detection**: Check passwords against known breached password databases
- **Device Fingerprinting**: Track and verify the devices users typically use
- **Behavioral Analysis**: Detect unusual login patterns or locations

**Implementation Example**:
```javascript
const haveibeenpwned = require('hibp');

async function checkPasswordBreach(password) {
  const count = await haveibeenpwned.pwnedPassword(password);
  return count > 0; // Returns true if password has been found in breaches
}

app.post('/register', async (req, res) => {
  const { password } = req.body;
  
  if (await checkPasswordBreach(password)) {
    return res.status(400).json({ message: 'This password has been found in a data breach. Please choose a different password.' });
  }
  
  // Continue with registration
});
```

**3. Weak Password Policies**

**Vulnerability**: Allowing users to create easily guessable passwords.

**Prevention Strategies**:
- **Strong Password Requirements**: Enforce minimum length, complexity, and avoid common passwords
- **Password Strength Meters**: Provide visual feedback on password strength
- **Regular Password Rotation**: Require password changes periodically (though this is debated)
- **Password History**: Prevent reuse of previous passwords

**Implementation Example**:
```javascript
function validatePassword(password) {
  // Check length
  if (password.length < 12) {
    return { valid: false, message: 'Password must be at least 12 characters long' };
  }
  
  // Check complexity
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  if (!(hasUppercase && hasLowercase && hasNumbers && hasSpecialChars)) {
    return { valid: false, message: 'Password must include uppercase, lowercase, numbers, and special characters' };
  }
  
  // Check against common passwords (simplified example)
  const commonPasswords = ['Password123!', 'Qwerty123!', 'Admin123!'];
  if (commonPasswords.includes(password)) {
    return { valid: false, message: 'Password is too common' };
  }
  
  return { valid: true };
}
```

**4. Insecure Storage of Credentials**

**Vulnerability**: Storing passwords in plaintext or using weak hashing algorithms.

**Prevention Strategies**:
- **Strong Hashing Algorithms**: Use bcrypt, Argon2, or PBKDF2
- **Salting**: Add unique random data to each password before hashing
- **Work Factor**: Use an appropriate computational cost factor
- **Never Store Plaintext**: Never store passwords in plaintext or use reversible encryption

**Implementation Example**:
```javascript
const bcrypt = require('bcrypt');

async function hashPassword(password) {
  const saltRounds = 12; // Higher is more secure but slower
  return await bcrypt.hash(password, saltRounds);
}

async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
```

**5. Session Fixation**

**Vulnerability**: An attacker establishes a session and tricks a user into using it, then hijacks the authenticated session.

**Prevention Strategies**:
- **Regenerate Session ID**: Create a new session ID after authentication
- **Session Validation**: Validate session data on each request
- **Secure Cookie Flags**: Use HttpOnly, Secure, and SameSite flags

**Implementation Example**:
```javascript
app.post('/login', (req, res) => {
  // Authenticate user
  // ...
  
  // Regenerate session to prevent session fixation
  req.session.regenerate(err => {
    if (err) {
      return res.status(500).json({ message: 'Session error' });
    }
    
    // Set authenticated user data in new session
    req.session.userId = user.id;
    req.session.authenticated = true;
    
    res.json({ message: 'Login successful' });
  });
});
```

**6. Cross-Site Request Forgery (CSRF)**

**Vulnerability**: Attackers trick authenticated users into executing unwanted actions on a web application.

**Prevention Strategies**:
- **CSRF Tokens**: Include unique tokens in forms and validate them on submission
- **SameSite Cookies**: Set cookies with SameSite attribute
- **Referer Validation**: Check the Referer header
- **Custom Headers**: Require custom headers for API requests

**Implementation Example**:
```javascript
const csrf = require('csurf');

const csrfProtection = csrf({ cookie: { httpOnly: true, sameSite: 'strict' } });

app.get('/form', csrfProtection, (req, res) => {
  res.render('form', { csrfToken: req.csrfToken() });
});

app.post('/process', csrfProtection, (req, res) => {
  // Process form
});
```

**7. Cross-Site Scripting (XSS)**

**Vulnerability**: Attackers inject malicious scripts that can steal session cookies or tokens.

**Prevention Strategies**:
- **HttpOnly Cookies**: Prevent JavaScript access to cookies
- **Content Security Policy (CSP)**: Restrict which scripts can run
- **Input Validation**: Sanitize and validate all user inputs
- **Output Encoding**: Encode data before rendering in HTML

**Implementation Example**:
```javascript
const helmet = require('helmet');

// Set security headers including CSP
app.use(helmet());

// Set cookie options
app.use(session({
  cookie: {
    httpOnly: true, // Prevents JavaScript access
    secure: process.env.NODE_ENV === 'production', // Requires HTTPS
    sameSite: 'strict' // Prevents CSRF
  }
}));
```

**8. Insecure Direct Object References (IDOR)**

**Vulnerability**: Attackers manipulate references to access unauthorized resources.

**Prevention Strategies**:
- **Access Control Checks**: Verify authorization for each resource access
- **Indirect References**: Use indirect references that map to actual resources
- **Resource-Based Authorization**: Check permissions at the resource level

**Implementation Example**:
```javascript
app.get('/users/:id/profile', async (req, res) => {
  const requestedUserId = req.params.id;
  const currentUserId = req.user.id;
  
  // Check if user is authorized to access this profile
  if (requestedUserId !== currentUserId && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  
  // Fetch and return profile
});
```

**9. Insufficient OAuth Implementation**

**Vulnerability**: Improper implementation of OAuth can lead to token leakage or unauthorized access.

**Prevention Strategies**:
- **State Parameter**: Use and validate the state parameter to prevent CSRF
- **PKCE**: Implement PKCE for public clients
- **Redirect URI Validation**: Strictly validate redirect URIs
- **Token Storage**: Securely store tokens

**Implementation Example**:
```javascript
app.get('/auth/oauth', (req, res) => {
  // Generate and store a random state parameter
  const state = crypto.randomBytes(16).toString('hex');
  req.session.oauthState = state;
  
  // Redirect to authorization server with state parameter
  const authUrl = `https://auth.provider.com/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&state=${state}&response_type=code`;
  res.redirect(authUrl);
});

app.get('/auth/callback', (req, res) => {
  // Verify state parameter to prevent CSRF
  if (req.query.state !== req.session.oauthState) {
    return res.status(403).json({ message: 'Invalid state parameter' });
  }
  
  // Continue with OAuth flow
});
```

**10. Missing or Weak Transport Layer Security**

**Vulnerability**: Transmitting authentication credentials or tokens over unencrypted connections.

**Prevention Strategies**:
- **HTTPS**: Enforce HTTPS for all authentication-related traffic
- **HSTS**: Implement HTTP Strict Transport Security
- **Secure Cookies**: Set the Secure flag on cookies
- **Certificate Validation**: Properly validate SSL/TLS certificates

**Implementation Example**:
```javascript
const helmet = require('helmet');

// Enable HSTS
app.use(helmet.hsts({
  maxAge: 15552000, // 180 days in seconds
  includeSubDomains: true,
  preload: true
}));

// Redirect HTTP to HTTPS
app.use((req, res, next) => {
  if (!req.secure && process.env.NODE_ENV === 'production') {
    return res.redirect(`https://${req.headers.host}${req.url}`);
  }
  next();
});
```

**11. Lack of Multi-Factor Authentication (MFA)**

**Vulnerability**: Relying solely on passwords, which can be compromised.

**Prevention Strategies**:
- **Implement MFA**: Require a second factor for authentication
- **Risk-Based MFA**: Trigger MFA based on risk factors
- **Multiple MFA Options**: Provide various MFA methods (SMS, app-based, hardware tokens)
- **Recovery Options**: Implement secure account recovery processes

**Implementation Example**:
```javascript
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

// Generate TOTP secret for a user
app.get('/setup-2fa', (req, res) => {
  const secret = speakeasy.generateSecret({ name: 'YourApp:' + req.user.email });
  
  // Store secret in user's record
  // ...
  
  // Generate QR code for the secret
  QRCode.toDataURL(secret.otpauth_url, (err, dataUrl) => {
    res.json({ qrCode: dataUrl, secret: secret.base32 });
  });
});

// Verify TOTP token
app.post('/verify-2fa', (req, res) => {
  const { token } = req.body;
  const userSecret = req.user.totpSecret;
  
  const verified = speakeasy.totp.verify({
    secret: userSecret,
    encoding: 'base32',
    token: token
  });
  
  if (verified) {
    req.session.twoFactorAuthenticated = true;
    res.json({ verified: true });
  } else {
    res.status(401).json({ verified: false });
  }
});
```

**12. Insufficient Logging and Monitoring**

**Vulnerability**: Inability to detect and respond to authentication attacks.

**Prevention Strategies**:
- **Comprehensive Logging**: Log all authentication events (successes, failures, changes)
- **Centralized Log Management**: Collect and analyze logs centrally
- **Real-time Alerting**: Set up alerts for suspicious activities
- **Regular Audits**: Review authentication logs periodically

**Implementation Example**:
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'auth-service' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

app.post('/login', (req, res) => {
  const { username } = req.body;
  
  // Attempt login
  // ...
  
  if (loginSuccessful) {
    logger.info('Successful login', {
      username,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      timestamp: new Date().toISOString()
    });
    // Continue with login process
  } else {
    logger.warn('Failed login attempt', {
      username,
      ip: req.ip,
      userAgent: req.