// Day 10: Database Design & Optimization - Exercises

/**
 * Exercise 1: SQL Database Schema Design
 * 
 * Instructions:
 * 1. Design a normalized SQL schema for an e-commerce platform
 * 2. Include tables for products, categories, users, orders, and reviews
 * 3. Define primary keys, foreign keys, and appropriate relationships
 * 4. Add appropriate indexes for optimizing common queries
 * 5. Include comments explaining your design decisions
 */

/*
 * Your SQL schema design here (using PostgreSQL syntax):
 * 
 * -- Users table
 * CREATE TABLE users (
 *   id SERIAL PRIMARY KEY,
 *   email VARCHAR(255) UNIQUE NOT NULL,
 *   password_hash VARCHAR(255) NOT NULL,
 *   first_name VARCHAR(100) NOT NULL,
 *   last_name VARCHAR(100) NOT NULL,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * -- Add appropriate indexes here
 * 
 * -- Categories table
 * 
 * -- Products table
 * 
 * -- Orders table
 * 
 * -- Order_items table
 * 
 * -- Reviews table
 * 
 * -- Add appropriate indexes for each table
 * 
 * -- Explain your indexing strategy and how it optimizes common queries
 */

/**
 * Exercise 2: NoSQL Database Schema Design
 * 
 * Instructions:
 * 1. Design a MongoDB schema for the same e-commerce platform
 * 2. Decide when to embed documents vs. when to use references
 * 3. Create appropriate indexes for optimizing common queries
 * 4. Include comments explaining your design decisions and trade-offs
 */

/*
 * Your MongoDB schema design here:
 * 
 * // Users collection
 * {
 *   _id: ObjectId,
 *   email: String,
 *   passwordHash: String,
 *   firstName: String,
 *   lastName: String,
 *   addresses: [
 *     {
 *       type: String,
 *       street: String,
 *       city: String,
 *       state: String,
 *       zipCode: String,
 *       country: String,
 *       isDefault: Boolean
 *     }
 *   ],
 *   createdAt: Date,
 *   updatedAt: Date
 * }
 * 
 * // Define other collections (products, orders, etc.)
 * 
 * // Define indexes
 * db.users.createIndex({ email: 1 }, { unique: true });
 * 
 * // Explain your embedding vs. referencing decisions and indexing strategy
 */

/**
 * Exercise 3: Query Optimization
 * 
 * Instructions:
 * 1. Analyze the following slow-performing queries
 * 2. Identify issues that might be causing poor performance
 * 3. Rewrite the queries to improve performance
 * 4. Suggest appropriate indexes to support the optimized queries
 */

// SQL Query 1: Find all orders for a user with their products and categories
const slowSqlQuery1 = `
  SELECT o.id as order_id, o.created_at, p.name as product_name, 
         p.price, c.name as category_name
  FROM orders o
  JOIN users u ON u.id = o.user_id
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p ON p.id = oi.product_id
  JOIN categories c ON c.id = p.category_id
  WHERE u.email = 'user@example.com'
  ORDER BY o.created_at DESC;
`;

// Your optimized SQL query and indexing suggestions
const optimizedSqlQuery1 = `
  -- Your optimized query here
`;

// MongoDB Query 1: Find recent orders with product details
const slowMongoQuery1 = `
  db.orders.find({ 
    "user.email": "user@example.com" 
  }).sort({ createdAt: -1 })
`;

// Your optimized MongoDB query and indexing suggestions
const optimizedMongoQuery1 = `
  // Your optimized query here
`;

/**
 * Exercise 4: Database Scaling Strategy
 * 
 * Instructions:
 * 1. For the e-commerce platform, design a scaling strategy as it grows to:
 *    - 100,000 products
 *    - 1 million users
 *    - 10,000 orders per day
 * 2. Address both SQL and NoSQL scaling approaches
 * 3. Consider read vs. write optimization
 * 4. Include caching strategies
 * 5. Discuss horizontal vs. vertical scaling decisions
 */

/*
 * Your scaling strategy here:
 * 
 * SQL Database Scaling:
 * 1. Vertical Scaling: ...
 * 2. Read Replicas: ...
 * 3. Sharding Strategy: ...
 * 4. Caching Layer: ...
 * 5. Connection Pooling: ...
 * 
 * NoSQL Database Scaling:
 * 1. Sharding Strategy: ...
 * 2. Indexing Strategy: ...
 * 3. Caching Approach: ...
 * 4. Read vs. Write Optimization: ...
 * 
 * General Optimizations:
 * 1. ...
 * 2. ...
 */

/**
 * Exercise 5: Database Monitoring and Performance Tuning
 * 
 * Instructions:
 * 1. List key metrics you would monitor for database performance
 * 2. Describe tools you would use for monitoring both SQL and NoSQL databases
 * 3. Create a troubleshooting decision tree for common database performance issues
 * 4. Outline a regular maintenance plan for keeping the database optimized
 */

/*
 * Your monitoring and performance tuning plan here:
 * 
 * Key Metrics to Monitor:
 * 1. Query execution time: ...
 * 2. Index usage: ...
 * 3. Cache hit ratio: ...
 * 4. ...
 * 
 * Monitoring Tools:
 * 1. SQL: ...
 * 2. NoSQL: ...
 * 
 * Troubleshooting Decision Tree:
 * 1. If slow queries detected:
 *    a. Check if using indexes? → Yes → Check index fragmentation
 *                              → No → Identify missing indexes
 * 2. If high CPU usage:
 *    ...
 * 
 * Regular Maintenance Plan:
 * 1. Daily: ...
 * 2. Weekly: ...
 * 3. Monthly: ...
 */

// Export exercises (if needed for testing)
module.exports = {
  optimizedSqlQuery1,
  optimizedMongoQuery1
};