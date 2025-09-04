// Day 10: Database Design & Optimization - Solutions

/**
 * Exercise 1: SQL Database Schema Design
 * 
 * Solution: A normalized SQL schema for an e-commerce platform
 */

/*
 * SQL schema design (PostgreSQL syntax):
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
 * -- Create index on email for login queries
 * CREATE INDEX idx_users_email ON users(email);
 * 
 * -- Addresses table (normalized from users)
 * CREATE TABLE addresses (
 *   id SERIAL PRIMARY KEY,
 *   user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 *   address_type VARCHAR(50) NOT NULL, -- 'billing', 'shipping', etc.
 *   street VARCHAR(255) NOT NULL,
 *   city VARCHAR(100) NOT NULL,
 *   state VARCHAR(100) NOT NULL,
 *   zip_code VARCHAR(20) NOT NULL,
 *   country VARCHAR(100) NOT NULL,
 *   is_default BOOLEAN DEFAULT false,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   UNIQUE(user_id, address_type, is_default)
 * );
 * 
 * -- Create index on user_id for quick address lookup
 * CREATE INDEX idx_addresses_user_id ON addresses(user_id);
 * 
 * -- Categories table
 * CREATE TABLE categories (
 *   id SERIAL PRIMARY KEY,
 *   name VARCHAR(100) UNIQUE NOT NULL,
 *   description TEXT,
 *   parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * -- Create index on parent_id for hierarchical queries
 * CREATE INDEX idx_categories_parent_id ON categories(parent_id);
 * 
 * -- Products table
 * CREATE TABLE products (
 *   id SERIAL PRIMARY KEY,
 *   name VARCHAR(255) NOT NULL,
 *   description TEXT,
 *   price DECIMAL(10, 2) NOT NULL,
 *   category_id INTEGER NOT NULL REFERENCES categories(id),
 *   inventory_count INTEGER NOT NULL DEFAULT 0,
 *   sku VARCHAR(100) UNIQUE NOT NULL,
 *   is_active BOOLEAN DEFAULT true,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * -- Create indexes for common product queries
 * CREATE INDEX idx_products_category_id ON products(category_id);
 * CREATE INDEX idx_products_price ON products(price);
 * CREATE INDEX idx_products_name ON products USING gin(to_tsvector('english', name)); -- Full-text search
 * CREATE INDEX idx_products_active_category ON products(is_active, category_id); -- Compound index for active products by category
 * 
 * -- Product attributes table (for flexible product attributes)
 * CREATE TABLE product_attributes (
 *   id SERIAL PRIMARY KEY,
 *   product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
 *   attribute_name VARCHAR(100) NOT NULL,
 *   attribute_value TEXT NOT NULL,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   UNIQUE(product_id, attribute_name)
 * );
 * 
 * -- Create index on product_id for quick attribute lookup
 * CREATE INDEX idx_product_attributes_product_id ON product_attributes(product_id);
 * 
 * -- Orders table
 * CREATE TABLE orders (
 *   id SERIAL PRIMARY KEY,
 *   user_id INTEGER NOT NULL REFERENCES users(id),
 *   status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'shipped', 'delivered', 'cancelled'
 *   total_amount DECIMAL(10, 2) NOT NULL,
 *   shipping_address_id INTEGER NOT NULL REFERENCES addresses(id),
 *   billing_address_id INTEGER NOT NULL REFERENCES addresses(id),
 *   payment_method VARCHAR(50) NOT NULL,
 *   payment_status VARCHAR(50) NOT NULL DEFAULT 'pending',
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * -- Create indexes for order queries
 * CREATE INDEX idx_orders_user_id ON orders(user_id);
 * CREATE INDEX idx_orders_status ON orders(status);
 * CREATE INDEX idx_orders_created_at ON orders(created_at); -- For date range queries
 * 
 * -- Order items table (order details)
 * CREATE TABLE order_items (
 *   id SERIAL PRIMARY KEY,
 *   order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
 *   product_id INTEGER NOT NULL REFERENCES products(id),
 *   quantity INTEGER NOT NULL,
 *   unit_price DECIMAL(10, 2) NOT NULL, -- Price at time of purchase
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
 * );
 * 
 * -- Create indexes for order item queries
 * CREATE INDEX idx_order_items_order_id ON order_items(order_id);
 * CREATE INDEX idx_order_items_product_id ON order_items(product_id);
 * 
 * -- Reviews table
 * CREATE TABLE reviews (
 *   id SERIAL PRIMARY KEY,
 *   product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
 *   user_id INTEGER NOT NULL REFERENCES users(id),
 *   rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
 *   review_text TEXT,
 *   is_verified_purchase BOOLEAN DEFAULT false,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   UNIQUE(product_id, user_id) -- One review per product per user
 * );
 * 
 * -- Create indexes for review queries
 * CREATE INDEX idx_reviews_product_id ON reviews(product_id);
 * CREATE INDEX idx_reviews_user_id ON reviews(user_id);
 * CREATE INDEX idx_reviews_rating ON reviews(rating); -- For filtering by rating
 * 
 * -- Shopping cart table
 * CREATE TABLE shopping_carts (
 *   id SERIAL PRIMARY KEY,
 *   user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
 *   session_id VARCHAR(255), -- For guest users
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   CHECK (user_id IS NOT NULL OR session_id IS NOT NULL) -- Either user_id or session_id must be provided
 * );
 * 
 * -- Create indexes for cart queries
 * CREATE INDEX idx_shopping_carts_user_id ON shopping_carts(user_id);
 * CREATE INDEX idx_shopping_carts_session_id ON shopping_carts(session_id);
 * 
 * -- Cart items table
 * CREATE TABLE cart_items (
 *   id SERIAL PRIMARY KEY,
 *   cart_id INTEGER NOT NULL REFERENCES shopping_carts(id) ON DELETE CASCADE,
 *   product_id INTEGER NOT NULL REFERENCES products(id),
 *   quantity INTEGER NOT NULL DEFAULT 1,
 *   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *   UNIQUE(cart_id, product_id) -- Prevent duplicate products in cart
 * );
 * 
 * -- Create indexes for cart item queries
 * CREATE INDEX idx_cart_items_cart_id ON cart_items(cart_id);
 * CREATE INDEX idx_cart_items_product_id ON cart_items(product_id);
 * 
 * -- Indexing Strategy Explanation:
 * -- 1. Primary keys are automatically indexed
 * -- 2. Foreign keys are indexed to speed up joins
 * -- 3. Columns frequently used in WHERE clauses are indexed (email, status, etc.)
 * -- 4. Full-text search index on product name for search functionality
 * -- 5. Compound indexes for common query patterns (active products by category)
 * -- 6. Timestamp indexes for date range queries (orders by date)
 * -- 7. Unique constraints enforce data integrity and create indexes automatically
 */

/**
 * Exercise 2: NoSQL Database Schema Design
 * 
 * Solution: MongoDB schema for an e-commerce platform
 */

/*
 * MongoDB schema design:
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
 * // Categories collection
 * {
 *   _id: ObjectId,
 *   name: String,
 *   description: String,
 *   parentId: ObjectId, // Reference to parent category
 *   path: String, // Materialized path for efficient hierarchy queries (e.g., "Electronics/Computers/Laptops")
 *   createdAt: Date,
 *   updatedAt: Date
 * }
 * 
 * // Products collection
 * {
 *   _id: ObjectId,
 *   name: String,
 *   description: String,
 *   price: Number,
 *   categoryId: ObjectId, // Reference to category
 *   inventoryCount: Number,
 *   sku: String,
 *   isActive: Boolean,
 *   attributes: [
 *     {
 *       name: String,
 *       value: String
 *     }
 *   ],
 *   // Denormalized category data for faster reads
 *   category: {
 *     _id: ObjectId,
 *     name: String,
 *     path: String
 *   },
 *   // Calculated from reviews collection using aggregation
 *   averageRating: Number,
 *   reviewCount: Number,
 *   createdAt: Date,
 *   updatedAt: Date
 * }
 * 
 * // Reviews collection
 * {
 *   _id: ObjectId,
 *   productId: ObjectId, // Reference to product
 *   userId: ObjectId, // Reference to user
 *   rating: Number,
 *   reviewText: String,
 *   isVerifiedPurchase: Boolean,
 *   // Denormalized user data for display
 *   user: {
 *     _id: ObjectId,
 *     firstName: String,
 *     lastName: String
 *   },
 *   createdAt: Date,
 *   updatedAt: Date
 * }
 * 
 * // Orders collection
 * {
 *   _id: ObjectId,
 *   userId: ObjectId, // Reference to user
 *   status: String,
 *   totalAmount: Number,
 *   items: [
 *     {
 *       productId: ObjectId,
 *       name: String, // Denormalized product name
 *       sku: String, // Denormalized product SKU
 *       quantity: Number,
 *       unitPrice: Number
 *     }
 *   ],
 *   shippingAddress: {
 *     street: String,
 *     city: String,
 *     state: String,
 *     zipCode: String,
 *     country: String
 *   },
 *   billingAddress: {
 *     street: String,
 *     city: String,
 *     state: String,
 *     zipCode: String,
 *     country: String
 *   },
 *   paymentMethod: String,
 *   paymentStatus: String,
 *   createdAt: Date,
 *   updatedAt: Date
 * }
 * 
 * // Shopping carts collection
 * {
 *   _id: ObjectId,
 *   userId: ObjectId, // For logged-in users
 *   sessionId: String, // For guest users
 *   items: [
 *     {
 *       productId: ObjectId,
 *       name: String, // Denormalized product name
 *       price: Number, // Denormalized product price
 *       quantity: Number,
 *       // Limited denormalized product data for display
 *       product: {
 *         _id: ObjectId,
 *         name: String,
 *         price: Number,
 *         image: String
 *       }
 *     }
 *   ],
 *   createdAt: Date,
 *   updatedAt: Date,
 *   expiresAt: Date // For cart cleanup
 * }
 * 
 * // Define indexes
 * db.users.createIndex({ email: 1 }, { unique: true });
 * db.categories.createIndex({ name: 1 }, { unique: true });
 * db.categories.createIndex({ path: 1 });
 * db.products.createIndex({ name: "text", description: "text" }); // Text search
 * db.products.createIndex({ categoryId: 1 });
 * db.products.createIndex({ "category.path": 1 }); // For hierarchical category queries
 * db.products.createIndex({ isActive: 1, categoryId: 1 }); // Compound index
 * db.products.createIndex({ price: 1 }); // For price filtering
 * db.reviews.createIndex({ productId: 1 });
 * db.reviews.createIndex({ userId: 1 });
 * db.orders.createIndex({ userId: 1 });
 * db.orders.createIndex({ createdAt: 1 }); // For date range queries
 * db.orders.createIndex({ status: 1 });
 * db.shopping_carts.createIndex({ userId: 1 });
 * db.shopping_carts.createIndex({ sessionId: 1 });
 * db.shopping_carts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for cart cleanup
 * 
 * // Embedding vs. Referencing Decisions:
 * // 1. User addresses are embedded in the user document because:
 * //    - They're always accessed together with user data
 * //    - The number of addresses per user is limited
 * //    - They're updated infrequently
 * 
 * // 2. Order items are embedded in the order document because:
 * //    - They're always accessed together with the order
 * //    - They're immutable after order creation
 * //    - Embedding simplifies order processing and history
 * //    - Product details are denormalized to preserve historical data
 * 
 * // 3. Shopping cart items are embedded for similar reasons as order items
 * 
 * // 4. Product reviews are in a separate collection because:
 * //    - The number of reviews can grow very large
 * //    - Reviews are often accessed independently of product details
 * //    - Aggregation is needed for average ratings
 * 
 * // 5. Categories use references because:
 * //    - They form a hierarchical structure
 * //    - They're shared across many products
 * //    - The materialized path pattern is used for efficient hierarchy queries
 * 
 * // 6. Strategic denormalization is used for:
 * //    - Category data in products (for faster category filtering)
 * //    - User data in reviews (for display without additional lookups)
 * //    - Product data in cart items (for display without additional lookups)
 */

/**
 * Exercise 3: Query Optimization
 * 
 * Solution: Optimized queries and indexing suggestions
 */

// Original slow SQL query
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

// Optimized SQL query with indexing suggestions
const optimizedSqlQuery1 = `
  -- Optimized query with selective columns and efficient join order
  SELECT o.id as order_id, o.created_at, p.name as product_name, 
         p.price, c.name as category_name
  FROM users u
  JOIN orders o ON u.id = o.user_id
  JOIN order_items oi ON oi.order_id = o.id
  JOIN products p ON p.id = oi.product_id
  JOIN categories c ON c.id = p.category_id
  WHERE u.email = 'user@example.com'
  ORDER BY o.created_at DESC
  LIMIT 100; -- Add pagination to limit result set size
  
  -- Required indexes:
  -- CREATE INDEX idx_users_email ON users(email); -- For the WHERE clause
  -- CREATE INDEX idx_orders_user_id_created_at ON orders(user_id, created_at DESC); -- For JOIN and ORDER BY
  -- CREATE INDEX idx_order_items_order_id ON order_items(order_id); -- For JOIN
  -- CREATE INDEX idx_products_id_category_id ON products(id, category_id); -- For JOIN
  
  -- Optimization explanations:
  -- 1. Changed join order to start with users filtered by email (selective predicate first)
  -- 2. Added LIMIT for pagination to prevent returning too many rows
  -- 3. Created compound index on orders(user_id, created_at) to support both the join and sort
  -- 4. Added covering indexes where possible to reduce lookups
`;

// Original slow MongoDB query
const slowMongoQuery1 = `
  db.orders.find({ 
    "user.email": "user@example.com" 
  }).sort({ createdAt: -1 })
`;

// Optimized MongoDB query and indexing suggestions
const optimizedMongoQuery1 = `
  // Approach 1: If user email is denormalized in orders
  db.orders.find({ 
    "user.email": "user@example.com" 
  })
  .sort({ createdAt: -1 })
  .limit(20) // Add pagination
  .project({
    _id: 1,
    createdAt: 1,
    totalAmount: 1,
    status: 1,
    "items.name": 1,
    "items.quantity": 1,
    "items.unitPrice": 1
  });
  
  // Required index:
  // db.orders.createIndex({ "user.email": 1, createdAt: -1 });
  
  // Approach 2: If user email is not denormalized (more normalized approach)
  // First, find the user ID
  const user = db.users.findOne({ email: "user@example.com" }, { _id: 1 });
  
  // Then find orders for that user
  db.orders.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .limit(20)
    .project({
      _id: 1,
      createdAt: 1,
      totalAmount: 1,
      status: 1,
      "items.name": 1,
      "items.quantity": 1,
      "items.unitPrice": 1
    });
  
  // Required indexes:
  // db.users.createIndex({ email: 1 });
  // db.orders.createIndex({ userId: 1, createdAt: -1 });
  
  // Optimization explanations:
  // 1. Added projection to return only needed fields
  // 2. Added pagination with limit()
  // 3. Created compound index to support both the query and sort
  // 4. For approach 2, split into two queries to avoid the need for a $lookup
`;

/**
 * Exercise 4: Database Scaling Strategy
 * 
 * Solution: Scaling strategy for a growing e-commerce platform
 */

/*
 * Scaling Strategy for E-commerce Platform
 * 
 * SQL Database Scaling:
 * 
 * 1. Vertical Scaling (Initial Approach):
 *    - Upgrade to higher CPU, memory, and faster storage (SSD/NVMe)
 *    - Optimize database configuration for available resources
 *    - Tune memory allocation for buffer pools and query caches
 *    - Cost-effective up to a certain point before horizontal scaling becomes necessary
 * 
 * 2. Read Replicas:
 *    - Implement read replicas for read-heavy operations (product browsing, search)
 *    - Direct reporting and analytics queries to dedicated read replicas
 *    - Use connection pooling with read/write splitting middleware
 *    - Configure appropriate replication lag monitoring
 * 
 * 3. Sharding Strategy:
 *    - Shard by customer geography for multi-region deployments
 *    - For single-region: shard by user_id for user data and order history
 *    - Consider time-based sharding for historical orders (by year/quarter)
 *    - Implement a sharding middleware layer to abstract complexity
 * 
 * 4. Caching Layer:
 *    - Implement Redis for session data, shopping carts, and product cache
 *    - Use materialized views for complex aggregations and reports
 *    - Add application-level caching for product catalog with TTL
 *    - Implement cache invalidation strategies for product updates
 * 
 * 5. Connection Pooling:
 *    - Implement PgBouncer or similar for connection pooling
 *    - Configure appropriate pool sizes based on workload
 *    - Set up monitoring for connection usage and wait times
 * 
 * NoSQL Database Scaling:
 * 
 * 1. Sharding Strategy:
 *    - Use hashed sharding for users collection based on user_id
 *    - Use ranged sharding for products based on category
 *    - Use time-based sharding for orders (recent orders on faster storage)
 *    - Implement MongoDB's native sharding capabilities
 * 
 * 2. Indexing Strategy:
 *    - Create compound indexes for common query patterns
 *    - Use covered queries where possible to avoid document lookups
 *    - Implement TTL indexes for temporary data (carts, sessions)
 *    - Regular index maintenance and monitoring
 * 
 * 3. Caching Approach:
 *    - Implement Redis as a front-end cache for product catalog
 *    - Use MongoDB's in-memory storage engine for frequently accessed collections
 *    - Cache aggregation results for reporting and analytics
 *    - Implement application-level caching for user profiles and preferences
 * 
 * 4. Read vs. Write Optimization:
 *    - Configure appropriate write concern based on data criticality
 *    - Use secondary reads for non-critical read operations
 *    - Implement bulk write operations for inventory updates
 *    - Consider eventual consistency for product views and ratings
 * 
 * General Optimizations:
 * 
 * 1. Database Federation:
 *    - Split database by function (user DB, product DB, order DB, etc.)
 *    - Allows specialized optimization for each domain
 *    - Reduces contention and allows independent scaling
 * 
 * 2. CDN Integration:
 *    - Offload product images and static content to CDN
 *    - Reduce database load for non-dynamic content
 * 
 * 3. Microservices Architecture:
 *    - Decompose application into services with dedicated databases
 *    - User service, product service, order service, etc.
 *    - Allows independent scaling of services based on demand
 * 
 * 4. Data Tiering:
 *    - Keep hot data (recent orders, active users) on faster storage
 *    - Move historical data to cheaper storage or data warehouse
 *    - Implement data archiving strategy for old orders and inactive users
 * 
 * 5. Monitoring and Auto-scaling:
 *    - Implement comprehensive monitoring for database performance
 *    - Set up alerts for performance degradation
 *    - Configure auto-scaling for cloud-based deployments
 *    - Regular capacity planning based on growth projections
 */

/**
 * Exercise 5: Database Monitoring and Performance Tuning
 * 
 * Solution: Monitoring and performance tuning plan
 */

/*
 * Database Monitoring and Performance Tuning Plan
 * 
 * Key Metrics to Monitor:
 * 
 * 1. Query Performance Metrics:
 *    - Query execution time and frequency
 *    - Slow query count and patterns
 *    - Query cache hit ratio
 *    - Index usage statistics
 *    - Table scan frequency
 * 
 * 2. Resource Utilization Metrics:
 *    - CPU usage (overall and per query)
 *    - Memory usage and buffer pool utilization
 *    - Disk I/O (reads/writes, latency)
 *    - Connection count and connection pool utilization
 *    - Network bandwidth and latency
 * 
 * 3. Database-Specific Metrics:
 *    - For SQL: deadlocks, locks, temporary tables, table fragmentation
 *    - For MongoDB: write concern latency, replication lag, WiredTiger cache usage
 *    - Transaction throughput and rollbacks
 *    - Replication status and lag
 * 
 * 4. Application-Level Metrics:
 *    - Query patterns from application
 *    - Connection acquisition time
 *    - Query response time from application perspective
 *    - Error rates and types
 * 
 * Monitoring Tools:
 * 
 * 1. SQL Database Monitoring:
 *    - PostgreSQL: pg_stat_statements, pgBadger, pg_stat_activity
 *    - Commercial: Datadog, New Relic, SolarWinds Database Performance Monitor
 *    - Open-source: Prometheus with postgres_exporter, Grafana dashboards
 *    - Cloud-native: AWS RDS Monitoring, Azure Database Monitoring
 * 
 * 2. NoSQL Database Monitoring:
 *    - MongoDB: MongoDB Atlas monitoring, mongotop, mongostat
 *    - Commercial: MongoDB Cloud Manager, Datadog, New Relic
 *    - Open-source: Prometheus with mongodb_exporter, Percona Monitoring and Management
 *    - Self-hosted: MongoDB Ops Manager
 * 
 * Troubleshooting Decision Tree:
 * 
 * 1. If slow queries detected:
 *    a. Check if using indexes? → Yes → Check index fragmentation or inefficient indexes
 *                              → No → Identify missing indexes
 *    b. Check query complexity → Complex joins? → Optimize join order or denormalize
 *                              → Complex calculations? → Consider materialized views
 *    c. Check data volume → Large result sets? → Implement pagination
 *                         → Large tables? → Consider partitioning
 * 
 * 2. If high CPU usage:
 *    a. Check for resource-intensive queries → Optimize or reschedule
 *    b. Check for excessive connections → Implement connection pooling
 *    c. Check for query compilation overhead → Use parameterized queries
 *    d. Consider vertical scaling if optimization doesn't help
 * 
 * 3. If high memory usage:
 *    a. Check buffer pool/cache size → Adjust configuration
 *    b. Check for memory leaks → Review application code
 *    c. Check for large in-memory sorts → Add indexes to avoid sorts
 *    d. Consider adding more memory or implementing data tiering
 * 
 * 4. If high disk I/O:
 *    a. Check for missing indexes causing table scans
 *    b. Check for inefficient write patterns → Batch writes
 *    c. Check storage performance → Consider faster storage
 *    d. Implement appropriate caching strategies
 * 
 * 5. If connection issues:
 *    a. Check max connections setting → Adjust if needed
 *    b. Check for connection leaks → Review application code
 *    c. Implement connection pooling if not already in use
 *    d. Consider read/write splitting to distribute connections
 * 
 * Regular Maintenance Plan:
 * 
 * 1. Daily:
 *    - Monitor slow query logs and performance metrics
 *    - Review error logs for critical issues
 *    - Verify backup success
 *    - Check replication status and lag
 * 
 * 2. Weekly:
 *    - Analyze query patterns and optimize frequent queries
 *    - Review index usage statistics
 *    - Perform minor optimizations based on monitoring data
 *    - Verify disaster recovery procedures
 * 
 * 3. Monthly:
 *    - Perform index maintenance (rebuild/reorganize as needed)
 *    - Update database statistics
 *    - Review and adjust resource allocation
 *    - Clean up temporary data and logs
 *    - Test restores from backups
 * 
 * 4. Quarterly:
 *    - Major performance review and optimization
 *    - Capacity planning based on growth trends
 *    - Review and update partitioning/sharding strategy
 *    - Test failover and recovery procedures
 *    - Review and update monitoring thresholds
 * 
 * 5. Annually:
 *    - Comprehensive database health check
 *    - Major version upgrade assessment
 *    - Review and update database architecture
 *    - Audit security configurations and access controls
 *    - Review data retention policies and archive old data
 */

// Export solutions
module.exports = {
  optimizedSqlQuery1,
  optimizedMongoQuery1
};