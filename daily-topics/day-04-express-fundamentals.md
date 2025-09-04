# Day 4: Express.js Framework Fundamentals

## Topic Overview

Express.js is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications. It simplifies the process of building web applications and APIs by providing a clean, intuitive interface for handling HTTP requests, routing, middleware, and more.

## Detailed Explanation

### What is Express.js?

Express.js is a web application framework for Node.js designed for building web applications and APIs. It's known for its minimalist approach, focusing on the core features needed for web development without imposing specific structures or patterns. This flexibility allows developers to architect applications according to their specific needs.

### Core Features of Express.js

#### 1. Routing

Routing refers to determining how an application responds to a client request to a particular endpoint, which is a URI (or path) and a specific HTTP request method (GET, POST, etc.).

```javascript
const express = require('express');
const app = express();

// Basic route
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// Route with parameters
app.get('/users/:userId', (req, res) => {
  res.send(`User ID: ${req.params.userId}`);
});

// Route with query parameters
app.get('/search', (req, res) => {
  res.send(`Search query: ${req.query.q}`);
});
```

#### 2. Middleware

Middleware functions are functions that have access to the request object (req), the response object (res), and the next middleware function in the application's request-response cycle. They can execute any code, modify request and response objects, end the request-response cycle, or call the next middleware function.

```javascript
// Custom middleware function
const loggerMiddleware = (req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next(); // Call next middleware in the stack
};

// Apply middleware to all routes
app.use(loggerMiddleware);

// Built-in middleware for parsing JSON
app.use(express.json());

// Built-in middleware for parsing URL-encoded data
app.use(express.urlencoded({ extended: true }));
```

#### 3. Request and Response Objects

Express enhances the Node.js request and response objects with additional properties and methods to simplify common web development tasks.

**Request Object (req)**:
- `req.params`: Parameters in the route path (e.g., `/users/:userId`)
- `req.query`: Query parameters (e.g., `/search?q=term`)
- `req.body`: Parsed request body (requires middleware like `express.json()`)
- `req.headers`: HTTP headers
- `req.cookies`: Cookies (requires `cookie-parser` middleware)

**Response Object (res)**:
- `res.send()`: Send a response of various types
- `res.json()`: Send a JSON response
- `res.status()`: Set the HTTP status code
- `res.render()`: Render a view template
- `res.redirect()`: Redirect to another URL
- `res.sendFile()`: Send a file as an octet stream

#### 4. Template Engines

Express can be configured with template engines to generate HTML dynamically. Popular template engines include EJS, Pug (formerly Jade), Handlebars, and Nunjucks.

```javascript
// Set up EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', './views');

// Render a template
app.get('/profile', (req, res) => {
  res.render('profile', { user: { name: 'John', age: 30 } });
});
```

#### 5. Error Handling

Express provides mechanisms for handling errors in both synchronous and asynchronous code.

```javascript
// Route with error handling
app.get('/error-demo', (req, res, next) => {
  try {
    // Something that might throw an error
    throw new Error('Demo error');
  } catch (error) {
    next(error); // Pass error to Express error handler
  }
});

// Custom error handler middleware (must have 4 parameters)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});
```

### Express Application Structure

While Express doesn't enforce a specific structure, a common organization for Express applications includes:

```
project/
  ├── node_modules/
  ├── public/            # Static assets (CSS, JS, images)
  ├── routes/            # Route handlers
  │   ├── index.js
  │   └── users.js
  ├── views/             # View templates
  │   ├── index.ejs
  │   └── user.ejs
  ├── middleware/        # Custom middleware
  │   └── auth.js
  ├── controllers/       # Route controllers
  │   └── userController.js
  ├── models/            # Data models
  │   └── User.js
  ├── config/            # Configuration files
  │   └── database.js
  ├── app.js             # Application entry point
  └── package.json
```

### Express Router

The Express Router is a mini Express application that provides routing APIs like `.use()`, `.get()`, `.param()`, and `route()`. It helps in organizing routes into separate files and applying middleware to specific sets of routes.

```javascript
// routes/users.js
const express = require('express');
const router = express.Router();

// Middleware specific to this router
router.use((req, res, next) => {
  console.log('Time:', Date.now());
  next();
});

// Define routes
router.get('/', (req, res) => {
  res.send('Users home page');
});

router.get('/:id', (req, res) => {
  res.send(`User ${req.params.id}`);
});

module.exports = router;

// app.js
const usersRouter = require('./routes/users');
app.use('/users', usersRouter);
```

### Express Middleware Ecosystem

Express has a rich ecosystem of third-party middleware for various functionalities:

- **body-parser**: Parse HTTP request bodies (now included in Express)
- **cookie-parser**: Parse Cookie header and populate req.cookies
- **cors**: Enable Cross-Origin Resource Sharing
- **morgan**: HTTP request logger
- **helmet**: Help secure Express apps with various HTTP headers
- **express-session**: Session management
- **passport**: Authentication
- **multer**: Handle multipart/form-data (file uploads)

## Interview Questions & Answers

### Q1: What is Express.js and what are its key features?

**Answer**: 

Express.js is a minimal, flexible web application framework for Node.js that simplifies the process of building web applications and APIs. It provides a thin layer of fundamental web application features without obscuring Node.js features.

Key features of Express.js include:

1. **Routing**: Express provides a robust routing system for handling HTTP requests with different methods (GET, POST, PUT, DELETE, etc.) and URLs. Routes can include parameters and query strings for dynamic responses.

2. **Middleware**: The middleware architecture allows functions to access and modify request and response objects, and either end the request-response cycle or pass control to the next middleware. This enables functionality like logging, authentication, body parsing, and error handling.

3. **Template Engines**: Express can be integrated with various template engines (like EJS, Pug, Handlebars) to generate dynamic HTML content.

4. **Error Handling**: Express includes built-in error handling mechanisms and allows for custom error handling middleware.

5. **Static File Serving**: Express can serve static files like images, CSS, and JavaScript files with the built-in `express.static` middleware.

6. **HTTP Utility Methods**: Express enhances the Node.js request and response objects with additional methods and properties to simplify common web development tasks.

7. **Content Negotiation**: Express can automatically handle different types of responses based on the client's requested format.

8. **Performance**: Despite adding functionality, Express maintains high performance by keeping a minimal footprint.

These features make Express.js a popular choice for building everything from simple APIs to complex web applications in Node.js.

### Q2: Explain middleware in Express.js and how it works. Give examples of built-in and custom middleware.

**Answer**: 

Middleware in Express.js are functions that have access to the request object (req), the response object (res), and the next middleware function in the application's request-response cycle. Middleware functions can:

1. Execute any code
2. Modify the request and response objects
3. End the request-response cycle
4. Call the next middleware in the stack

**How Middleware Works**:

When an HTTP request arrives, Express passes it through the middleware stack in the order they were defined. Each middleware can process the request, modify it, and either pass it to the next middleware using `next()` or end the cycle by sending a response.

**Built-in Middleware Examples**:

1. **express.json()**: Parses incoming requests with JSON payloads
   ```javascript
   app.use(express.json());
   ```

2. **express.urlencoded()**: Parses incoming requests with URL-encoded payloads
   ```javascript
   app.use(express.urlencoded({ extended: true }));
   ```

3. **express.static()**: Serves static files
   ```javascript
   app.use(express.static('public'));
   ```

**Custom Middleware Examples**:

1. **Logger Middleware**: Logs request details
   ```javascript
   const loggerMiddleware = (req, res, next) => {
     console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
     next();
   };
   
   app.use(loggerMiddleware);
   ```

2. **Authentication Middleware**: Verifies user authentication
   ```javascript
   const authMiddleware = (req, res, next) => {
     const token = req.headers.authorization;
     
     if (!token) {
       return res.status(401).json({ message: 'Authentication required' });
     }
     
     try {
       const decoded = verifyToken(token);
       req.user = decoded;
       next();
     } catch (error) {
       res.status(401).json({ message: 'Invalid token' });
     }
   };
   
   // Apply to specific routes
   app.get('/protected', authMiddleware, (req, res) => {
     res.json({ message: 'Protected data', user: req.user });
   });
   ```

3. **Error Handling Middleware**: Catches and processes errors
   ```javascript
   const errorHandler = (err, req, res, next) => {
     console.error(err.stack);
     res.status(500).json({
       message: 'Something went wrong!',
       error: process.env.NODE_ENV === 'production' ? {} : err
     });
   };
   
   // Error handler should be defined last
   app.use(errorHandler);
   ```

4. **Request Timeout Middleware**: Sets a timeout for requests
   ```javascript
   const timeoutMiddleware = (req, res, next) => {
     const timeout = setTimeout(() => {
       res.status(408).json({ message: 'Request timeout' });
     }, 5000);
     
     res.on('finish', () => {
       clearTimeout(timeout);
     });
     
     next();
   };
   
   app.use(timeoutMiddleware);
   ```

Middleware can be applied at different levels:

- **Application-level**: Using `app.use()` for all routes
- **Router-level**: Using `router.use()` for specific route groups
- **Route-level**: Directly in route definitions
- **Error-handling**: Special middleware with four parameters (err, req, res, next)

The middleware pattern is one of Express's most powerful features, allowing for modular, reusable code and a clean separation of concerns in web applications.

### Q3: How do you handle errors in an Express.js application?

**Answer**: 

Error handling in Express.js applications can be implemented at multiple levels to ensure robust application behavior. Here's a comprehensive approach to handling errors in Express:

1. **Synchronous Error Handling**:

For synchronous code, Express automatically catches and processes errors thrown within route handlers or middleware:

```javascript
app.get('/sync-error', (req, res) => {
  throw new Error('Synchronous error example');
  // Express will catch this and pass it to error-handling middleware
});
```

2. **Asynchronous Error Handling**:

For asynchronous code, errors must be explicitly passed to the `next()` function:

```javascript
app.get('/async-error', async (req, res, next) => {
  try {
    const result = await someAsyncOperation();
    res.json(result);
  } catch (error) {
    next(error); // Pass error to Express error handler
  }
});

// Alternative using promises
app.get('/promise-error', (req, res, next) => {
  someAsyncOperation()
    .then(result => res.json(result))
    .catch(next); // Shorthand for .catch(error => next(error))
});
```

3. **Custom Error-Handling Middleware**:

Express identifies error-handling middleware by functions with four parameters (err, req, res, next):

```javascript
app.use((err, req, res, next) => {
  // Log error details
  console.error(`${err.name}: ${err.message}`);
  console.error(err.stack);
  
  // Set appropriate status code
  const statusCode = err.statusCode || 500;
  
  // Send error response
  res.status(statusCode).json({
    status: 'error',
    message: process.env.NODE_ENV === 'production' 
      ? 'An unexpected error occurred' 
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
  });
});
```

4. **Custom Error Classes**:

Create custom error classes to standardize error handling:

```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Indicates expected operational errors
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// Usage in routes
app.get('/resource/:id', (req, res, next) => {
  const resource = findResource(req.params.id);
  
  if (!resource) {
    return next(new AppError('Resource not found', 404));
  }
  
  res.json(resource);
});
```

5. **404 Not Found Handler**:

Handle requests to non-existent routes:

```javascript
// Place this after all other routes
app.use((req, res, next) => {
  next(new AppError(`Cannot find ${req.method} ${req.originalUrl}`, 404));
});
```

6. **Uncaught Exception and Unhandled Rejection Handling**:

Handle errors that occur outside the Express context:

```javascript
process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION! 💥 Shutting down...');
  console.error(err.name, err.message, err.stack);
  server.close(() => {
    process.exit(1);
  });
});
```

7. **Validation Error Handling**:

Specialized handling for validation errors:

```javascript
// Mongoose validation error handler example
if (err.name === 'ValidationError') {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return res.status(400).json({
    status: 'fail',
    message
  });
}
```

8. **Express-Async-Errors Package**:

Simplify async error handling with a package:

```javascript
require('express-async-errors');

// Now you can write async route handlers without try/catch
app.get('/users', async (req, res) => {
  const users = await User.find(); // If this throws, Express will catch it
  res.json(users);
});
```

A comprehensive error handling strategy in Express should:

- Provide meaningful error messages to clients
- Log detailed error information for debugging
- Handle both expected operational errors and unexpected programming errors
- Maintain security by not exposing sensitive information in production
- Ensure the application remains stable even when errors occur

By implementing these error handling patterns, you can create robust Express applications that gracefully handle failures and provide a better user experience.

### Q4: What is the Express Router and how does it help in organizing routes?

**Answer**: 

The Express Router is a middleware and routing system that allows you to create modular, mountable route handlers. It's essentially a mini Express application that provides routing APIs like `.use()`, `.get()`, `.post()`, and `.route()`, but doesn't include views, settings, or other application-specific functionality.

**How Express Router Works**:

The Router acts as an isolated instance of middleware and routes that you can use to organize your application into smaller, more manageable parts. Each router can have its own middleware and routes, which can then be mounted onto a specific path in the main application.

**Benefits of Using Express Router**:

1. **Modular Code Organization**: Routes can be organized into separate files based on functionality or resource type, making the codebase more maintainable.

2. **Middleware Scoping**: Middleware can be applied to specific sets of routes rather than the entire application.

3. **Reusability**: Route handlers can be packaged and reused across different parts of the application or even in different applications.

4. **Cleaner Application Entry Point**: The main app.js file remains clean and focused on application setup rather than route definitions.

5. **Versioning**: Makes it easier to implement API versioning by mounting different router instances at different paths.

**Example Implementation**:

1. **Creating a Router Module**:

```javascript
// routes/users.js
const express = require('express');
const router = express.Router();

// Middleware specific to this router
router.use((req, res, next) => {
  console.log('Users Router:', Date.now());
  next();
});

// Route definitions
router.get('/', (req, res) => {
  res.json({ message: 'Get all users' });
});

router.post('/', (req, res) => {
  res.json({ message: 'Create new user', data: req.body });
});

router.get('/:id', (req, res) => {
  res.json({ message: `Get user ${req.params.id}` });
});

router.put('/:id', (req, res) => {
  res.json({ message: `Update user ${req.params.id}`, data: req.body });
});

router.delete('/:id', (req, res) => {
  res.json({ message: `Delete user ${req.params.id}` });
});

module.exports = router;
```

2. **Creating Another Router Module**:

```javascript
// routes/products.js
const express = require('express');
const router = express.Router();

// Route definitions
router.get('/', (req, res) => {
  res.json({ message: 'Get all products' });
});

router.get('/:id', (req, res) => {
  res.json({ message: `Get product ${req.params.id}` });
});

// Using router.route() to chain methods for the same path
router.route('/featured')
  .get((req, res) => {
    res.json({ message: 'Get featured products' });
  })
  .post((req, res) => {
    res.json({ message: 'Add featured product', data: req.body });
  });

module.exports = router;
```

3. **Mounting Routers in the Main Application**:

```javascript
// app.js
const express = require('express');
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routers
const usersRouter = require('./routes/users');
const productsRouter = require('./routes/products');

// Mount routers at specific paths
app.use('/api/users', usersRouter);
app.use('/api/products', productsRouter);

// Root route
app.get('/', (req, res) => {
  res.send('API Server');
});

// Start server
app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

4. **Nested Routers**:

Routers can also be nested for more complex hierarchies:

```javascript
// routes/users.js
const express = require('express');
const router = express.Router();

// User posts sub-router
const postsRouter = express.Router({ mergeParams: true });

postsRouter.get('/', (req, res) => {
  res.json({ message: `Get all posts for user ${req.params.userId}` });
});

postsRouter.post('/', (req, res) => {
  res.json({ message: `Create post for user ${req.params.userId}`, data: req.body });
});

// Mount the posts router
router.use('/:userId/posts', postsRouter);

// Regular user routes
router.get('/', (req, res) => {
  res.json({ message: 'Get all users' });
});

module.exports = router;
```

The `mergeParams: true` option ensures that the parameters from the parent router are accessible in the child router.

**Best Practices for Using Express Router**:

1. **Organize by Resource**: Create separate router files for different resources (users, products, orders, etc.).

2. **Controller Separation**: Keep route definitions and controller logic separate for cleaner code.

3. **Middleware Organization**: Group related middleware in separate files and apply them at the router level when appropriate.

4. **Consistent Naming**: Use consistent naming conventions for router files and route paths.

5. **Parameter Validation**: Use router.param() to validate and process common route parameters.

```javascript
router.param('userId', (req, res, next, userId) => {
  // Validate userId format
  if (!/^\d+$/.test(userId)) {
    return res.status(400).json({ message: 'Invalid user ID format' });
  }
  
  // Could also fetch the user and attach to req object
  next();
});
```

By effectively using Express Router, you can create well-organized, maintainable applications that scale well as complexity grows.

### Q5: Explain the difference between app.use(), app.get(), app.post() and other HTTP method functions in Express.

**Answer**: 

In Express.js, `app.use()`, `app.get()`, `app.post()`, and other HTTP method functions are used to define routes and middleware, but they serve different purposes and behave differently:

**1. app.use()**

`app.use()` is used to mount middleware functions at a specified path. The middleware will be executed for every request to the path regardless of the HTTP method.

**Key characteristics**:
- Matches all HTTP methods (GET, POST, PUT, DELETE, etc.)
- Path matching is prefix-based (matches any path that starts with the specified path)
- Often used for applying middleware to multiple routes
- Executes in the order defined (middleware stack)

**Examples**:
```javascript
// Middleware for all routes
app.use((req, res, next) => {
  console.log('Time:', Date.now());
  next();
});

// Middleware for a specific path prefix
app.use('/api', (req, res, next) => {
  console.log('API Request');
  next();
});

// Mounting middleware from a package
app.use(express.json());

// Mounting a router
app.use('/users', usersRouter);
```

**2. app.get(), app.post(), app.put(), app.delete(), etc.**

These methods are used to define route handlers for specific HTTP methods. They only match requests with the corresponding HTTP method and the exact path (or pattern).

**Key characteristics**:
- Match only the specified HTTP method
- Path matching is exact (with pattern support)
- Used for defining specific API endpoints or page routes
- Can have multiple handler functions (middleware chain)

**Examples**:
```javascript
// GET route
app.get('/users', (req, res) => {
  res.json(users);
});

// POST route
app.post('/users', (req, res) => {
  const newUser = req.body;
  users.push(newUser);
  res.status(201).json(newUser);
});

// PUT route
app.put('/users/:id', (req, res) => {
  const userId = req.params.id;
  // Update user logic
  res.json(updatedUser);
});

// DELETE route
app.delete('/users/:id', (req, res) => {
  const userId = req.params.id;
  // Delete user logic
  res.status(204).end();
});
```

**3. app.all()**

`app.all()` is similar to the HTTP method functions but matches all HTTP methods for a specific path.

**Key characteristics**:
- Matches all HTTP methods like `app.use()`
- Path matching is exact like `app.get()`, not prefix-based
- Useful for applying middleware to a specific path regardless of HTTP method

**Example**:
```javascript
app.all('/api/users', (req, res, next) => {
  console.log('Accessing users endpoint');
  next();
});
```

**4. app.route()**

`app.route()` allows chaining of multiple HTTP method handlers for the same path, providing a cleaner way to define routes for a single endpoint.

**Example**:
```javascript
app.route('/users/:id')
  .get((req, res) => {
    // Get user
  })
  .put((req, res) => {
    // Update user
  })
  .delete((req, res) => {
    // Delete user
  });
```

**Key Differences**:

1. **Path Matching**:
   - `app.use()`: Matches paths that start with the specified path (prefix matching)
   - `app.get()`, `app.post()`, etc.: Match the exact path (with pattern support)

   ```javascript
   // This will match /api, /api/users, /api/products, etc.
   app.use('/api', middleware);
   
   // This will only match /api exactly
   app.get('/api', handler);
   ```

2. **HTTP Method Filtering**:
   - `app.use()`: No HTTP method filtering (matches all methods)
   - `app.get()`, `app.post()`, etc.: Filters by the specific HTTP method

3. **Order of Execution**:
   - All middleware and routes are executed in the order they are defined
   - `app.use()` middleware defined before specific routes will run first
   - This allows for preprocessing requests before they reach route handlers

   ```javascript
   // This middleware runs first
   app.use(express.json());
   
   // This middleware runs second, but only for /api paths
   app.use('/api', authMiddleware);
   
   // This route handler runs after the above middleware if the path and method match
   app.get('/api/users', getUsersHandler);
   ```

4. **Use Cases**:
   - `app.use()`: For middleware that should apply to multiple routes (logging, authentication, body parsing)
   - `app.get()`, `app.post()`, etc.: For specific API endpoints or page routes
   - `app.all()`: For middleware that should apply to a specific path regardless of HTTP method
   - `app.route()`: For organizing multiple HTTP method handlers for the same endpoint

Understanding these differences is crucial for properly structuring an Express application and ensuring middleware and routes are applied correctly.

## Coding Exercises

### Exercise 1: Basic Express Server with Routes

Create a basic Express server with routes for a simple API.

**Instructions**:
1. Set up an Express server that listens on port 3000
2. Create routes for GET, POST, PUT, and DELETE operations on a "users" resource
3. Implement basic request logging middleware
4. Add error handling for non-existent routes

### Exercise 2: Express Router Implementation

Refactor the API from Exercise 1 to use Express Router.

**Instructions**:
1. Create a separate router module for the users resource
2. Implement all CRUD operations in the router
3. Mount the router in the main application
4. Add route-specific middleware to the router

### Exercise 3: Middleware Chain

Create an Express application that demonstrates middleware chaining.

**Instructions**:
1. Create an Express application with at least 3 custom middleware functions
2. Each middleware should modify the request or response object
3. Implement both application-level and route-specific middleware
4. Demonstrate the order of middleware execution

## Additional Resources

- [Express.js Official Documentation](https://expressjs.com/)
- [Express.js Routing Guide](https://expressjs.com/en/guide/routing.html)
- [Express.js Middleware Guide](https://expressjs.com/en/guide/using-middleware.html)
- [Express.js Error Handling](https://expressjs.com/en/guide/error-handling.html)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)