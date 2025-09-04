/**
 * Day 12 Security Examples: Microservices Architecture
 * 
 * This file contains examples of security implementations for microservices architecture.
 */

/**
 * 1. Authentication and Authorization
 */

// Example: JWT Authentication Middleware
const jwt = require('jsonwebtoken');

const authMiddleware = {
  // Verify JWT token
  verifyToken: (req, res, next) => {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      
      if (!token) {
        return res.status(401).json({ message: 'Authentication token is required' });
      }
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  },
  
  // Role-based authorization
  authorize: (roles = []) => {
    if (typeof roles === 'string') {
      roles = [roles];
    }
    
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
      
      if (roles.length && !roles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Forbidden - insufficient permissions' });
      }
      
      next();
    };
  }
};

// Example: Token Generation
const generateToken = (user) => {
  return jwt.sign(
    { 
      id: user._id, 
      email: user.email,
      role: user.role 
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

// Example: Refresh Token Implementation
const refreshTokens = new Map(); // In production, use Redis or database

const refreshTokenController = {
  createRefreshToken: (userId) => {
    const refreshToken = jwt.sign(
      { id: userId },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '7d' }
    );
    
    refreshTokens.set(refreshToken, userId);
    return refreshToken;
  },
  
  refreshAccessToken: (req, res) => {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token is required' });
    }
    
    if (!refreshTokens.has(refreshToken)) {
      return res.status(403).json({ message: 'Invalid refresh token' });
    }
    
    try {
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      const userId = decoded.id;
      
      // Get user from database and generate new access token
      // For example purposes, we'll just create a mock user
      const user = { _id: userId, email: 'user@example.com', role: 'user' };
      
      const accessToken = generateToken(user);
      
      return res.json({ accessToken });
    } catch (error) {
      refreshTokens.delete(refreshToken);
      return res.status(403).json({ message: 'Invalid refresh token' });
    }
  },
  
  revokeRefreshToken: (req, res) => {
    const { refreshToken } = req.body;
    
    refreshTokens.delete(refreshToken);
    
    return res.status(204).send();
  }
};

/**
 * 2. API Security
 */

// Example: Rate Limiting Middleware
const rateLimit = require('express-rate-limit');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    status: 429,
    message: 'Too many requests, please try again later.'
  }
});

// Example: Different rate limits for different endpoints
const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 login attempts per hour
  message: {
    status: 429,
    message: 'Too many login attempts, please try again later.'
  }
});

// Example: Helmet for HTTP Security Headers
const helmet = require('helmet');
const express = require('express');
const app = express();

// Set security headers
app.use(helmet());

// Content Security Policy
app.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'trusted-cdn.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'trusted-cdn.com'],
      imgSrc: ["'self'", 'data:', 'trusted-cdn.com'],
      connectSrc: ["'self'", 'api.example.com'],
      fontSrc: ["'self'", 'trusted-cdn.com'],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  })
);

// Example: CORS Configuration
const cors = require('cors');

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'https://example.com',
      'https://www.example.com',
      'https://app.example.com'
    ];
    
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

/**
 * 3. Data Validation and Sanitization
 */

// Example: Input Validation with Joi
const Joi = require('joi');

const userSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().pattern(new RegExp('^[a-zA-Z0-9]{8,30}$')).required(),
  role: Joi.string().valid('user', 'admin').default('user')
});

const validateUser = (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  
  next();
};

// Example: Sanitization with express-validator
const { body, validationResult } = require('express-validator');

const sanitizeAndValidateUser = [
  body('username').trim().escape().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Must be a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    next();
  }
];

/**
 * 4. Secrets Management
 */

// Example: Environment Variables with dotenv
/*
// .env file (NEVER commit to version control)
JWT_SECRET=your_jwt_secret_key
REFRESH_TOKEN_SECRET=your_refresh_token_secret
MONGO_URI=mongodb://username:password@localhost:27017/database
API_KEY=your_external_api_key
*/

// Load environment variables
require('dotenv').config();

// Access environment variables
const jwtSecret = process.env.JWT_SECRET;
const mongoUri = process.env.MONGO_URI;

// Example: Vault Integration for Secrets Management
const vault = require('node-vault')({
  apiVersion: 'v1',
  endpoint: 'http://vault:8200'
});

const getSecrets = async () => {
  try {
    // Authenticate with Vault
    const result = await vault.approleLogin({
      role_id: process.env.VAULT_ROLE_ID,
      secret_id: process.env.VAULT_SECRET_ID
    });
    
    vault.token = result.auth.client_token;
    
    // Read secrets
    const { data } = await vault.read('secret/data/microservices/database');
    
    return {
      username: data.data.username,
      password: data.data.password,
      host: data.data.host,
      port: data.data.port,
      dbName: data.data.dbName
    };
  } catch (error) {
    console.error('Error fetching secrets from Vault:', error);
    throw error;
  }
};

/**
 * 5. Secure Communication
 */

// Example: HTTPS Configuration
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('path/to/private-key.pem'),
  cert: fs.readFileSync('path/to/certificate.pem'),
  ca: fs.readFileSync('path/to/ca-certificate.pem'),
  ciphers: [
    'ECDHE-ECDSA-AES256-GCM-SHA384',
    'ECDHE-RSA-AES256-GCM-SHA384',
    'ECDHE-ECDSA-CHACHA20-POLY1305',
    'ECDHE-RSA-CHACHA20-POLY1305',
    'ECDHE-ECDSA-AES128-GCM-SHA256',
    'ECDHE-RSA-AES128-GCM-SHA256'
  ].join(':'),
  honorCipherOrder: true,
  minVersion: 'TLSv1.2'
};

https.createServer(options, app).listen(443, () => {
  console.log('HTTPS server running on port 443');
});

// Example: Service-to-Service Authentication with mTLS
const axios = require('axios');
const https = require('https');

const callServiceWithMTLS = async (url, data) => {
  const httpsAgent = new https.Agent({
    cert: fs.readFileSync('path/to/client-cert.pem'),
    key: fs.readFileSync('path/to/client-key.pem'),
    ca: fs.readFileSync('path/to/ca-cert.pem')
  });
  
  try {
    const response = await axios.post(url, data, { httpsAgent });
    return response.data;
  } catch (error) {
    console.error('Error calling service with mTLS:', error);
    throw error;
  }
};

/**
 * 6. Security Monitoring and Logging
 */

// Example: Winston Logger with Security Context
const winston = require('winston');
const { format } = winston;

const securityLogger = winston.createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.json()
  ),
  defaultMeta: { service: 'user-service' },
  transports: [
    new winston.transports.File({ filename: 'security-events.log' }),
    new winston.transports.Console()
  ]
});

// Log security events
const logSecurityEvent = (req, eventType, details) => {
  securityLogger.info({
    eventType,
    timestamp: new Date().toISOString(),
    user: req.user?.id || 'anonymous',
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    path: req.path,
    method: req.method,
    details
  });
};

// Example: Security Event Middleware
const securityEventMiddleware = (req, res, next) => {
  // Log all authentication attempts
  if (req.path === '/api/auth/login') {
    logSecurityEvent(req, 'AUTH_ATTEMPT', { email: req.body.email });
  }
  
  // Capture original end method
  const originalEnd = res.end;
  
  // Override end method
  res.end = function (chunk, encoding) {
    // Log failed authentication
    if (req.path === '/api/auth/login' && res.statusCode === 401) {
      logSecurityEvent(req, 'AUTH_FAILURE', { email: req.body.email });
    }
    
    // Log successful authentication
    if (req.path === '/api/auth/login' && res.statusCode === 200) {
      logSecurityEvent(req, 'AUTH_SUCCESS', { email: req.body.email });
    }
    
    // Call original end method
    return originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Example: Audit Logging Middleware
const auditLogMiddleware = (req, res, next) => {
  // Skip logging for health checks and metrics
  if (req.path === '/health' || req.path === '/metrics') {
    return next();
  }
  
  const startTime = Date.now();
  
  // Capture original end method
  const originalEnd = res.end;
  
  // Override end method
  res.end = function (chunk, encoding) {
    const responseTime = Date.now() - startTime;
    
    securityLogger.info({
      eventType: 'API_REQUEST',
      timestamp: new Date().toISOString(),
      user: req.user?.id || 'anonymous',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      path: req.path,
      method: req.method,
      statusCode: res.statusCode,
      responseTime,
      requestBody: req.method !== 'GET' ? sanitizeRequestBody(req.body) : undefined
    });
    
    // Call original end method
    return originalEnd.call(this, chunk, encoding);
  };
  
  next();
};

// Helper function to sanitize sensitive data from request body
const sanitizeRequestBody = (body) => {
  if (!body) return undefined;
  
  const sanitized = { ...body };
  
  // Remove sensitive fields
  const sensitiveFields = ['password', 'token', 'secret', 'creditCard', 'ssn'];
  
  sensitiveFields.forEach(field => {
    if (sanitized[field]) {
      sanitized[field] = '[REDACTED]';
    }
  });
  
  return sanitized;
};

/**
 * 7. API Gateway Security
 */

// Example: API Gateway Security Configuration
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');

const apiGateway = express();

// Basic security headers
apiGateway.use(helmet());

// CORS configuration
apiGateway.use(cors(corsOptions));

// Rate limiting
apiGateway.use(apiLimiter);

// Body parsing
apiGateway.use(express.json({ limit: '100kb' }));

// Authentication middleware
const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Authentication token is required' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Public routes
apiGateway.use('/api/auth', createProxyMiddleware({
  target: 'http://auth-service:3001',
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': '/'
  }
}));

// Protected routes
apiGateway.use('/api/users', authenticate, createProxyMiddleware({
  target: 'http://user-service:3002',
  changeOrigin: true,
  pathRewrite: {
    '^/api/users': '/'
  },
  onProxyReq: (proxyReq, req) => {
    // Add user context to proxied request
    proxyReq.setHeader('X-User-ID', req.user.id);
    proxyReq.setHeader('X-User-Role', req.user.role);
  }
}));

// Admin-only routes
apiGateway.use('/api/admin', authenticate, (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}, createProxyMiddleware({
  target: 'http://admin-service:3003',
  changeOrigin: true,
  pathRewrite: {
    '^/api/admin': '/'
  }
}));

/**
 * 8. Container Security
 */

// Example: Dockerfile with security best practices
/*
# Use specific version tag instead of 'latest'
FROM node:16-alpine

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S -u 1001 -G nodejs nodejs

WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && \
    # Remove npm cache
    npm cache clean --force && \
    # Set correct permissions
    chown -R nodejs:nodejs /usr/src/app

# Copy application code
COPY --chown=nodejs:nodejs . .

# Switch to non-root user
USER nodejs

# Expose the service port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production

# Start the service
CMD ["node", "src/app.js"]
*/

/**
 * 9. Database Security
 */

// Example: MongoDB Connection with Security Options
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      ssl: true,
      sslValidate: true,
      sslCA: fs.readFileSync('path/to/ca.pem'),
      authSource: 'admin',
      retryWrites: true,
      w: 'majority'
    });
    
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Example: Password Hashing with bcrypt
const bcrypt = require('bcrypt');

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Example: Mongoose Schema with Data Encryption
const mongoose = require('mongoose');
const encrypt = require('mongoose-encryption');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  personalInfo: {
    fullName: String,
    address: String,
    phoneNumber: String,
    ssn: String
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

// Encrypt sensitive fields
const encKey = process.env.ENCRYPTION_KEY;
const sigKey = process.env.SIGNING_KEY;

userSchema.plugin(encrypt, {
  encryptionKey: encKey,
  signingKey: sigKey,
  encryptedFields: ['personalInfo.address', 'personalInfo.phoneNumber', 'personalInfo.ssn']
});

/**
 * 10. Security Testing
 */

// Example: Security Testing with OWASP ZAP (conceptual)
/*
// package.json script
{
  "scripts": {
    "security-scan": "docker run -t owasp/zap2docker-stable zap-baseline.py -t https://api.example.com -r security-report.html"
  }
}
*/

// Example: Dependency Vulnerability Scanning
/*
// package.json script
{
  "scripts": {
    "audit": "npm audit --audit-level=high",
    "audit:fix": "npm audit fix",
    "snyk": "snyk test",
    "snyk:fix": "snyk wizard"
  }
}
*/

// Example: Security Unit Tests
const { expect } = require('chai');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');

describe('Auth Middleware Security Tests', () => {
  it('should reject requests with no token', () => {
    const req = {
      headers: {}
    };
    
    const res = {
      status: function(code) {
        expect(code).to.equal(401);
        return this;
      },
      json: function(data) {
        expect(data.message).to.equal('Authentication token is required');
        return this;
      }
    };
    
    const next = () => {
      throw new Error('Next should not be called');
    };
    
    authMiddleware.verifyToken(req, res, next);
  });
  
  it('should reject requests with invalid token', () => {
    const req = {
      headers: {
        authorization: 'Bearer invalid.token.here'
      }
    };
    
    const res = {
      status: function(code) {
        expect(code).to.equal(401);
        return this;
      },
      json: function(data) {
        expect(data.message).to.equal('Invalid or expired token');
        return this;
      }
    };
    
    const next = () => {
      throw new Error('Next should not be called');
    };
    
    authMiddleware.verifyToken(req, res, next);
  });
});

/**
 * 11. Security Best Practices for Microservices
 */

/*
1. Defense in Depth
   - Implement security at multiple layers: network, API gateway, service, data
   - Don't rely on a single security control

2. Principle of Least Privilege
   - Services should only have access to resources they need
   - Use role-based access control for both users and services

3. Secure Service-to-Service Communication
   - Use mutual TLS (mTLS) for service authentication
   - Implement service mesh for secure communication (e.g., Istio)

4. API Security
   - Validate all inputs at service boundaries
   - Implement rate limiting to prevent abuse
   - Use API gateways for centralized security controls

5. Secrets Management
   - Never hardcode secrets in code or config files
   - Use a dedicated secrets management solution (HashiCorp Vault, AWS Secrets Manager)
   - Rotate secrets regularly

6. Container Security
   - Use minimal base images
   - Run containers as non-root users
   - Scan images for vulnerabilities
   - Implement pod security policies in Kubernetes

7. Monitoring and Logging
   - Implement centralized security logging
   - Set up alerts for suspicious activities
   - Use distributed tracing for security auditing

8. Regular Security Testing
   - Perform automated security scanning
   - Conduct regular penetration testing
   - Keep dependencies updated

9. Data Protection
   - Encrypt sensitive data at rest and in transit
   - Implement proper data access controls
   - Consider data residency and compliance requirements

10. Resilience Against Attacks
    - Implement circuit breakers and retries
    - Design for graceful degradation
    - Have incident response plans ready
*/