# Day 8: MongoDB and Mongoose ODM

## Overview

Today we'll dive deeper into MongoDB, a popular NoSQL database, and Mongoose, an Object Data Modeling (ODM) library for MongoDB and Node.js. MongoDB is a document-oriented database that stores data in flexible, JSON-like documents, making it a perfect fit for JavaScript applications. Mongoose provides a straight-forward, schema-based solution to model your application data.

## MongoDB Fundamentals

### Document Model

MongoDB stores data in flexible, JSON-like documents where fields can vary from document to document and data structure can be changed over time. The document model maps to the objects in your application code, making data easy to work with.

A MongoDB document structure:

```json
{
   "_id": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9e"),
   "name": "John Doe",
   "email": "john@example.com",
   "age": 30,
   "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zip": "10001"
   },
   "hobbies": ["reading", "swimming", "cycling"],
   "createdAt": ISODate("2023-01-15T09:22:10.123Z")
}
```

### Collections and Databases

- **Database**: A physical container for collections
- **Collection**: A group of MongoDB documents (equivalent to a table in relational databases)
- **Document**: A record in a MongoDB collection (equivalent to a row in a relational database)

### MongoDB Data Types

MongoDB supports various data types:

- **String**: UTF-8 string
- **Integer**: 32-bit or 64-bit integer
- **Double**: 64-bit floating point value
- **Boolean**: true or false
- **Object**: Embedded document
- **Array**: List or multiple values
- **ObjectId**: 12-byte identifier typically used for `_id` field
- **Date**: ISODate or milliseconds since epoch
- **Null**: Null value
- **Regular Expression**: Regular expression pattern
- **Binary Data**: Binary data
- **Code**: JavaScript code

### CRUD Operations in MongoDB

#### Create Operations

```javascript
// Insert one document
db.collection.insertOne({ name: "John", age: 30 });

// Insert multiple documents
db.collection.insertMany([
  { name: "John", age: 30 },
  { name: "Jane", age: 25 }
]);
```

#### Read Operations

```javascript
// Find all documents in a collection
db.collection.find();

// Find documents that match a specific condition
db.collection.find({ age: { $gt: 25 } });

// Find one document
db.collection.findOne({ name: "John" });
```

#### Update Operations

```javascript
// Update one document
db.collection.updateOne(
  { name: "John" },
  { $set: { age: 31 } }
);

// Update multiple documents
db.collection.updateMany(
  { age: { $lt: 30 } },
  { $set: { status: "young" } }
);

// Replace a document
db.collection.replaceOne(
  { name: "John" },
  { name: "John Doe", age: 31, gender: "male" }
);
```

#### Delete Operations

```javascript
// Delete one document
db.collection.deleteOne({ name: "John" });

// Delete multiple documents
db.collection.deleteMany({ age: { $lt: 25 } });
```

### MongoDB Query Operators

#### Comparison Operators

- `$eq`: Equal to
- `$ne`: Not equal to
- `$gt`: Greater than
- `$gte`: Greater than or equal to
- `$lt`: Less than
- `$lte`: Less than or equal to
- `$in`: Matches any value in an array
- `$nin`: Does not match any value in an array

```javascript
// Find users older than 25
db.users.find({ age: { $gt: 25 } });

// Find users with specific hobbies
db.users.find({ hobbies: { $in: ["reading", "swimming"] } });
```

#### Logical Operators

- `$and`: Logical AND
- `$or`: Logical OR
- `$not`: Logical NOT
- `$nor`: Logical NOR

```javascript
// Find users who are either 25 or 30 years old
db.users.find({ $or: [{ age: 25 }, { age: 30 }] });

// Find users who are both older than 25 and like reading
db.users.find({
  $and: [
    { age: { $gt: 25 } },
    { hobbies: "reading" }
  ]
});
```

#### Element Operators

- `$exists`: Matches documents that have the specified field
- `$type`: Matches documents if a field is of the specified type

```javascript
// Find users who have an address field
db.users.find({ address: { $exists: true } });

// Find users whose age is a number
db.users.find({ age: { $type: "number" } });
```

#### Array Operators

- `$all`: Matches arrays that contain all elements specified
- `$elemMatch`: Matches documents that contain an array field with at least one element that matches all the specified query criteria
- `$size`: Matches arrays with the specified number of elements

```javascript
// Find users who have both reading and swimming as hobbies
db.users.find({ hobbies: { $all: ["reading", "swimming"] } });

// Find users with exactly 3 hobbies
db.users.find({ hobbies: { $size: 3 } });
```

### Aggregation Framework

MongoDB's aggregation framework is a powerful tool for data processing and analysis. It allows you to transform and combine documents from a collection.

```javascript
// Calculate average age by city
db.users.aggregate([
  { $group: { _id: "$address.city", averageAge: { $avg: "$age" } } }
]);

// Find the number of users by hobby
db.users.aggregate([
  { $unwind: "$hobbies" },
  { $group: { _id: "$hobbies", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```

### Indexing in MongoDB

Indexes improve query performance by allowing MongoDB to limit the number of documents it needs to scan.

```javascript
// Create a single field index
db.users.createIndex({ email: 1 }); // 1 for ascending, -1 for descending

// Create a compound index
db.users.createIndex({ name: 1, age: -1 });

// Create a unique index
db.users.createIndex({ email: 1 }, { unique: true });

// Create a text index for full-text search
db.articles.createIndex({ title: "text", content: "text" });
```

## Mongoose ODM

Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a straight-forward, schema-based solution to model your application data.

### Connecting to MongoDB with Mongoose

```javascript
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/mydatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));
```

### Defining Schemas and Models

A Mongoose schema defines the structure of the document, default values, validators, etc. A model is a compiled version of the schema that maps to a MongoDB collection.

```javascript
const mongoose = require('mongoose');

// Define a schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  age: { 
    type: Number, 
    min: [18, 'Too young'], 
    max: [100, 'Too old'] 
  },
  address: {
    street: String,
    city: String,
    state: String,
    zip: String
  },
  hobbies: [String],
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

// Add a virtual property (not stored in MongoDB)
userSchema.virtual('fullName').get(function() {
  return `${this.name.first} ${this.name.last}`;
});

// Add a method to the schema
userSchema.methods.getInitials = function() {
  return this.name.split(' ').map(name => name[0]).join('');
};

// Add a static method to the schema
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email });
};

// Add a query helper
userSchema.query.byName = function(name) {
  return this.where({ name: new RegExp(name, 'i') });
};

// Add a pre-save middleware
userSchema.pre('save', function(next) {
  // Do something before saving
  console.log('Saving user...');
  next();
});

// Create a model from the schema
const User = mongoose.model('User', userSchema);

module.exports = User;
```

### CRUD Operations with Mongoose

#### Create Operations

```javascript
// Create a new user
async function createUser() {
  const user = new User({
    name: 'John Doe',
    email: 'john@example.com',
    age: 30,
    address: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001'
    },
    hobbies: ['reading', 'swimming']
  });

  try {
    const result = await user.save();
    console.log(result);
  } catch (err) {
    console.error(err);
  }
}

// Alternative way to create a user
async function createUserAlt() {
  try {
    const result = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      age: 25,
      hobbies: ['cycling', 'painting']
    });
    console.log(result);
  } catch (err) {
    console.error(err);
  }
}
```

#### Read Operations

```javascript
// Find all users
async function getAllUsers() {
  try {
    const users = await User.find();
    console.log(users);
  } catch (err) {
    console.error(err);
  }
}

// Find users with specific criteria
async function findUsers() {
  try {
    const users = await User
      .find({ age: { $gt: 25 } })
      .select('name email age -_id') // Include name, email, age, exclude _id
      .sort({ age: -1 }) // Sort by age in descending order
      .limit(10); // Limit to 10 results
    console.log(users);
  } catch (err) {
    console.error(err);
  }
}

// Find one user
async function findOneUser() {
  try {
    const user = await User.findOne({ email: 'john@example.com' });
    console.log(user);
  } catch (err) {
    console.error(err);
  }
}

// Find user by ID
async function findUserById(id) {
  try {
    const user = await User.findById(id);
    console.log(user);
  } catch (err) {
    console.error(err);
  }
}

// Using query helpers
async function findUsersByName(name) {
  try {
    const users = await User.find().byName(name);
    console.log(users);
  } catch (err) {
    console.error(err);
  }
}
```

#### Update Operations

```javascript
// Update a user
async function updateUser(id) {
  try {
    const result = await User.updateOne(
      { _id: id },
      { $set: { age: 31, 'address.city': 'Boston' } }
    );
    console.log(result);
  } catch (err) {
    console.error(err);
  }
}

// Find a user and update
async function findAndUpdateUser(id) {
  try {
    const user = await User.findByIdAndUpdate(
      id,
      { $set: { age: 32 }, $push: { hobbies: 'cooking' } },
      { new: true } // Return the updated document
    );
    console.log(user);
  } catch (err) {
    console.error(err);
  }
}
```

#### Delete Operations

```javascript
// Delete a user
async function deleteUser(id) {
  try {
    const result = await User.deleteOne({ _id: id });
    console.log(result);
  } catch (err) {
    console.error(err);
  }
}

// Find a user and delete
async function findAndDeleteUser(id) {
  try {
    const user = await User.findByIdAndDelete(id);
    console.log(user);
  } catch (err) {
    console.error(err);
  }
}
```

### Validation in Mongoose

Mongoose provides built-in and custom validators to ensure data integrity.

```javascript
const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    minlength: [3, 'Name must be at least 3 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative'],
    validate: {
      validator: function(value) {
        // Custom validator: price must be a multiple of 0.01
        return (value * 100) % 1 === 0;
      },
      message: props => `${props.value} is not a valid price. Price must have at most 2 decimal places.`
    }
  },
  category: {
    type: String,
    enum: {
      values: ['electronics', 'clothing', 'food', 'books'],
      message: '{VALUE} is not a supported category'
    }
  },
  inStock: {
    type: Boolean,
    default: true
  },
  tags: [String],
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true // Cannot be changed after document creation
  }
});

const Product = mongoose.model('Product', productSchema);
```

### Middleware (Hooks) in Mongoose

Mongoose middleware (also called pre and post hooks) are functions that are passed control during execution of asynchronous functions.

```javascript
// Pre-save middleware
userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified (or new)
  if (!this.isModified('password')) return next();
  
  try {
    // Generate a salt
    const salt = await bcrypt.genSalt(10);
    // Hash the password along with the new salt
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Post-save middleware
userSchema.post('save', function(doc, next) {
  console.log(`User ${doc.name} has been saved`);
  next();
});

// Pre-remove middleware
userSchema.pre('remove', async function(next) {
  // Remove all posts by this user
  await this.model('Post').deleteMany({ author: this._id });
  next();
});
```

### Relationships in Mongoose

Mongoose supports various ways to model relationships between documents.

#### Referencing (Normalization)

```javascript
// User model
const userSchema = new mongoose.Schema({
  name: String,
  email: String
});

const User = mongoose.model('User', userSchema);

// Post model with reference to User
const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

const Post = mongoose.model('Post', postSchema);

// Creating a post with a reference to a user
async function createPost(userId, postData) {
  const post = new Post({
    title: postData.title,
    content: postData.content,
    author: userId
  });
  
  return await post.save();
}

// Populating references
async function getPostWithAuthor(postId) {
  return await Post.findById(postId).populate('author');
}

// Populating specific fields
async function getPostWithAuthorName(postId) {
  return await Post.findById(postId).populate('author', 'name');
}
```

#### Embedding (Denormalization)

```javascript
// Comment schema (embedded in Post)
const commentSchema = new mongoose.Schema({
  text: String,
  author: String,
  createdAt: { type: Date, default: Date.now }
});

// Post model with embedded comments
const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  comments: [commentSchema]
});

const Post = mongoose.model('Post', postSchema);

// Adding a comment to a post
async function addComment(postId, comment) {
  const post = await Post.findById(postId);
  post.comments.push(comment);
  return await post.save();
}

// Finding posts with specific comments
async function findPostsWithCommentByAuthor(authorName) {
  return await Post.find({ 'comments.author': authorName });
}
```

#### Hybrid Approach

```javascript
// User model
const userSchema = new mongoose.Schema({
  name: String,
  email: String
});

const User = mongoose.model('User', userSchema);

// Post model with both reference and embedded data
const postSchema = new mongoose.Schema({
  title: String,
  content: String,
  // Reference to user
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Embedded author info for quick access
  authorInfo: {
    name: String,
    email: String
  },
  comments: [{
    text: String,
    // Reference to user
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    // Embedded author info
    authorName: String,
    createdAt: { type: Date, default: Date.now }
  }]
});

const Post = mongoose.model('Post', postSchema);
```

### Transactions in Mongoose

Mongoose supports MongoDB transactions, which allow you to execute multiple operations in isolation and potentially undo all operations if one of them fails.

```javascript
async function transferFunds(fromAccountId, toAccountId, amount) {
  // Start a session
  const session = await mongoose.startSession();
  
  try {
    // Start a transaction
    session.startTransaction();
    
    // Perform operations within the transaction
    const fromAccount = await Account.findById(fromAccountId, null, { session });
    if (fromAccount.balance < amount) {
      throw new Error('Insufficient funds');
    }
    
    await Account.findByIdAndUpdate(
      fromAccountId,
      { $inc: { balance: -amount } },
      { session }
    );
    
    await Account.findByIdAndUpdate(
      toAccountId,
      { $inc: { balance: amount } },
      { session }
    );
    
    // Commit the transaction
    await session.commitTransaction();
    console.log('Transaction committed successfully');
  } catch (error) {
    // Abort the transaction on error
    await session.abortTransaction();
    console.error('Transaction aborted:', error);
    throw error;
  } finally {
    // End the session
    session.endSession();
  }
}
```

## MongoDB Atlas and Mongoose in Production

### Connecting to MongoDB Atlas

MongoDB Atlas is a fully-managed cloud database service that handles all the complexity of deploying, managing, and healing your deployments on the cloud service provider of your choice.

```javascript
const mongoose = require('mongoose');

// MongoDB Atlas connection string
const connectionString = 'mongodb+srv://<username>:<password>@cluster0.mongodb.net/<dbname>?retryWrites=true&w=majority';

// Connect to MongoDB Atlas
mongoose.connect(connectionString, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useCreateIndex: true,
  useFindAndModify: false
})
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('Could not connect to MongoDB Atlas', err));
```

### Best Practices for Mongoose in Production

1. **Connection Management**

```javascript
const mongoose = require('mongoose');

// Connection options
const options = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useCreateIndex: true,
  useFindAndModify: false,
  autoIndex: false, // Don't build indexes in production
  poolSize: 10, // Maintain up to 10 socket connections
  serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
  socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
  family: 4 // Use IPv4, skip trying IPv6
};

// Connect to MongoDB
mongoose.connect(connectionString, options)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

// Gracefully close the connection when the Node process ends
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('Mongoose connection closed due to app termination');
  process.exit(0);
});
```

2. **Schema Design Best Practices**

- Keep your schemas as simple as possible
- Use appropriate data types
- Set default values where appropriate
- Use validation to ensure data integrity
- Use indexes for frequently queried fields
- Consider the trade-offs between embedding and referencing

3. **Query Optimization**

- Use `.lean()` for read-only operations to get plain JavaScript objects instead of Mongoose documents
- Use `.select()` to include only the fields you need
- Use `.limit()` and `.skip()` for pagination
- Use `.explain()` to analyze query performance

```javascript
// Optimized query example
async function getRecentPosts(page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return await Post
    .find({ isPublished: true })
    .select('title author createdAt -_id') // Only select needed fields
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean(); // Get plain JavaScript objects
}
```

4. **Error Handling**

```javascript
async function createUser(userData) {
  try {
    const user = new User(userData);
    await user.save();
    return user;
  } catch (error) {
    // Handle different types of errors
    if (error.name === 'ValidationError') {
      // Handle validation errors
      const errors = Object.values(error.errors).map(err => err.message);
      throw new Error(`Validation Error: ${errors.join(', ')}`);
    } else if (error.code === 11000) {
      // Handle duplicate key error
      throw new Error('A user with that email already exists');
    } else {
      // Handle other errors
      console.error('Error creating user:', error);
      throw new Error('An error occurred while creating the user');
    }
  }
}
```

## Interview Questions and Answers

### 1. What is MongoDB and how does it differ from relational databases?

**Answer:**

MongoDB is a document-oriented NoSQL database that stores data in flexible, JSON-like documents. Key differences from relational databases include:

- **Data Model**: MongoDB uses a document model with flexible schemas, while relational databases use a tabular model with fixed schemas.
- **Schema Flexibility**: MongoDB allows fields to vary from document to document and the structure can be changed over time, while relational databases require a predefined schema.
- **Relationships**: MongoDB can embed related data in a single document or use references, while relational databases use foreign keys and joins.
- **Scalability**: MongoDB is designed to scale horizontally across multiple servers, while traditional relational databases typically scale vertically.
- **Query Language**: MongoDB uses a rich query API instead of SQL.
- **ACID Compliance**: MongoDB supports ACID transactions at the document level and, since version 4.0, multi-document transactions, though with some limitations compared to relational databases.

MongoDB is particularly well-suited for:
- Applications with rapidly evolving data requirements
- Projects with object-oriented programming
- Applications requiring high write loads
- Systems needing horizontal scalability
- Real-time analytics and high-speed logging

### 2. Explain the concept of embedding vs. referencing in MongoDB. When would you use each approach?

**Answer:**

**Embedding (Denormalization)** means storing related data in the same document. For example, storing comments within a blog post document.

```javascript
{
  "_id": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9e"),
  "title": "MongoDB Basics",
  "content": "This is a blog post about MongoDB...",
  "comments": [
    { "user": "john", "text": "Great post!" },
    { "user": "jane", "text": "Thanks for sharing." }
  ]
}
```

**Referencing (Normalization)** means storing only a reference (usually the `_id`) to documents in other collections. For example, storing user IDs in a blog post document and keeping user details in a separate collection.

```javascript
// Post document
{
  "_id": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9e"),
  "title": "MongoDB Basics",
  "content": "This is a blog post about MongoDB...",
  "author": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9f")
}

// User document
{
  "_id": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9f"),
  "name": "John Doe",
  "email": "john@example.com"
}
```

**When to use embedding:**

1. When the embedded data is small and doesn't change frequently
2. When the embedded data is always loaded with the parent document
3. When you need to atomically update the data
4. When the relationship is one-to-few (a document contains a small number of related items)
5. When you prioritize read performance over write performance

**When to use referencing:**

1. When the referenced data is large or changes frequently
2. When the referenced data is not always needed with the parent document
3. When the relationship is one-to-many or many-to-many
4. When you need to access the referenced data independently
5. When you prioritize write performance and data consistency over read performance

**Hybrid Approach:**

Sometimes a hybrid approach is best, where you embed some frequently accessed fields and reference others:

```javascript
{
  "_id": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9e"),
  "title": "MongoDB Basics",
  "content": "This is a blog post about MongoDB...",
  "author": ObjectId("5f8d0f1c2d3e4f5a6b7c8d9f"),
  "authorName": "John Doe" // Embedded for quick access
}
```

### 3. What is Mongoose and what advantages does it provide over using the native MongoDB driver?

**Answer:**

Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a schema-based solution to model application data and includes built-in type casting, validation, query building, business logic hooks, and more.

**Advantages of Mongoose over the native MongoDB driver:**

1. **Schema Definition**: Mongoose allows you to define schemas for your collections, providing structure and validation for your data.

2. **Validation**: Mongoose provides built-in and custom validators to ensure data integrity before saving to the database.

3. **Middleware (Hooks)**: Mongoose supports pre and post hooks for operations like save, update, remove, etc., allowing you to execute code before or after these operations.

4. **Type Casting**: Mongoose automatically casts values to their specified types in the schema.

5. **Query Building**: Mongoose provides a more intuitive API for building complex queries with method chaining.

6. **Population**: Mongoose makes it easy to work with references between documents using the populate method.

7. **Virtuals**: Mongoose allows you to define virtual properties that are not stored in the database but can be computed from other fields.

8. **Plugins**: Mongoose supports plugins that can add functionality to your schemas and models.

9. **Middleware for Transactions**: Mongoose provides a simpler API for working with MongoDB transactions.

10. **TypeScript Support**: Mongoose has good TypeScript support with type definitions.

**Example of Mongoose advantages:**

```javascript
// Schema definition with validation
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: props => `${props.value} is not a valid email!`
    }
  },
  age: { type: Number, min: 18 }
});

// Middleware (pre-save hook)
userSchema.pre('save', function(next) {
  console.log(`Saving user ${this.name}`);
  next();
});

// Virtual property
userSchema.virtual('nameWithEmail').get(function() {
  return `${this.name} (${this.email})`;
});

// Method
userSchema.methods.findSimilarAges = function() {
  return this.model('User').find({ age: this.age });
};

const User = mongoose.model('User', userSchema);
```

### 4. Explain MongoDB's aggregation framework and provide an example of a complex aggregation pipeline.

**Answer:**

MongoDB's Aggregation Framework is a powerful tool for data processing and analysis. It allows you to transform and combine documents from a collection through a series of stages in a pipeline. Each stage performs an operation on the input documents and passes the results to the next stage.

**Key Aggregation Stages:**

1. `$match`: Filters documents (similar to find)
2. `$group`: Groups documents by a specified expression
3. `$project`: Reshapes documents (includes, excludes, or transforms fields)
4. `$sort`: Sorts documents
5. `$limit` and `$skip`: Controls the number of documents in the output
6. `$unwind`: Deconstructs an array field into multiple documents
7. `$lookup`: Performs a left outer join with another collection
8. `$addFields`: Adds new fields to documents
9. `$facet`: Processes multiple aggregation pipelines within a single stage

**Example of a Complex Aggregation Pipeline:**

Let's say we have an e-commerce database with `orders` and `products` collections, and we want to analyze sales data to find:

1. Total revenue by product category and month
2. Average order value by customer location
3. Top 5 best-selling products

```javascript
db.orders.aggregate([
  // Match orders from the current year
  {
    $match: {
      orderDate: {
        $gte: new Date('2023-01-01'),
        $lt: new Date('2024-01-01')
      }
    }
  },
  // Unwind the items array to create a document for each item
  {
    $unwind: "$items"
  },
  // Look up product information
  {
    $lookup: {
      from: "products",
      localField: "items.productId",
      foreignField: "_id",
      as: "productInfo"
    }
  },
  // Unwind the productInfo array
  {
    $unwind: "$productInfo"
  },
  // Add calculated fields
  {
    $addFields: {
      month: { $month: "$orderDate" },
      itemTotal: { $multiply: ["$items.quantity", "$items.price"] }
    }
  },
  // Create multiple aggregation pipelines
  {
    $facet: {
      // Pipeline 1: Revenue by category and month
      "revenueByCategory": [
        {
          $group: {
            _id: {
              category: "$productInfo.category",
              month: "$month"
            },
            totalRevenue: { $sum: "$itemTotal" }
          }
        },
        {
          $sort: { "_id.month": 1, "totalRevenue": -1 }
        }
      ],
      // Pipeline 2: Average order value by location
      "avgOrderByLocation": [
        {
          $group: {
            _id: {
              orderId: "$_id",
              location: "$shippingAddress.country"
            },
            orderTotal: { $sum: "$itemTotal" }
          }
        },
        {
          $group: {
            _id: "$_id.location",
            averageOrderValue: { $avg: "$orderTotal" }
          }
        },
        {
          $sort: { "averageOrderValue": -1 }
        }
      ],
      // Pipeline 3: Top 5 best-selling products
      "topProducts": [
        {
          $group: {
            _id: "$productInfo._id",
            productName: { $first: "$productInfo.name" },
            totalQuantity: { $sum: "$items.quantity" },
            totalRevenue: { $sum: "$itemTotal" }
          }
        },
        {
          $sort: { "totalQuantity": -1 }
        },
        {
          $limit: 5
        },
        {
          $project: {
            _id: 0,
            productName: 1,
            totalQuantity: 1,
            totalRevenue: 1
          }
        }
      ]
    }
  }
]);
```

This complex aggregation pipeline:
1. Filters orders from the current year
2. Breaks down each order into individual items
3. Joins with the products collection to get product details
4. Calculates the month and item total
5. Runs three parallel aggregation pipelines to analyze the data in different ways

### 5. How would you optimize MongoDB queries for performance? Discuss indexing strategies and other optimization techniques.

**Answer:**

Optimizing MongoDB queries involves several strategies:

**1. Indexing Strategies:**

- **Single Field Indexes**: Create indexes on fields frequently used in queries.
  ```javascript
  db.users.createIndex({ email: 1 });
  ```

- **Compound Indexes**: Create indexes on multiple fields for queries that filter on multiple conditions.
  ```javascript
  db.users.createIndex({ age: 1, name: 1 });
  ```

- **Multikey Indexes**: Automatically created when indexing a field that contains an array.
  ```javascript
  db.posts.createIndex({ tags: 1 });
  ```

- **Text Indexes**: For text search capabilities.
  ```javascript
  db.articles.createIndex({ title: "text", content: "text" });
  ```

- **Geospatial Indexes**: For location-based queries.
  ```javascript
  db.places.createIndex({ location: "2dsphere" });
  ```

- **Partial Indexes**: Index only documents that meet a specified filter expression.
  ```javascript
  db.orders.createIndex(
    { orderDate: 1 },
    { partialFilterExpression: { status: "active" } }
  );
  ```

- **TTL Indexes**: Automatically remove documents after a specified period.
  ```javascript
  db.sessions.createIndex(
    { lastModified: 1 },
    { expireAfterSeconds: 3600 }
  );
  ```

**2. Query Optimization Techniques:**

- **Use Projection** to return only necessary fields.
  ```javascript
  db.users.find({ age: { $gt: 25 } }, { name: 1, email: 1, _id: 0 });
  ```

- **Limit Results** to reduce the amount of data returned.
  ```javascript
  db.users.find().limit(10);
  ```

- **Use Covered Queries** where all fields in the query are part of an index.
  ```javascript
  // If there's an index on {name: 1, email: 1}
  db.users.find({ name: "John" }, { name: 1, email: 1, _id: 0 });
  ```

- **Avoid Negation Operators** like `$ne`, `$not`, and `$nin` which typically perform full collection scans.

- **Use Aggregation Pipeline Optimization**:
  - Place `$match` and `$sort` stages early in the pipeline
  - Use `$limit` and `$skip` after `$sort`
  - Use `$project` or `$addFields` to include only necessary fields

**3. Schema Design Optimization:**

- **Embed Related Data** when appropriate to reduce the need for joins.
- **Consider Data Access Patterns** when designing schemas.
- **Use Appropriate Data Types** for better indexing and storage efficiency.

**4. Application-Level Optimization:**

- **Implement Caching** for frequently accessed, rarely changed data.
- **Use Batch Operations** for bulk inserts, updates, or deletes.
  ```javascript
  db.users.insertMany([user1, user2, user3]);
  ```

- **Use the Explain Method** to analyze query performance.
  ```javascript
  db.users.find({ age: { $gt: 25 } }).explain("executionStats");
  ```

**5. Database Configuration Optimization:**

- **Allocate Sufficient RAM** for the working set.
- **Use Appropriate Write Concern** based on your durability requirements.
- **Configure Read Preference** for read operations in replica sets.

**Example of a Performance Optimization Process:**

1. **Identify Slow Queries**:
   ```javascript
   // Enable profiling for slow queries
   db.setProfilingLevel(1, { slowms: 100 });
   
   // Check the profiler collection
   db.system.profile.find({ millis: { $gt: 100 } }).sort({ ts: -1 });
   ```

2. **Analyze Query Performance**:
   ```javascript
   db.users.find({ age: { $gt: 25 }, status: "active" })
     .sort({ lastLogin: -1 })
     .explain("executionStats");
   ```

3. **Create Appropriate Indexes**:
   ```javascript
   // Create a compound index for the query
   db.users.createIndex({ age: 1, status: 1, lastLogin: -1 });
   ```

4. **Verify Improvement**:
   ```javascript
   // Check if the query now uses the index
   db.users.find({ age: { $gt: 25 }, status: "active" })
     .sort({ lastLogin: -1 })
     .explain("executionStats");
   ```

### 6. Explain how you would implement data versioning or schema migrations in a MongoDB database.

**Answer:**

Implementing data versioning or schema migrations in MongoDB requires careful planning since MongoDB is schema-flexible. Here are several approaches:

**1. Schema Versioning with Mongoose:**

Add a version field to your schema and use middleware to handle migrations:

```javascript
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  // Add a schema version field
  schemaVersion: { type: Number, default: 1 }
});

// Pre-save middleware to handle migrations
userSchema.pre('save', function(next) {
  // If this is a new document, no migration needed
  if (this.isNew) {
    this.schemaVersion = 2; // Current schema version
    return next();
  }
  
  // Check if migration is needed
  if (this.schemaVersion < 2) {
    // Migrate from version 1 to 2
    if (this.schemaVersion === 1) {
      // Example: Split name into firstName and lastName
      const nameParts = this.name.split(' ');
      this.firstName = nameParts[0];
      this.lastName = nameParts.slice(1).join(' ');
    }
    
    // Update schema version
    this.schemaVersion = 2;
  }
  
  next();
});
```

**2. Batch Migration Scripts:**

Create scripts to update documents in batches:

```javascript
async function migrateUsers() {
  const batchSize = 100;
  let processed = 0;
  
  while (true) {
    // Find a batch of users to migrate
    const users = await User.find({ schemaVersion: { $lt: 2 } })
      .limit(batchSize);
    
    if (users.length === 0) break;
    
    // Process each user in the batch
    for (const user of users) {
      // Perform migration
      if (user.schemaVersion === 1) {
        const nameParts = user.name.split(' ');
        user.firstName = nameParts[0];
        user.lastName = nameParts.slice(1).join(' ');
      }
      
      // Update schema version
      user.schemaVersion = 2;
      await user.save();
      
      processed++;
    }
    
    console.log(`Migrated ${processed} users so far`);
  }
  
  console.log(`Migration completed. Total users migrated: ${processed}`);
}
```

**3. Using MongoDB's Aggregation Pipeline for Migrations:**

```javascript
async function migrateUsersWithAggregation() {
  // Use aggregation pipeline with $merge to update documents
  await User.aggregate([
    // Match documents that need migration
    { $match: { schemaVersion: { $lt: 2 } } },
    
    // Add new fields or transform existing ones
    { $addFields: {
      firstName: { $arrayElemAt: [{ $split: ["$name", " "] }, 0] },
      lastName: {
        $cond: {
          if: { $gt: [{ $size: { $split: ["$name", " "] } }, 1] },
          then: { $substr: ["$name", { $add: [{ $strLenCP: { $arrayElemAt: [{ $split: ["$name", " "] }, 0] } }, 1] }, { $subtract: [{ $strLenCP: "$name" }, { $add: [{ $strLenCP: { $arrayElemAt: [{ $split: ["$name", " "] }, 0] } }, 1] }] } ] },
          else: ""
        }
      },
      schemaVersion: 2
    }},
    
    // Merge the results back into the collection
    { $merge: {
      into: "users",
      on: "_id",
      whenMatched: "merge",
      whenNotMatched: "discard"
    }}
  ]);
}
```

**4. Using a Migration Framework:**

There are several Node.js libraries for MongoDB migrations, such as `migrate-mongo` or `mongodb-migrations`:

```javascript
// Example using migrate-mongo
// migration-20230101-add-user-name-fields.js
module.exports = {
  async up(db) {
    // Get the users collection
    const usersCollection = db.collection('users');
    
    // Find all users with version 1
    const cursor = usersCollection.find({ schemaVersion: 1 });
    
    // Process each user
    while (await cursor.hasNext()) {
      const user = await cursor.next();
      const nameParts = user.name.split(' ');
      
      // Update the user
      await usersCollection.updateOne(
        { _id: user._id },
        {
          $set: {
            firstName: nameParts[0],
            lastName: nameParts.slice(1).join(' '),
            schemaVersion: 2
          }
        }
      );
    }
  },
  
  async down(db) {
    // Revert the migration if needed
    const usersCollection = db.collection('users');
    
    await usersCollection.updateMany(
      { schemaVersion: 2 },
      {
        $set: { schemaVersion: 1 },
        $unset: { firstName: "", lastName: "" }
      }
    );
  }
};
```

**5. Dual-Write Approach for Zero-Downtime Migrations:**

For critical systems that can't afford downtime:

1. **Deploy new code that writes to both old and new schemas**
2. **Migrate existing data in the background**
3. **Switch reads to use the new schema**
4. **Remove the old schema fields when safe**

```javascript
// Step 1: Dual-write approach in your application code
async function createUser(userData) {
  const user = new User({
    // Old schema
    name: `${userData.firstName} ${userData.lastName}`,
    
    // New schema
    firstName: userData.firstName,
    lastName: userData.lastName,
    
    schemaVersion: 2
  });
  
  return await user.save();
}

// Step 2: Background migration script
async function migrateExistingUsers() {
  // Similar to the batch migration approach above
}

// Step 3: Update application to read from new schema
function getUserDisplayName(user) {
  // Check schema version and use appropriate fields
  if (user.schemaVersion >= 2) {
    return `${user.firstName} ${user.lastName}`;
  } else {
    return user.name;
  }
}
```

**Best Practices for MongoDB Schema Migrations:**

1. **Test migrations thoroughly** in a staging environment before production
2. **Back up your database** before running migrations
3. **Make migrations idempotent** so they can be safely re-run
4. **Implement version control** for your migration scripts
5. **Consider performance impact** and run migrations during off-peak hours
6. **Monitor the migration process** and have a rollback plan
7. **Update application code** to handle both old and new schemas during transition

## Coding Exercises

### Exercise 1: Basic MongoDB CRUD Operations

Implement a simple Node.js application that performs CRUD operations on a MongoDB database using the native MongoDB driver.

```javascript
// Install the MongoDB driver: npm install mongodb
const { MongoClient, ObjectId } = require('mongodb');

// Connection URL and database name
const url = 'mongodb://localhost:27017';
const dbName = 'exercise_db';

// Create a new MongoClient
const client = new MongoClient(url, { useUnifiedTopology: true });

async function main() {
  try {
    // Connect to the MongoDB server
    await client.connect();
    console.log('Connected to MongoDB server');
    
    // Get the database and collection
    const db = client.db(dbName);
    const collection = db.collection('users');
    
    // Create: Insert documents
    const insertResult = await collection.insertMany([
      { name: 'John Doe', email: 'john@example.com', age: 30 },
      { name: 'Jane Smith', email: 'jane@example.com', age: 25 }
    ]);
    console.log(`${insertResult.insertedCount} documents were inserted`);
    
    // Read: Find documents
    const findResult = await collection.find({ age: { $gt: 25 } }).toArray();
    console.log('Found documents:');
    console.log(findResult);
    
    // Update: Update a document
    const updateResult = await collection.updateOne(
      { name: 'John Doe' },
      { $set: { age: 31, status: 'active' } }
    );
    console.log(`${updateResult.modifiedCount} document was updated`);
    
    // Read: Find the updated document
    const updatedUser = await collection.findOne({ name: 'John Doe' });
    console.log('Updated user:');
    console.log(updatedUser);
    
    // Delete: Delete a document
    const deleteResult = await collection.deleteOne({ name: 'Jane Smith' });
    console.log(`${deleteResult.deletedCount} document was deleted`);
    
    // Read: Verify deletion
    const remainingUsers = await collection.find().toArray();
    console.log('Remaining users:');
    console.log(remainingUsers);
    
  } catch (err) {
    console.error('An error occurred:', err);
  } finally {
    // Close the connection
    await client.close();
    console.log('Connection closed');
  }
}

main();
```

### Exercise 2: Mongoose Schema Design and Validation

Design a Mongoose schema for a blog application with proper validation and relationships.

```javascript
// Install Mongoose: npm install mongoose
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/blog_app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('Could not connect to MongoDB', err));

// User Schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  bio: {
    type: String,
    maxlength: [200, 'Bio cannot exceed 200 characters']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

// Comment Schema (embedded in Post)
const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

// Post Schema
const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Post title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  content: {
    type: String,
    required: [true, 'Post content is required'],
    trim: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  comments: [commentSchema],
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save middleware to update the updatedAt field
postSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

// Virtual for comment count
postSchema.virtual('commentCount').get(function() {
  return this.comments.length;
});

// Method to add a comment
postSchema.methods.addComment = async function(commentData) {
  this.comments.push(commentData);
  this.updatedAt = Date.now();
  return this.save();
};

// Static method to find posts by tag
postSchema.statics.findByTag = function(tag) {
  return this.find({ tags: tag }).sort({ createdAt: -1 });
};

// Create models
const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);

// Example usage
async function createBlogPost() {
  try {
    // Create a user
    const user = new User({
      username: 'johndoe',
      email: 'john@example.com',
      password: 'password123',
      bio: 'A passionate blogger'
    });
    await user.save();
    
    // Create a post
    const post = new Post({
      title: 'Introduction to MongoDB',
      content: 'MongoDB is a NoSQL database that provides high performance, high availability, and easy scalability...',
      author: user._id,
      tags: ['mongodb', 'database', 'nosql']
    });
    await post.save();
    
    // Add a comment
    await post.addComment({
      content: 'Great post! Very informative.',
      author: user._id
    });
    
    // Find posts with a specific tag
    const mongodbPosts = await Post.findByTag('mongodb');
    console.log('Posts with mongodb tag:', mongodbPosts.map(p => p.title));
    
    // Find a post with populated author and comments
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username email -_id')
      .populate('comments.author', 'username -_id');
    
    console.log('Populated post:');
    console.log({
      title: populatedPost.title,
      author: populatedPost.author,
      commentCount: populatedPost.commentCount,
      comments: populatedPost.comments
    });
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

createBlogPost();
```

### Exercise 3: MongoDB Aggregation Pipeline

Implement a MongoDB aggregation pipeline to analyze sales data.

```javascript
// Install dependencies: npm install mongodb
const { MongoClient } = require('mongodb');

// Connection URL and database name
const url = 'mongodb://localhost:27017';
const dbName = 'sales_db';

// Sample data to insert
const sampleOrders = [
  {
    customerId: 1,
    customerName: 'John Doe',
    region: 'North',
    orderDate: new Date('2023-01-15'),
    items: [
      { product: 'Laptop', category: 'Electronics', price: 1200, quantity: 1 },
      { product: 'Mouse', category: 'Electronics', price: 25, quantity: 2 }
    ],
    total: 1250,
    status: 'Delivered'
  },
  {
    customerId: 2,
    customerName: 'Jane Smith',
    region: 'South',
    orderDate: new Date('2023-02-20'),
    items: [
      { product: 'Smartphone', category: 'Electronics', price: 800, quantity: 1 },
      { product: 'Case', category: 'Accessories', price: 20, quantity: 1 },
      { product: 'Charger', category: 'Accessories', price: 15, quantity: 2 }
    ],
    total: 850,
    status: 'Delivered'
  },
  {
    customerId: 3,
    customerName: 'Bob Johnson',
    region: 'East',
    orderDate: new Date('2023-03-10'),
    items: [
      { product: 'Tablet', category: 'Electronics', price: 500, quantity: 1 },
      { product: 'Keyboard', category: 'Electronics', price: 50, quantity: 1 }
    ],
    total: 550,
    status: 'Processing'
  },
  {
    customerId: 1,
    customerName: 'John Doe',
    region: 'North',
    orderDate: new Date('2023-04-05'),
    items: [
      { product: 'Monitor', category: 'Electronics', price: 300, quantity: 2 },
      { product: 'Headphones', category: 'Accessories', price: 100, quantity: 1 }
    ],
    total: 700,
    status: 'Delivered'
  }
];

async function runAggregationExercise() {
  const client = new MongoClient(url, { useUnifiedTopology: true });
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(dbName);
    const ordersCollection = db.collection('orders');
    
    // Clear existing data
    await ordersCollection.deleteMany({});
    
    // Insert sample data
    await ordersCollection.insertMany(sampleOrders);
    console.log('Sample data inserted');
    
    // Aggregation 1: Total sales by category
    console.log('\nTotal sales by product category:');
    const categorySales = await ordersCollection.aggregate([
      { $unwind: '$items' },
      { $group: {
        _id: '$items.category',
        totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        count: { $sum: 1 }
      }},
      { $sort: { totalSales: -1 } }
    ]).toArray();
    
    console.log(categorySales);
    
    // Aggregation 2: Sales by region and month
    console.log('\nSales by region and month:');
    const regionMonthlySales = await ordersCollection.aggregate([
      { $addFields: {
        month: { $month: '$orderDate' },
        year: { $year: '$orderDate' }
      }},
      { $group: {
        _id: {
          region: '$region',
          year: '$year',
          month: '$month'
        },
        totalSales: { $sum: '$total' },
        orderCount: { $sum: 1 }
      }},
      { $sort: { '_id.year': 1, '_id.month': 1, 'totalSales': -1 } }
    ]).toArray();
    
    console.log(regionMonthlySales);
    
    // Aggregation 3: Customer purchase analysis
    console.log('\nCustomer purchase analysis:');
    const customerAnalysis = await ordersCollection.aggregate([
      { $group: {
        _id: '$customerId',
        customerName: { $first: '$customerName' },
        totalSpent: { $sum: '$total' },
        averageOrderValue: { $avg: '$total' },
        orderCount: { $sum: 1 },
        lastOrderDate: { $max: '$orderDate' }
      }},
      { $sort: { totalSpent: -1 } }
    ]).toArray();
    
    console.log(customerAnalysis);
    
    // Aggregation 4: Product popularity
    console.log('\nProduct popularity:');
    const productPopularity = await ordersCollection.aggregate([
      { $unwind: '$items' },
      { $group: {
        _id: '$items.product',
        category: { $first: '$items.category' },
        totalQuantitySold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        averagePrice: { $avg: '$items.price' }
      }},
      { $sort: { totalQuantitySold: -1 } }
    ]).toArray();
    
    console.log(productPopularity);
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
    console.log('\nConnection closed');
  }
}

runAggregationExercise();
```

## Additional Resources

1. **Official Documentation**
   - [MongoDB Documentation](https://docs.mongodb.com/)
   - [Mongoose Documentation](https://mongoosejs.com/docs/)

2. **Books**
   - "MongoDB: The Definitive Guide" by Kristina Chodorow
   - "Mongoose for Application Development" by Simon Holmes

3. **Online Courses**
   - MongoDB University: [Free MongoDB Courses](https://university.mongodb.com/)
   - Udemy: [MongoDB - The Complete Developer's Guide](https://www.udemy.com/course/mongodb-the-complete-developers-guide/)

4. **Tutorials and Articles**
   - [MongoDB CRUD Operations](https://docs.mongodb.com/manual/crud/)
   - [Mongoose Schema Design Best Practices](https://mongoosejs.com/docs/guide.html)
   - [MongoDB Aggregation Pipeline](https://docs.mongodb.com/manual/core/aggregation-pipeline/)

5. **Tools**
   - [MongoDB Compass](https://www.mongodb.com/products/compass) - GUI for MongoDB
   - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Cloud-hosted MongoDB service
   - [Studio 3T](https://studio3t.com/) - MongoDB IDE