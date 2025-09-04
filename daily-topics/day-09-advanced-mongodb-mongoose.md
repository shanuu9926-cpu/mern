# Day 9: Advanced MongoDB and Mongoose Concepts

## Table of Contents
- [Introduction](#introduction)
- [Advanced MongoDB Concepts](#advanced-mongodb-concepts)
  - [Indexing Strategies](#indexing-strategies)
  - [Aggregation Framework Deep Dive](#aggregation-framework-deep-dive)
  - [Transactions](#transactions)
  - [Change Streams](#change-streams)
  - [Data Modeling Patterns](#data-modeling-patterns)
- [Advanced Mongoose Techniques](#advanced-mongoose-techniques)
  - [Custom Validators and Error Handling](#custom-validators-and-error-handling)
  - [Middleware Patterns](#middleware-patterns)
  - [Plugins](#plugins)
  - [Query Helpers and Methods](#query-helpers-and-methods)
  - [Virtuals and Projections](#virtuals-and-projections)
- [Performance Optimization](#performance-optimization)
  - [Query Optimization](#query-optimization)
  - [Caching Strategies](#caching-strategies)
  - [Connection Management](#connection-management)
  - [Monitoring and Profiling](#monitoring-and-profiling)
- [Scaling MongoDB](#scaling-mongodb)
  - [Replication](#replication)
  - [Sharding](#sharding)
  - [Deployment Architectures](#deployment-architectures)
- [Security Best Practices](#security-best-practices)
  - [Authentication and Authorization](#authentication-and-authorization)
  - [Encryption](#encryption)
  - [Auditing](#auditing)
- [Interview Questions and Answers](#interview-questions-and-answers)
- [Coding Exercises](#coding-exercises)
- [Additional Resources](#additional-resources)
  - [Connection Management](#connection-management)
  - [Monitoring and Profiling](#monitoring-and-profiling)
- [Scaling MongoDB](#scaling-mongodb)
  - [Replication](#replication)
  - [Sharding](#sharding)
  - [Deployment Architectures](#deployment-architectures)
- [Security Best Practices](#security-best-practices)
  - [Authentication and Authorization](#authentication-and-authorization)
  - [Encryption](#encryption)
  - [Auditing](#auditing)
- [Interview Questions and Answers](#interview-questions-and-answers)
- [Coding Exercises](#coding-exercises)
- [Additional Resources](#additional-resources)

## Introduction

Building on our foundational knowledge of MongoDB and Mongoose, today we'll explore advanced concepts that will help you build more robust, efficient, and scalable applications. These advanced techniques are essential for handling complex data requirements, optimizing performance, and ensuring data integrity in production environments.

## Advanced MongoDB Concepts

### Indexing Strategies

Indexes are critical for query performance in MongoDB. Without proper indexes, MongoDB must perform collection scans, which examine every document in a collection.

#### Types of Indexes

1. **Single Field Index**
   ```javascript
   db.collection.createIndex({ field: 1 }) // 1 for ascending, -1 for descending
   ```

2. **Compound Index**
   ```javascript
   db.collection.createIndex({ field1: 1, field2: -1 })
   ```

3. **Multikey Index** - Automatically created when indexing a field that contains an array

4. **Text Index** - For text search capabilities
   ```javascript
   db.collection.createIndex({ description: "text" })
   ```

5. **Geospatial Index** - For location-based queries
   ```javascript
   db.collection.createIndex({ location: "2dsphere" })
   ```

6. **Hashed Index** - For hash-based sharding
   ```javascript
   db.collection.createIndex({ _id: "hashed" })
   ```

7. **Partial Index** - Only indexes documents that meet specified criteria
   ```javascript
   db.collection.createIndex(
     { status: 1 },
     { partialFilterExpression: { age: { $gt: 25 } } }
   )
   ```

8. **TTL Index** - Automatically removes documents after a specified period
   ```javascript
   db.collection.createIndex(
     { createdAt: 1 },
     { expireAfterSeconds: 86400 } // 24 hours
   )
   ```

#### Index Properties

- **Unique Index** - Ensures field values are unique across documents
  ```javascript
  db.collection.createIndex({ email: 1 }, { unique: true })
  ```

- **Sparse Index** - Only includes documents that have the indexed field
  ```javascript
  db.collection.createIndex({ optional_field: 1 }, { sparse: true })
  ```

- **Background Index Creation** - Creates index in the background without blocking operations
  ```javascript
  db.collection.createIndex({ field: 1 }, { background: true })
  ```

#### Index Management

```javascript
// List all indexes on a collection
db.collection.getIndexes()

// Drop a specific index
db.collection.dropIndex("index_name")

// Drop all indexes except _id
db.collection.dropIndexes()
```

#### Indexing Best Practices

1. **Index fields used in queries, sorting, and joins**
2. **Create compound indexes for queries with multiple conditions**
3. **Place most selective fields first in compound indexes**
4. **Avoid indexing low-cardinality fields alone** (fields with few unique values)
5. **Monitor index size and usage** with `db.collection.stats()` and `explain()`
6. **Consider the impact of indexes on write performance**
7. **Use covered queries** where all query fields are part of an index

#### Indexing Best Practices

1. **Index fields used in queries, sorting, and joins**
2. **Create compound indexes for queries with multiple conditions**
3. **Place most selective fields first in compound indexes**
4. **Avoid indexing low-cardinality fields alone** (fields with few unique values)
5. **Monitor index size and usage** with `db.collection.stats()` and `explain()`
6. **Consider the impact of indexes on write performance**
7. **Use covered queries** where all query fields are part of an index

### Aggregation Framework Deep Dive

The Aggregation Framework is MongoDB's powerful tool for data processing and analysis. It allows you to transform and combine documents through a pipeline of stages.

#### Key Aggregation Stages

1. **$match** - Filters documents (similar to find)
   ```javascript
   { $match: { status: "active", age: { $gt: 25 } } }
   ```

2. **$group** - Groups documents by specified expression
   ```javascript
   { $group: { _id: "$category", count: { $sum: 1 }, avgPrice: { $avg: "$price" } } }
   ```

3. **$project** - Reshapes documents (includes, excludes, or transforms fields)
   ```javascript
   { $project: { name: 1, fullPrice: { $multiply: ["$price", 1.1] } } }
   ```

4. **$sort** - Sorts documents
   ```javascript
   { $sort: { createdAt: -1 } }
   ```

5. **$limit** and **$skip** - Pagination controls
   ```javascript
   { $skip: 10 }, { $limit: 5 }
   ```

6. **$unwind** - Deconstructs array field to create a document for each element
   ```javascript
   { $unwind: "$tags" }
   ```

7. **$lookup** - Performs a left outer join with another collection
   ```javascript
   {
     $lookup: {
       from: "categories",
       localField: "category_id",
       foreignField: "_id",
       as: "category"
     }
   }
   ```

8. **$facet** - Creates multi-faceted aggregations for analytics
   ```javascript
   {
     $facet: {
       "categorizedByTags": [
         { $unwind: "$tags" },
         { $group: { _id: "$tags", count: { $sum: 1 } } }
       ],
       "categorizedByPrice": [
         { $bucket: { groupBy: "$price", boundaries: [0, 50, 100, 200] } }
       ]
     }
   }
   ```

#### Advanced Aggregation Operators

1. **Arithmetic Operators**: `$add`, `$subtract`, `$multiply`, `$divide`, `$mod`
2. **Array Operators**: `$size`, `$filter`, `$map`, `$reduce`, `$arrayElemAt`
3. **Boolean Operators**: `$and`, `$or`, `$not`
4. **Comparison Operators**: `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`
5. **Conditional Operators**: `$cond`, `$switch`, `$ifNull`
6. **Date Operators**: `$year`, `$month`, `$dayOfMonth`, `$hour`, `$minute`
7. **String Operators**: `$concat`, `$substr`, `$toLower`, `$toUpper`, `$split`

#### Aggregation Pipeline Example

```javascript
db.orders.aggregate([
  // Stage 1: Filter active orders from the last 30 days
  {
    $match: {
      status: "active",
      orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  // Stage 2: Join with products collection
  {
    $lookup: {
      from: "products",
      localField: "product_id",
      foreignField: "_id",
      as: "product"
    }
  },
  // Stage 3: Unwind the product array
  { $unwind: "$product" },
  // Stage 4: Add calculated fields
  {
    $addFields: {
      totalPrice: { $multiply: ["$quantity", "$product.price"] },
      discountedPrice: {
        $multiply: [
          "$quantity",
          { $subtract: ["$product.price", "$discount"] }
        ]
      }
    }
  },
  // Stage 5: Group by customer and calculate statistics
  {
    $group: {
      _id: "$customer_id",
      orderCount: { $sum: 1 },
      totalSpent: { $sum: "$totalPrice" },
      totalSaved: { $sum: { $subtract: ["$totalPrice", "$discountedPrice"] } },
      averageOrderValue: { $avg: "$totalPrice" },
      orders: { $push: { id: "$_id", date: "$orderDate", amount: "$totalPrice" } }
    }
  },
  // Stage 6: Join with customers collection
  {
    $lookup: {
      from: "customers",
      localField: "_id",
      foreignField: "_id",
      as: "customer"
    }
  },
  // Stage 7: Unwind the customer array
  { $unwind: "$customer" },
  // Stage 8: Project the final shape of the documents
  {
    $project: {
      _id: 0,
      customer: { name: "$customer.name", email: "$customer.email" },
      stats: {
        orderCount: "$orderCount",
        totalSpent: { $round: ["$totalSpent", 2] },
        totalSaved: { $round: ["$totalSaved", 2] },
        averageOrderValue: { $round: ["$averageOrderValue", 2] }
      },
      recentOrders: { $slice: ["$orders", 5] }
    }
  },
  // Stage 9: Sort by total spent
  { $sort: { "stats.totalSpent": -1 } },
  // Stage 10: Limit to top 100 customers
  { $limit: 100 }
]);
```

#### Aggregation Best Practices

1. **Use indexes to support the initial `$match` stage**
2. **Place `$match` and `$limit` stages early in the pipeline**
3. **Use `$project` to reduce document size early in the pipeline**
4. **Consider memory limitations** (16MB document size limit, 100MB RAM limit)
5. **Use `allowDiskUse: true` for large datasets**
6. **Monitor performance with `explain()`**
7. **Consider using the `$out` or `$merge` stages for large result sets**

### Transactions

MongoDB supports multi-document transactions since version 4.0 for replica sets and 4.2 for sharded clusters. Transactions allow you to execute multiple operations as a single atomic unit.

#### Transaction Example

```javascript
const session = client.startSession();

try {
  session.startTransaction();
  
  // Operation 1: Deduct amount from account A
  await db.collection('accounts').updateOne(
    { _id: accountA },
    { $inc: { balance: -amount } },
    { session }
  );
  
  // Operation 2: Add amount to account B
  await db.collection('accounts').updateOne(
    { _id: accountB },
    { $inc: { balance: amount } },
    { session }
  );
  
  // Operation 3: Record the transfer
  await db.collection('transfers').insertOne(
    {
      from: accountA,
      to: accountB,
      amount: amount,
      date: new Date()
    },
    { session }
  );
  
  // Commit the transaction
  await session.commitTransaction();
} catch (error) {
  // Abort the transaction on error
  await session.abortTransaction();
  console.error('Transaction aborted:', error);
  throw error;
} finally {
  // End the session
  session.endSession();
}
```

#### Transaction Limitations and Considerations

1. **Time Limit**: Transactions must complete within 60 seconds
2. **Size Limit**: Total size of changes cannot exceed 16MB
3. **Performance Impact**: Transactions add overhead, use only when necessary
4. **Replica Set Requirement**: Transactions require a replica set deployment
5. **Read Concern/Write Concern**: Consider appropriate levels for your use case

### Change Streams

Change streams allow applications to subscribe to all data changes on a collection, database, or deployment. They provide a real-time feed of changes that applications can process.

#### Basic Change Stream Example

```javascript
const changeStream = db.collection('orders').watch();

changeStream.on('change', (change) => {
  console.log('Change detected:', change);
  
  // Process the change based on operation type
  switch(change.operationType) {
    case 'insert':
      processNewOrder(change.fullDocument);
      break;
    case 'update':
      processOrderUpdate(change.documentKey._id, change.updateDescription);
      break;
    case 'delete':
      processOrderDeletion(change.documentKey._id);
      break;
    case 'replace':
      processOrderReplacement(change.fullDocument);
      break;
  }
});
```

#### Advanced Change Stream Features

1. **Filtering Changes**
   ```javascript
   const pipeline = [
     { $match: { 'fullDocument.status': 'urgent' } }
   ];
   const changeStream = db.collection('orders').watch(pipeline);
   ```

2. **Resuming After Interruption**
   ```javascript
   let resumeToken;
   
   const changeStream = db.collection('orders').watch();
   changeStream.on('change', (change) => {
     resumeToken = change._id;
     processChange(change);
   });
   
   // Later, after a disconnection
   const newChangeStream = db.collection('orders').watch([], {
     resumeAfter: resumeToken
   });
   ```

3. **Full Document Lookup on Update**
   ```javascript
   const changeStream = db.collection('orders').watch([], {
     fullDocument: 'updateLookup'
   });
   ```

#### Change Stream Use Cases

1. **Real-time dashboards and analytics**
2. **Cache invalidation**
3. **Notification systems**
4. **ETL (Extract, Transform, Load) processes**
5. **Audit logging**
6. **Cross-service synchronization**

### Data Modeling Patterns

Effective data modeling is crucial for MongoDB performance and scalability. Here are some advanced patterns:

#### 1. Extended Reference Pattern

Store a subset of frequently accessed fields from a referenced document to reduce the need for joins.

```javascript
// Orders collection
{
  _id: ObjectId("..."),
  user_id: ObjectId("..."),
  // Extended reference to user
  user: {
    name: "John Doe",
    email: "john@example.com"
  },
  items: [...],
  total: 99.99,
  status: "processing"
}
```

#### 2. Computed Pattern

Store computed values to avoid expensive calculations at read time.

```javascript
// Products collection
{
  _id: ObjectId("..."),
  name: "Widget",
  base_price: 19.99,
  tax_rate: 0.08,
  // Pre-computed values
  tax_amount: 1.60,
  total_price: 21.59
}
```

#### 3. Bucket Pattern

Group related documents together to reduce the number of documents and improve query performance.

```javascript
// Sensor readings bucketed by hour
{
  _id: ObjectId("..."),
  sensor_id: "temp-1",
  date: ISODate("2023-01-15T00:00:00Z"),
  hour: 9,
  readings: [
    { time: ISODate("2023-01-15T09:00:00Z"), value: 22.5 },
    { time: ISODate("2023-01-15T09:05:00Z"), value: 22.7 },
    // ... more readings in this hour
  ],
  stats: {
    count: 12,
    avg: 22.8,
    min: 22.5,
    max: 23.1
  }
}
```

#### 4. Schema Versioning Pattern

Manage schema evolution in a document database.

```javascript
{
  _id: ObjectId("..."),
  schema_version: 2,
  name: "John Doe",
  contact: {
    email: "john@example.com",
    phone: "+1234567890"
  }
  // Fields specific to version 2
}
```

#### 5. Polymorphic Pattern

Store different types of entities in the same collection.

```javascript
// Content collection with different types
{
  _id: ObjectId("..."),
  type: "article",
  title: "MongoDB Data Modeling",
  content: "...",
  author_id: ObjectId("...")
}

{
  _id: ObjectId("..."),
  type: "video",
  title: "MongoDB Tutorial",
  duration: 320,
  url: "https://example.com/videos/123",
  creator_id: ObjectId("...")
}
```

#### 6. Subset Pattern

Split large documents into smaller, more manageable pieces.

```javascript
// User profile - frequently accessed data
{
  _id: ObjectId("..."),
  username: "johndoe",
  email: "john@example.com",
  profile_pic: "url/to/pic.jpg"
}

// User details - less frequently accessed data
{
  _id: ObjectId("..."),
  user_id: ObjectId("..."),
  address: {...},
  preferences: {...},
  payment_methods: [...]
}
```

#### 7. Outlier Pattern

Handle documents that don't fit the typical pattern.

```javascript
// Regular product
{
  _id: ObjectId("..."),
  name: "Regular Widget",
  description: "A standard widget",
  price: 19.99
}

// Product with many variants - stored differently
{
  _id: ObjectId("..."),
  name: "Configurable Widget",
  description: "A widget with many options",
  price: 29.99,
  variants_collection: "product_variants",
  variants_id: ObjectId("...")
}
```

## Advanced Mongoose Techniques

### Custom Validators and Error Handling

Mongoose provides powerful validation capabilities that can be extended with custom validators.

#### Custom Validators

```javascript
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        return /^[a-zA-Z0-9_]{3,16}$/.test(v);
      },
      message: props => `${props.value} is not a valid username!`
    }
  },
  email: {
    type: String,
    required: true,
    validate: {
      validator: async function(email) {
        const user = await this.constructor.findOne({ email });
        return !user || user._id.equals(this._id);
      },
      message: props => 'Email already in use!'
    }
  },
  age: {
    type: Number,
    min: [18, 'Must be at least 18 years old'],
    max: [120, 'Age seems invalid']
  },
  password: {
    type: String,
    required: true,
    validate: {
      validator: function(v) {
        // At least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
        return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(v);
      },
      message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character'
    }
  }
});
```

#### Advanced Error Handling

```javascript
// Custom error handling middleware for Express
const handleMongooseError = (err, req, res, next) => {
  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const errors = {};
    
    // Extract all validation errors
    Object.keys(err.errors).forEach(key => {
      errors[key] = err.errors[key].message;
    });
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  // Handle duplicate key errors
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
      field
    });
  }
  
  // Handle cast errors (invalid ObjectId, etc.)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
      field: err.path
    });
  }
  
  // Pass other errors to the default Express error handler
  next(err);
};

// Apply the middleware to your Express app
app.use(handleMongooseError);
```

### Middleware Patterns

Mongoose middleware (pre/post hooks) can be used to implement various patterns for code reuse and separation of concerns.

#### Authentication and Authorization

```javascript
// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Check if user is active before operations
userSchema.pre(['find', 'findOne'], function() {
  // Add a condition to only return active users
  this.where({ active: true });
});
```

#### Audit Logging

```javascript
// Log all updates to sensitive data
userSchema.pre('findOneAndUpdate', function() {
  const update = this.getUpdate();
  const sensitiveFields = ['email', 'role', 'permissions'];
  
  // Check if any sensitive fields are being updated
  const hasSensitiveChanges = sensitiveFields.some(field => 
    update.$set && update.$set[field] !== undefined
  );
  
  if (hasSensitiveChanges) {
    // Log the change
    const AuditLog = mongoose.model('AuditLog');
    AuditLog.create({
      collection: 'users',
      operation: 'update',
      documentId: this._conditions._id,
      changes: JSON.stringify(update.$set),
      user: this.options.user, // Assuming user info is passed in options
      timestamp: new Date()
    }).catch(err => console.error('Audit log error:', err));
  }
});
```

#### Cascading Operations

```javascript
// Delete user's posts when user is deleted
userSchema.pre('remove', async function(next) {
  try {
    // Delete all posts by this user
    await mongoose.model('Post').deleteMany({ author: this._id });
    next();
  } catch (error) {
    next(error);
  }
});
```

#### Data Transformation

```javascript
// Convert tags to lowercase and remove duplicates
postSchema.pre('save', function(next) {
  if (this.isModified('tags')) {
    // Convert to lowercase and remove duplicates
    this.tags = [...new Set(this.tags.map(tag => tag.toLowerCase()))];
  }
  next();
});
```

#### Automatic Timestamps

```javascript
// Update the 'updatedAt' timestamp on every save
schema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});
```

### Plugins

Mongoose plugins allow you to package reusable functionality that can be applied to multiple schemas.

#### Creating a Plugin

```javascript
// Pagination plugin
function paginationPlugin(schema) {
  schema.statics.paginate = async function(query = {}, options = {}) {
    const page = parseInt(options.page, 10) || 1;
    const limit = parseInt(options.limit, 10) || 10;
    const skip = (page - 1) * limit;
    const sort = options.sort || { createdAt: -1 };
    
    const [results, total] = await Promise.all([
      this.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.countDocuments(query)
    ]);
    
    const totalPages = Math.ceil(total / limit);
    
    return {
      results,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
  };
}

// Apply the plugin to a schema
userSchema.plugin(paginationPlugin);
postSchema.plugin(paginationPlugin);

// Usage
const result = await User.paginate({ active: true }, { page: 2, limit: 20 });
```

#### Common Plugin Use Cases

1. **Timestamps** - Add createdAt and updatedAt fields
2. **Pagination** - Add pagination functionality
3. **Soft Delete** - Mark documents as deleted instead of removing them
4. **Search** - Add full-text search capabilities
5. **Versioning** - Track document versions

#### Popular Mongoose Plugins

1. **mongoose-paginate-v2** - Advanced pagination
2. **mongoose-unique-validator** - Better unique field validation
3. **mongoose-autopopulate** - Automatically populate references
4. **mongoose-lean-virtuals** - Add virtuals to lean queries
5. **mongoose-delete** - Soft delete functionality

### Query Helpers and Methods

Mongoose provides several ways to extend the functionality of models and queries.

#### Instance Methods

Methods that operate on individual document instances.

```javascript
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
};

// Usage
const user = await User.findOne({ email });
if (await user.comparePassword(password)) {
  const token = user.generateAuthToken();
  // Login successful
}
```

#### Static Methods

Methods that operate on the model itself.

```javascript
userSchema.statics.findByCredentials = async function(email, password) {
  const user = await this.findOne({ email });
  if (!user) {
    throw new Error('Invalid login credentials');
  }
  
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid login credentials');
  }
  
  return user;
};

// Usage
try {
  const user = await User.findByCredentials(email, password);
  // Login successful
} catch (error) {
  // Handle error
}
```

#### Query Helpers

Methods that extend Mongoose's query builder.

```javascript
userSchema.query.byRole = function(role) {
  return this.where({ role });
};

userSchema.query.active = function() {
  return this.where({ active: true });
};

// Usage
const adminUsers = await User.find().byRole('admin').active();
```

#### Chaining Methods and Helpers

```javascript
postSchema.query.published = function() {
  return this.where({ published: true });
};

postSchema.query.recent = function() {
  return this.sort({ createdAt: -1 });
};

postSchema.query.byTag = function(tag) {
  return this.where({ tags: tag });
};

// Usage - chain multiple query helpers
const recentTechPosts = await Post.find()
  .published()
  .byTag('technology')
  .recent()
  .limit(10);
```

### Virtuals and Projections

Virtuals and projections help shape the data returned from MongoDB queries.

#### Advanced Virtuals

```javascript
// Virtual with getters and setters
userSchema.virtual('fullName')
  .get(function() {
    return `${this.firstName} ${this.lastName}`;
  })
  .set(function(fullName) {
    const [firstName, lastName] = fullName.split(' ');
    this.firstName = firstName;
    this.lastName = lastName;
  });

// Virtual that depends on other fields
userSchema.virtual('age').get(function() {
  if (!this.birthDate) return null;
  const today = new Date();
  const birthDate = new Date(this.birthDate);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
});

// Virtual populate (references stored in other collection)
postSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'post'
});
```

#### Projections

Projections allow you to control which fields are returned from a query.

```javascript
// Basic projection - include/exclude fields
const user = await User.findById(id).select('name email -_id');

// Conditional projection with aggregation
const users = await User.aggregate([
  { $match: { active: true } },
  { $project: {
    name: 1,
    email: 1,
    // Conditional field
    role: 1,
    isAdmin: { $eq: ['$role', 'admin'] },
    // Computed field
    displayName: { $concat: ['$firstName', ' ', '$lastName'] },
    // Conditional value
    status: {
      $cond: {
        if: { $gt: ['$loginCount', 0] },
        then: 'Active',
        else: 'New'
      }
    }
  }}
]);
```

#### Lean Queries

Lean queries return plain JavaScript objects instead of Mongoose documents, which can significantly improve performance.

```javascript
// Basic lean query
const users = await User.find().lean();

// Lean with virtuals
const users = await User.find().lean({ virtuals: true });

// Lean with specific virtuals
const users = await User.find().lean({
  virtuals: ['fullName', 'displayName']
});
```

## Performance Optimization

### Query Optimization

Optimizing MongoDB queries is essential for application performance.

#### Query Analysis with explain()

```javascript
// Basic explain
const explanation = await User.find({ role: 'admin' }).explain();

// Verbose explain
const verboseExplanation = await User.find({ role: 'admin' }).explain('executionStats');

// Analyze query plan
console.log('Query plan:', verboseExplanation.queryPlanner);
console.log('Execution stats:', verboseExplanation.executionStats);
```

#### Common Query Optimization Techniques

1. **Use Proper Indexes**
   ```javascript
   // Create indexes for common query patterns
   userSchema.index({ email: 1 });
   userSchema.index({ createdAt: -1 });
   userSchema.index({ username: 1, active: 1 });
   ```

2. **Covered Queries**
   ```javascript
   // All fields in query and projection are part of an index
   await User.find({ username: 'johndoe' }).select('username email -_id');
   ```

3. **Limit Returned Fields**
   ```javascript
   // Only return needed fields
   await User.find().select('name email');
   ```

4. **Use Pagination**
   ```javascript
   const page = 1;
   const limit = 20;
   await User.find()
     .skip((page - 1) * limit)
     .limit(limit);
   ```

5. **Avoid Negation Operators**
   ```javascript
   // Instead of
   await User.find({ status: { $ne: 'inactive' } });
   
   // Use
   await User.find({ status: { $in: ['active', 'pending'] } });
   ```

6. **Use Projection in Populated Fields**
   ```javascript
   await Post.find()
     .populate('author', 'name email -_id')
     .populate('comments', 'content createdAt -_id');
   ```

7. **Use Lean Queries for Read Operations**
   ```javascript
   await User.find().lean();
   ```

### Caching Strategies

Implementing caching can significantly improve performance for frequently accessed data.

#### In-Memory Caching with Node.js

```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 300 }); // 5 minutes default TTL

// Caching middleware for Express
const cacheMiddleware = (duration) => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') return next();
    
    // Create a cache key from the request URL
    const key = `__express__${req.originalUrl || req.url}`;
    
    // Check if we have a cache hit
    const cachedBody = cache.get(key);
    if (cachedBody) {
      res.send(cachedBody);
      return;
    }
    
    // Store the original send function
    const originalSend = res.send;
    
    // Override the send function
    res.send = function(body) {
      // Cache the response
      cache.set(key, body, duration);
      
      // Call the original send function
      originalSend.call(this, body);
    };
    
    next();
  };
};

// Apply the middleware to routes
app.get('/api/products', cacheMiddleware(300), async (req, res) => {
  const products = await Product.find();
  res.json(products);
});
```

#### Redis Caching

```javascript
const redis = require('redis');
const { promisify } = require('util');

// Create Redis client
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT
});

// Promisify Redis commands
const getAsync = promisify(client.get).bind(client);
const setAsync = promisify(client.set).bind(client);
const delAsync = promisify(client.del).bind(client);

// Cache middleware
const redisCache = (keyPrefix, expiry = 3600) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();
    
    const key = `${keyPrefix}:${req.originalUrl}`;
    
    try {
      // Check cache
      const cachedData = await getAsync(key);
      if (cachedData) {
        return res.json(JSON.parse(cachedData));
      }
      
      // Store original send
      const originalSend = res.json;
      
      // Override json method
      res.json = async function(data) {
        // Cache the data
        await setAsync(key, JSON.stringify(data), 'EX', expiry);
        
        // Call original method
        return originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      console.error('Redis cache error:', error);
      next();
    }
  };
};

// Cache invalidation function
const invalidateCache = async (pattern) => {
  return new Promise((resolve, reject) => {
    client.keys(pattern, async (err, keys) => {
      if (err) return reject(err);
      if (keys.length > 0) {
        await delAsync(keys);
      }
      resolve();
    });
  });
};

// Apply middleware to routes
app.get('/api/products', redisCache('products', 1800), async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

// Invalidate cache when data changes
app.post('/api/products', async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  await invalidateCache('products:*');
  res.status(201).json(product);
});
```

### Connection Management

Proper MongoDB connection management is crucial for application stability and performance.

#### Connection Pooling

```javascript
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/myapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  // Connection pool settings
  poolSize: 10, // Default is 5
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  family: 4 // Use IPv4, skip trying IPv6
});

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

// Graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed due to app termination');
  process.exit(0);
});
```

#### Connection Management in Serverless Environments

```javascript
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb) {
    return cachedDb;
  }
  
  const client = await mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    bufferCommands: false, // Disable mongoose buffering
    bufferMaxEntries: 0 // Disable buffering in MongoDB driver
  });
  
  cachedDb = client.connection.db;
  return cachedDb;
}

// Lambda handler
exports.handler = async (event, context) => {
  // Set context.callbackWaitsForEmptyEventLoop to false
  // This allows the Lambda function to return before mongoose operations complete
  context.callbackWaitsForEmptyEventLoop = false;
  
  try {
    const db = await connectToDatabase();
    // Use db for operations
    const users = await db.collection('users').find().toArray();
    return { statusCode: 200, body: JSON.stringify(users) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
```

### Monitoring and Profiling

Monitoring and profiling MongoDB helps identify performance issues and optimize your application.

#### Database Profiling

```javascript
// Enable profiling in MongoDB shell
db.setProfilingLevel(1, { slowms: 100 }); // Profile queries slower than 100ms

// Check profiling status
db.getProfilingStatus();

// Query the profiler
db.system.profile.find().sort({ ts: -1 }).limit(10);

// Find slow queries
db.system.profile.find({ millis: { $gt: 100 } }).sort({ ts: -1 });
```

#### Application-Level Monitoring

```javascript
const mongoose = require('mongoose');
const mongooseDebug = require('mongoose-debug');

// Enable mongoose debug mode
mongoose.set('debug', true);

// Or use mongoose-debug for more detailed logging
mongooseDebug(mongoose);

// Custom query logging middleware
function logQueryTime() {
  const startTime = Date.now();
  return function(err, res, next) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`Query took ${duration}ms:`, this.getQuery());
    
    if (duration > 100) {
      // Log slow queries to monitoring service
      console.warn('Slow query detected:', {
        query: this.getQuery(),
        duration,
        options: this.getOptions()
      });
    }
    
    next(err, res);
  };
}

// Apply the middleware to all queries
mongoose.Query.prototype.exec = (function(originalExec) {
  return function() {
    this.hooks = this.hooks || {};
    this.hooks.post = this.hooks.post || [];
    this.hooks.post.push(logQueryTime());
    return originalExec.apply(this, arguments);
  };
})(mongoose.Query.prototype.exec);
```

## Scaling MongoDB

### Replication

Replication provides redundancy and high availability for MongoDB deployments.

#### Replica Set Architecture

A replica set consists of:
- Primary node: Receives all write operations
- Secondary nodes: Maintain copies of the primary's data
- Arbiter (optional): Participates in elections but doesn't store data

#### Setting Up a Replica Set

```bash
# Start three mongod instances
mongod --replSet myReplicaSet --port 27017 --dbpath /data/db1
mongod --replSet myReplicaSet --port 27018 --dbpath /data/db2
mongod --replSet myReplicaSet --port 27019 --dbpath /data/db3

# Connect to one instance and initiate the replica set
mongo --port 27017
```

```javascript
// Initiate the replica set
rs.initiate({
  _id: "myReplicaSet",
  members: [
    { _id: 0, host: "localhost:27017" },
    { _id: 1, host: "localhost:27018" },
    { _id: 2, host: "localhost:27019" }
  ]
});

// Check replica set status
rs.status();
```

#### Connecting to a Replica Set from Node.js

```javascript
mongoose.connect('mongodb://localhost:27017,localhost:27018,localhost:27019/myapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  replicaSet: 'myReplicaSet',
  // Read preference determines how client directs read operations
  readPreference: 'secondaryPreferred'
});
```

#### Read Preferences

- **primary**: Default, all operations read from the primary
- **primaryPreferred**: Read from primary if available, otherwise secondary
- **secondary**: Read from secondary nodes
- **secondaryPreferred**: Read from secondary if available, otherwise primary
- **nearest**: Read from the node with the lowest network latency

### Sharding

Sharding distributes data across multiple machines to support deployments with very large datasets and high throughput operations.

#### Sharded Cluster Components

- **Shards**: Each shard contains a subset of the data
- **Config Servers**: Store metadata and configuration settings
- **Mongos Routers**: Route queries and write operations to the appropriate shards

#### Shard Keys

The shard key determines how data is distributed across shards.

**Good shard key characteristics:**
1. **High cardinality**: Many possible values
2. **Low frequency**: Even distribution of values
3. **Non-monotonic**: Values don't increase or decrease steadily

**Examples:**
- Good: `{ userId: 1 }` (many users with even distribution)
- Bad: `{ createdAt: 1 }` (monotonically increasing)
- Bad: `{ status: 1 }` (low cardinality)

#### Connecting to a Sharded Cluster

```javascript
mongoose.connect('mongodb://mongos1:27017,mongos2:27017/myapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});
```

### Deployment Architectures

Various deployment architectures can be used depending on your application's needs.

#### Development Environment

- Single MongoDB instance
- No replication or sharding
- Minimal security

#### Small Production Environment

- 3-node replica set
- Primary + 2 secondaries
- Basic security measures

#### Medium Production Environment

- 3-node replica set
- Primary + 2 secondaries
- Enhanced security
- Dedicated monitoring
- Regular backups

#### Large Production Environment

- Sharded cluster
- Multiple replica sets (each shard is a replica set)
- Multiple mongos routers
- Config server replica set
- Comprehensive security
- Advanced monitoring and alerting
- Automated backups and disaster recovery

## Security Best Practices

### Authentication and Authorization

Securing access to your MongoDB deployment is critical.

#### Authentication Methods

1. **SCRAM (Default)**
   ```javascript
   mongoose.connect('mongodb://username:password@localhost:27017/myapp', {
     authSource: 'admin',
     authMechanism: 'SCRAM-SHA-256'
   });
   ```

2. **X.509 Certificates**
   ```javascript
   mongoose.connect('mongodb://localhost:27017/myapp', {
     ssl: true,
     sslCA: '/path/to/ca.pem',
     sslKey: '/path/to/client.pem',
     sslCert: '/path/to/client.crt',
     authMechanism: 'MONGODB-X509'
   });
   ```

#### Role-Based Access Control

```javascript
// In MongoDB shell

// Create a database user with specific roles
db.createUser({
  user: "appUser",
  pwd: "securePassword",
  roles: [
    { role: "readWrite", db: "myapp" },
    { role: "read", db: "reporting" }
  ]
});

// Create a custom role
db.createRole({
  role: "analyticsRole",
  privileges: [
    {
      resource: { db: "myapp", collection: "users" },
      actions: [ "find" ]
    },
    {
      resource: { db: "myapp", collection: "orders" },
      actions: [ "find" ]
    }
  ],
  roles: []
});

// Assign the custom role to a user
db.grantRolesToUser("analyticsUser", ["analyticsRole"]);
```

### Encryption

Encryption protects your data both in transit and at rest.

#### Transport Encryption (TLS/SSL)

```javascript
mongoose.connect('mongodb://localhost:27017/myapp', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  ssl: true,
  sslValidate: true,
  sslCA: fs.readFileSync('/path/to/ca.pem')
});
```

#### Field-Level Encryption

```javascript
const mongoose = require('mongoose');
const encrypt = require('mongoose-encryption');

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  ssn: String,
  creditCard: String
});

// Encrypt only sensitive fields
const encKey = process.env.ENCRYPTION_KEY;
const sigKey = process.env.SIGNING_KEY;

userSchema.plugin(encrypt, {
  encryptionKey: encKey,
  signingKey: sigKey,
  encryptedFields: ['ssn', 'creditCard']
});

const User = mongoose.model('User', userSchema);
```

#### Client-Side Field Level Encryption (CSFLE)

```javascript
const { MongoClient, ClientEncryption } = require('mongodb');
const fs = require('fs');

// Load the master key from a file or KMS
const localMasterKey = fs.readFileSync('master-key.bin');

// Configure the key vault for storing data keys
const kmsProviders = {
  local: {
    key: localMasterKey
  }
};

const keyVaultNamespace = 'encryption.__keyVault';

// Create a client with auto encryption
const client = new MongoClient('mongodb://localhost:27017', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  autoEncryption: {
    keyVaultNamespace,
    kmsProviders,
    schemaMap: {
      'myapp.users': {
        bsonType: 'object',
        properties: {
          ssn: {
            encrypt: {
              bsonType: 'string',
              algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic'
            }
          },
          creditCard: {
            encrypt: {
              bsonType: 'string',
              algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Random'
            }
          }
        }
      }
    }
  }
});
```

### Auditing

Auditing helps track who did what in your MongoDB deployment.

#### Enable Auditing in MongoDB

```bash
mongod --dbpath /data/db --auditDestination file --auditFormat JSON --auditPath /var/log/mongodb/audit.json
```

#### Application-Level Audit Logging

```javascript
const mongoose = require('mongoose');
const AuditLog = mongoose.model('AuditLog', {
  user: String,
  action: String,
  collection: String,
  documentId: mongoose.Schema.Types.ObjectId,
  changes: Object,
  timestamp: { type: Date, default: Date.now }
});

// Middleware to log changes
userSchema.pre('save', function() {
  const user = this;
  if (user.isNew) {
    // Log creation
    AuditLog.create({
      user: user._currentUser, // Set by your auth middleware
      action: 'create',
      collection: 'users',
      documentId: user._id,
      changes: user.toObject()
    }).catch(console.error);
  } else if (user.isModified()) {
    // Log update
    const changes = {};
    user.modifiedPaths().forEach(path => {
      changes[path] = user[path];
    });
    
    AuditLog.create({
      user: user._currentUser,
      action: 'update',
      collection: 'users',
      documentId: user._id,
      changes
    }).catch(console.error);
  }
});

// Middleware to log deletions
userSchema.pre('remove', function() {
  AuditLog.create({
    user: this._currentUser,
    action: 'delete',
    collection: 'users',
    documentId: this._id
  }).catch(console.error);
});
```

## Interview Questions and Answers

### 1. What are the key differences between MongoDB's replication and sharding, and when would you use each?

**Answer:**

Replication and sharding are two different scaling strategies in MongoDB, each addressing different aspects of scalability.

**Replication:**
- **Purpose**: Provides data redundancy and high availability
- **Architecture**: Multiple copies (replicas) of the same data on different servers
- **Components**: Primary node and secondary nodes in a replica set
- **Data Distribution**: Each node contains a complete copy of all data
- **Failover**: Automatic election of a new primary if the current one fails

**Sharding:**
- **Purpose**: Distributes data across multiple machines to support large datasets and high throughput
- **Architecture**: Splits data horizontally across multiple servers
- **Components**: Shards, config servers, and mongos routers
- **Data Distribution**: Each shard contains a subset of the data based on the shard key
- **Scaling**: Allows horizontal scaling by adding more shards

**When to use Replication:**
1. When you need high availability and fault tolerance
2. For disaster recovery capabilities
3. For read scaling (by directing read operations to secondary nodes)
4. When your dataset fits on a single server

**When to use Sharding:**
1. When your dataset is too large to fit on a single server
2. When you need to distribute write operations for higher throughput
3. When you need to distribute data geographically for lower latency
4. When you've reached the scaling limits of a single server or replica set

**Best Practice:** In production environments, each shard in a sharded cluster should be a replica set, combining the benefits of both approaches.

### 2. Explain MongoDB's aggregation framework and how it differs from simple queries. Provide examples of when you would use it.

**Answer:**

MongoDB's aggregation framework is a powerful tool for data processing and analysis that goes beyond the capabilities of simple queries.

**Key Differences from Simple Queries:**

1. **Processing Pipeline vs. Single Operation**:
   - Simple queries (`find()`) perform a single operation to retrieve documents
   - Aggregation uses a pipeline of stages that process data in sequence

2. **Data Transformation**:
   - Simple queries return documents as they exist in the collection
   - Aggregation can reshape, transform, and compute new data

3. **Analytical Capabilities**:
   - Simple queries are limited to filtering and projection
   - Aggregation provides statistical analysis, grouping, and complex calculations

4. **Performance Characteristics**:
   - Simple queries are optimized for retrieving documents
   - Aggregation is optimized for data processing and analysis

**When to Use Aggregation:**

1. **Complex Data Analysis**:
   ```javascript
   // Calculate average order value by customer segment
   db.orders.aggregate([
     { $lookup: { from: 'customers', localField: 'customerId', foreignField: '_id', as: 'customer' } },
     { $unwind: '$customer' },
     { $group: {
         _id: '$customer.segment',
         avgOrderValue: { $avg: '$total' },
         orderCount: { $sum: 1 }
     }}
   ])
   ```

2. **Data Transformation and Reshaping**:
   ```javascript
   // Transform document structure for API response
   db.products.aggregate([
     { $project: {
         _id: 0,
         id: '$_id',
         title: '$name',
         price: { $multiply: ['$price', 1.1] }, // Add 10% tax
         details: { 
           manufacturer: '$manufacturer',
           category: '$category',
           inStock: '$inventory.available'
         }
     }}
   ])
   ```

3. **Multi-Stage Data Processing**:
   ```javascript
   // Find top-selling products by category
   db.sales.aggregate([
     { $match: { date: { $gte: new Date('2023-01-01') } } },
     { $group: {
         _id: { productId: '$productId', category: '$category' },
         totalSold: { $sum: '$quantity' }
     }},
     { $sort: { totalSold: -1 } },
     { $group: {
         _id: '$_id.category',
         topProducts: { $push: { product: '$_id.productId', sold: '$totalSold' } }
     }},
     { $project: {
         _id: 0,
         category: '$_id',
         topProducts: { $slice: ['$topProducts', 5] }
     }}
   ])
```

## Conclusion

This comprehensive guide has covered advanced MongoDB and Mongoose concepts and techniques that will help you build robust, efficient, and scalable applications. From optimizing database performance with proper indexing strategies to implementing complex data models with Mongoose, you now have the knowledge to take your MongoDB skills to the next level.

Remember that MongoDB and Mongoose are powerful tools that offer flexibility and performance, but they require thoughtful application. Always consider your specific use case, data access patterns, and scalability requirements when designing your database architecture.

As you continue to work with MongoDB and Mongoose, keep exploring the official documentation, stay updated with the latest features, and participate in the community to share knowledge and learn from others' experiences.

Happy coding!