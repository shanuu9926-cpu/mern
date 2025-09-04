# Mongoose Interview Questions

This file contains common Mongoose interview questions and answers for reference.

## Basic Questions

### What is Mongoose?

Mongoose is an Object Data Modeling (ODM) library for MongoDB and Node.js. It provides a schema-based solution to model your application data and includes built-in type casting, validation, query building, business logic hooks and more.

### What are the advantages of using Mongoose over the native MongoDB driver?

1. **Schema Definition**: Mongoose allows you to define schemas for your collections, ensuring data consistency.
2. **Validation**: Built-in validators help ensure data integrity before saving to the database.
3. **Middleware**: Mongoose provides pre and post hooks for operations like save, update, validate, etc.
4. **Type Casting**: Automatically converts property values to their defined schema types.
5. **Query Building**: Provides a more intuitive API for building complex queries.
6. **Population**: Easily reference documents in other collections (similar to joins in SQL).
7. **Virtuals**: Define virtual properties that aren't stored in MongoDB.
8. **Plugin System**: Extend Mongoose's functionality with reusable plugins.

### How do you define a Mongoose schema?

A Mongoose schema defines the structure of documents in a collection, including property types, validators, defaults, etc.

```javascript
const mongoose = require('mongoose');
const { Schema } = mongoose;

const userSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  age: {
    type: Number,
    min: 18,
    max: 100
  },
  isActive: {
    type: Boolean,
    default: true
  },
  roles: {
    type: [String],
    enum: ['user', 'admin', 'editor'],
    default: ['user']
  },
  address: {
    street: String,
    city: String,
    state: String,
    zip: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create a model from the schema
const User = mongoose.model('User', userSchema);

module.exports = User;
```

### What is the difference between Schema and Model in Mongoose?

- **Schema**: A schema defines the structure of documents in a collection, including property types, validators, defaults, etc. It's like a blueprint for the data.

- **Model**: A model is a constructor compiled from a schema. It represents a collection in the database and provides an interface to create, query, update, and delete documents.

### How do you connect to MongoDB using Mongoose?

```javascript
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/mydatabase', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  useCreateIndex: true,
  useFindAndModify: false
})
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

// For Mongoose 6.x and above, the options are no longer needed
mongoose.connect('mongodb://localhost:27017/mydatabase')
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));
```

## Intermediate Questions

### How do you implement validation in Mongoose?

Mongoose provides built-in validators and allows custom validation functions:

```javascript
const productSchema = new Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    enum: {
      values: ['electronics', 'clothing', 'food', 'books'],
      message: '{VALUE} is not a supported category'
    }
  },
  email: {
    type: String,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: props => `${props.value} is not a valid email address!`
    }
  },
  // Async custom validator
  sku: {
    type: String,
    validate: {
      validator: async function(v) {
        const count = await mongoose.models.Product.countDocuments({ sku: v });
        return count === 0; // SKU must be unique
      },
      message: props => `SKU ${props.value} is already in use!`
    }
  }
});
```

### What are Mongoose middleware (hooks)? Give examples.

Mongoose middleware (or hooks) are functions that are executed at specific stages of a document's lifecycle or during certain operations. They allow you to add custom logic before or after these events.

Types of middleware:
- Document middleware: `validate`, `save`, `remove`, etc.
- Query middleware: `find`, `findOne`, `updateOne`, etc.
- Aggregate middleware: `aggregate`
- Model middleware: `insertMany`

Examples:

```javascript
// Pre-save hook for password hashing
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash the password with a salt of 10 rounds
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Post-save hook for logging
userSchema.post('save', function(doc, next) {
  console.log(`User ${doc.name} has been saved`);
  next();
});

// Pre-find hook to exclude inactive users
userSchema.pre('find', function() {
  this.find({ isActive: { $ne: false } });
});

// Pre-remove hook to handle cascading deletes
userSchema.pre('remove', async function(next) {
  try {
    // Remove all posts by this user
    await this.model('Post').deleteMany({ author: this._id });
    next();
  } catch (err) {
    next(err);
  }
});
```

### What is population in Mongoose? How do you implement it?

Population is a process of automatically replacing specified paths in a document with document(s) from other collection(s). It's similar to a JOIN in SQL databases.

```javascript
// Define schemas with references
const authorSchema = new Schema({
  name: String,
  bio: String
});

const bookSchema = new Schema({
  title: String,
  // Reference to Author model
  author: {
    type: Schema.Types.ObjectId,
    ref: 'Author'
  },
  // Array of references
  categories: [{
    type: Schema.Types.ObjectId,
    ref: 'Category'
  }]
});

const Author = mongoose.model('Author', authorSchema);
const Book = mongoose.model('Book', bookSchema);

// Create an author and a book
const author = await Author.create({
  name: 'John Doe',
  bio: 'A prolific writer'
});

const book = await Book.create({
  title: 'My Great Book',
  author: author._id
});

// Populate the author field when querying books
const populatedBook = await Book.findById(book._id).populate('author');
console.log(populatedBook.author.name); // 'John Doe'

// Populate multiple fields
const fullyPopulatedBook = await Book.findById(book._id)
  .populate('author')
  .populate('categories');

// Populate with query conditions
const book = await Book.findById(book._id)
  .populate({
    path: 'author',
    match: { name: /john/i }
  });

// Nested population
const book = await Book.findById(book._id)
  .populate({
    path: 'author',
    populate: {
      path: 'publisher',
      select: 'name country'
    }
  });
```

## Advanced Questions

### How do you implement complex queries using Mongoose's aggregation framework?

Mongoose provides access to MongoDB's aggregation framework, which allows for complex data processing and transformation:

```javascript
// Example: Sales analysis by category
const salesAnalysis = await Order.aggregate([
  // Stage 1: Match orders from the last 30 days
  {
    $match: {
      orderDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Stage 2: Unwind the items array to create a document for each item
  { $unwind: '$items' },
  
  // Stage 3: Group by product category and calculate statistics
  {
    $group: {
      _id: '$items.category',
      totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      averagePrice: { $avg: '$items.price' },
      itemsSold: { $sum: '$items.quantity' },
      orderCount: { $sum: 1 }
    }
  },
  
  // Stage 4: Add a field for average order value
  {
    $addFields: {
      averageOrderValue: { $divide: ['$totalSales', '$orderCount'] }
    }
  },
  
  // Stage 5: Sort by total sales in descending order
  { $sort: { totalSales: -1 } }
]);

// Example: User activity analysis
const userActivity = await User.aggregate([
  // Match active users
  { $match: { isActive: true } },
  
  // Lookup posts collection
  {
    $lookup: {
      from: 'posts',
      localField: '_id',
      foreignField: 'author',
      as: 'posts'
    }
  },
  
  // Lookup comments collection
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'author',
      as: 'comments'
    }
  },
  
  // Add fields for post and comment counts
  {
    $addFields: {
      postCount: { $size: '$posts' },
      commentCount: { $size: '$comments' }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      email: 1,
      postCount: 1,
      commentCount: 1
    }
  },
  
  // Sort by post count in descending order
  { $sort: { postCount: -1 } }
]);
```

### How do you implement transactions in Mongoose?

Mongoose supports MongoDB transactions for atomically committing or rolling back a group of operations:

```javascript
// Using transactions for atomic operations
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Perform operations within the transaction
  const user = await User.create([{
    name: 'John Doe',
    email: 'john@example.com',
    balance: 1000
  }], { session });
  
  const account = await Account.create([{
    owner: user[0]._id,
    accountNumber: '123456789',
    balance: 500
  }], { session });
  
  // Update user's account reference
  await User.updateOne(
    { _id: user[0]._id },
    { $set: { account: account[0]._id } },
    { session }
  );
  
  // Commit the transaction
  await session.commitTransaction();
  console.log('Transaction committed successfully');
} catch (error) {
  // Abort the transaction on error
  await session.abortTransaction();
  console.error('Transaction aborted:', error);
} finally {
  // End the session
  session.endSession();
}
```

### How do you optimize Mongoose queries for performance?

1. **Use Indexes**:
   ```javascript
   // Create indexes for frequently queried fields
   userSchema.index({ email: 1 }); // Single field index
   userSchema.index({ firstName: 1, lastName: 1 }); // Compound index
   ```

2. **Use Lean Queries** for read-only operations:
   ```javascript
   // Returns plain JavaScript objects instead of Mongoose documents
   const users = await User.find().lean();
   ```

3. **Select Only Required Fields**:
   ```javascript
   // Only retrieve the fields you need
   const users = await User.find({}, 'name email');
   ```

4. **Use Pagination**:
   ```javascript
   const page = 2;
   const limit = 10;
   const users = await User.find()
     .skip((page - 1) * limit)
     .limit(limit);
   ```

5. **Use explain() to Analyze Queries**:
   ```javascript
   const result = await User.find({ age: { $gte: 18 } }).explain('executionStats');
   console.log(result);
   ```

6. **Avoid Deep Population**:
   ```javascript
   // Instead of deep population, use multiple targeted queries
   const user = await User.findById(id);
   const posts = await Post.find({ author: id });
   const postIds = posts.map(post => post._id);
   const comments = await Comment.find({ post: { $in: postIds } })
     .populate('author');
   ```

### What are the different ways to handle schema relationships in Mongoose?

1. **References (Normalization)**:
   ```javascript
   const authorSchema = new Schema({
     name: String,
     bio: String
   });

   const bookSchema = new Schema({
     title: String,
     author: {
       type: Schema.Types.ObjectId,
       ref: 'Author'
     }
   });
   ```

2. **Embedded Documents (Denormalization)**:
   ```javascript
   const bookSchema = new Schema({
     title: String,
     author: {
       name: String,
       bio: String
     }
   });
   ```

3. **Hybrid Approach**:
   ```javascript
   const authorSchema = new Schema({
     name: String,
     bio: String
   });

   const bookSchema = new Schema({
     title: String,
     // Store the reference for full author details
     author: {
       type: Schema.Types.ObjectId,
       ref: 'Author'
     },
     // Embed frequently accessed author info
     authorSummary: {
       name: String
     }
   });
   ```

4. **Subdocument Arrays**:
   ```javascript
   const commentSchema = new Schema({
     text: String,
     user: String,
     createdAt: { type: Date, default: Date.now }
   });

   const postSchema = new Schema({
     title: String,
     content: String,
     // Array of embedded documents
     comments: [commentSchema]
   });
   ```

### How do you implement geospatial queries in Mongoose?

```javascript
// Define a schema with geospatial index
const storeSchema = new Schema({
  name: String,
  location: {
    type: {
      type: String,
      enum: ['Point'], // 'location.type' must be 'Point'
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  category: String
});

// Add a 2dsphere index for geospatial queries
storeSchema.index({ location: '2dsphere' });

const Store = mongoose.model('Store', storeSchema);

// Find stores within 5km of a specific location
const nearbyStores = await Store.find({
  location: {
    $near: {
      $geometry: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // Times Square, NY
      },
      $maxDistance: 5000 // 5km in meters
    }
  }
});

// Find stores within a specific area (polygon)
const storesInArea = await Store.find({
  location: {
    $geoWithin: {
      $geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-74.0107, 40.7136], // Battery Park
            [-73.9653, 40.7136], // East Village
            [-73.9653, 40.7469], // Midtown East
            [-74.0107, 40.7469], // Midtown West
            [-74.0107, 40.7136]  // Back to Battery Park
          ]
        ]
      }
    }
  }
});

// Using the aggregation framework for geospatial queries
const storesWithDistance = await Store.aggregate([
  {
    $geoNear: {
      near: {
        type: 'Point',
        coordinates: [-73.9857, 40.7484] // Times Square, NY
      },
      distanceField: 'distance', // Distance in meters
      maxDistance: 5000, // 5km in meters
      spherical: true
    }
  },
  { $sort: { distance: 1 } } // Sort by distance
]);
```

### How do you implement text search in Mongoose?

```javascript
// Define a schema with text index
const articleSchema = new Schema({
  title: String,
  content: String,
  tags: [String]
});

// Create a text index on title and content fields
articleSchema.index({ title: 'text', content: 'text' });

const Article = mongoose.model('Article', articleSchema);

// Basic text search
const articles = await Article.find(
  { $text: { $search: 'mongodb mongoose tutorial' } },
  { score: { $meta: 'textScore' } } // Add text score to results
).sort({ score: { $meta: 'textScore' } }); // Sort by relevance

// Text search with additional filters
const filteredArticles = await Article.find({
  $text: { $search: 'mongodb mongoose tutorial' },
  createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
});

// Text search using aggregation
const articlesByRelevance = await Article.aggregate([
  {
    $match: {
      $text: { $search: 'mongodb mongoose tutorial' }
    }
  },
  {
    $addFields: {
      relevance: { $meta: 'textScore' }
    }
  },
  {
    $match: {
      relevance: { $gt: 1.0 } // Only include highly relevant results
    }
  },
  {
    $sort: { relevance: -1 }
  }
]);
```

### How do you implement pagination in Mongoose?

```javascript
// Basic pagination
async function getPaginatedUsers(page = 1, limit = 10) {
  // Calculate skip value
  const skip = (page - 1) * limit;
  
  // Execute query with pagination
  const users = await User.find()
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 });
  
  // Get total count for pagination metadata
  const totalUsers = await User.countDocuments();
  
  // Calculate total pages
  const totalPages = Math.ceil(totalUsers / limit);
  
  return {
    users,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: totalUsers,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
}

// Advanced pagination with filters and search
async function getAdvancedPaginatedUsers(options) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    search = '',
    filters = {}
  } = options;
  
  // Build query
  const query = {};
  
  // Add search functionality
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }
  
  // Add filters
  for (const key in filters) {
    if (filters[key]) {
      query[key] = filters[key];
    }
  }
  
  // Calculate skip value
  const skip = (page - 1) * limit;
  
  // Prepare sort object
  const sort = {};
  sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
  
  // Execute query with pagination
  const users = await User.find(query)
    .skip(skip)
    .limit(limit)
    .sort(sort);
  
  // Get total count for pagination metadata
  const totalUsers = await User.countDocuments(query);
  
  // Calculate total pages
  const totalPages = Math.ceil(totalUsers / limit);
  
  return {
    users,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems: totalUsers,
      itemsPerPage: limit,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
}
```

### How do you handle errors in Mongoose?

```javascript
// Handling validation errors
try {
  const product = new Product({ name: '', price: -10 }); // Invalid data
  await product.save();
} catch (err) {
  if (err.name === 'ValidationError') {
    // Handle validation errors
    for (const field in err.errors) {
      console.log(`${field}: ${err.errors[field].message}`);
    }
  } else {
    // Handle other errors
    console.error('Error saving product:', err);
  }
}

// Handling duplicate key errors
try {
  const user = new User({ email: 'existing@example.com' }); // Email already exists
  await user.save();
} catch (err) {
  if (err.code === 11000) {
    // Handle duplicate key error
    console.log('A user with that email already exists');
  } else {
    // Handle other errors
    console.error('Error saving user:', err);
  }
}

// Handling cast errors
try {
  const user = await User.findById('invalid-id'); // Invalid ObjectId
} catch (err) {
  if (err.name === 'CastError') {
    // Handle cast error
    console.log(`Invalid ${err.path}: ${err.value}`);
  } else {
    // Handle other errors
    console.error('Error finding user:', err);
  }
}

// Global connection error handling
mongoose.connection.on('error', err => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('MongoDB connection closed due to app termination');
  process.exit(0);
});
```

### How do you handle versioning in Mongoose?

```javascript
// Using the versionKey option
const documentSchema = new Schema({
  title: String,
  content: String
}, {
  // Default is '__v'
  versionKey: 'version'
});

// Disabling versioning
const noVersionSchema = new Schema({
  title: String,
  content: String
}, {
  versionKey: false
});

// Handling version conflicts
async function updateDocumentSafely(id, update) {
  try {
    // Get the current document with its version
    const doc = await Document.findById(id);
    if (!doc) {
      throw new Error('Document not found');
    }
    
    // Perform update with version check
    const result = await Document.findOneAndUpdate(
      { _id: id, version: doc.version }, // Include version in query
      update,
      { new: true, runValidators: true }
    );
    
    if (!result) {
      throw new Error('Document was modified by another process');
    }
    
    return result;
  } catch (error) {
    console.error('Error updating document:', error);
    throw error;
  }
}
```

## Complex Query Questions

### How would you find users who have made purchases in the last 7 days and calculate their total purchase amount?

```javascript
const recentCustomers = await User.aggregate([
  // Lookup orders collection
  {
    $lookup: {
      from: 'orders',
      localField: '_id',
      foreignField: 'user',
      as: 'orders'
    }
  },
  
  // Filter users with orders in the last 7 days
  {
    $match: {
      'orders.orderDate': {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    }
  },
  
  // Add fields for order metrics
  {
    $addFields: {
      recentOrders: {
        $filter: {
          input: '$orders',
          as: 'order',
          cond: {
            $gte: ['$$order.orderDate', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)]
          }
        }
      }
    }
  },
  
  // Calculate total purchase amount and order count
  {
    $addFields: {
      totalPurchaseAmount: { $sum: '$recentOrders.totalAmount' },
      orderCount: { $size: '$recentOrders' },
      averageOrderValue: {
        $cond: [
          { $eq: [{ $size: '$recentOrders' }, 0] },
          0,
          { $divide: [{ $sum: '$recentOrders.totalAmount' }, { $size: '$recentOrders' }] }
        ]
      }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      email: 1,
      totalPurchaseAmount: 1,
      orderCount: 1,
      averageOrderValue: 1,
      orders: 0 // Remove the full orders array
    }
  },
  
  // Sort by total purchase amount in descending order
  { $sort: { totalPurchaseAmount: -1 } }
]);
```

### How would you find low-stock, high-demand products?

```javascript
const lowStockHighDemand = await Product.aggregate([
  // Match products with low stock
  {
    $match: {
      stockQuantity: { $lt: 10 }
    }
  },
  
  // Lookup orders collection
  {
    $lookup: {
      from: 'orders',
      let: { productId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                // Match orders containing this product
                { $in: ['$$productId', '$items.product'] },
                // Match orders from the last week
                { $gte: ['$orderDate', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        },
        // Unwind items array to get individual product entries
        { $unwind: '$items' },
        // Match only items for this product
        {
          $match: {
            $expr: { $eq: ['$items.product', '$$productId'] }
          }
        },
        // Project only needed fields
        {
          $project: {
            _id: 1,
            orderDate: 1,
            quantity: '$items.quantity'
          }
        }
      ],
      as: 'recentOrders'
    }
  },
  
  // Calculate order metrics
  {
    $addFields: {
      orderCount: { $size: '$recentOrders' },
      totalOrderedQuantity: { $sum: '$recentOrders.quantity' }
    }
  },
  
  // Filter products with high demand
  {
    $match: {
      orderCount: { $gt: 5 }
    }
  },
  
  // Project only needed fields
  {
    $project: {
      _id: 1,
      name: 1,
      category: 1,
      price: 1,
      stockQuantity: 1,
      orderCount: 1,
      totalOrderedQuantity: 1,
      // Calculate how many days until stock runs out based on current demand
      estimatedDaysUntilStockout: {
        $cond: [
          { $eq: ['$totalOrderedQuantity', 0] },
          null, // Avoid division by zero
          {
            $ceil: {
              $divide: [
                '$stockQuantity',
                { $divide: ['$totalOrderedQuantity', 7] } // Daily demand rate
              ]
            }
          }
        ]
      }
    }
  },
  
  // Sort by estimated days until stockout (ascending)
  { $sort: { estimatedDaysUntilStockout: 1 } }
]);
```

### How would you identify the most active social media users?

```javascript
const mostActiveUsers = await User.aggregate([
  // Match only active users
  {
    $match: {
      isActive: true,
      lastLoginDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    }
  },
  
  // Lookup posts, comments, and likes collections
  {
    $lookup: {
      from: 'posts',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$author', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentPosts'
    }
  },
  {
    $lookup: {
      from: 'comments',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$author', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentComments'
    }
  },
  {
    $lookup: {
      from: 'likes',
      let: { userId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ['$user', '$$userId'] },
                { $gte: ['$createdAt', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] }
              ]
            }
          }
        }
      ],
      as: 'recentLikes'
    }
  },
  
  // Calculate activity metrics
  {
    $addFields: {
      postCount: { $size: '$recentPosts' },
      commentCount: { $size: '$recentComments' },
      likeCount: { $size: '$recentLikes' },
      // Calculate activity score with weighted values
      activityScore: {
        $add: [
          { $multiply: [{ $size: '$recentPosts' }, 5] },     // Each post is worth 5 points
          { $multiply: [{ $size: '$recentComments' }, 2] },  // Each comment is worth 2 points
          { $size: '$recentLikes' }                          // Each like is worth 1 point
        ]
      }
    }
  },
  
  // Sort by activity score in descending order
  { $sort: { activityScore: -1 } },
  
  // Limit to top 100 most active users
  { $limit: 100 }
]);
```

### How would you implement a product recommendation system?

```javascript
// Get product recommendations for a specific user
async function getProductRecommendations(userId) {
  // Step 1: Find the user's purchase history
  const user = await User.findById(userId).populate({
    path: 'orders',
    populate: {
      path: 'items.product',
      select: 'category tags'
    }
  });
  
  if (!user || !user.orders || user.orders.length === 0) {
    return []; // No purchase history to base recommendations on
  }
  
  // Step 2: Extract categories and tags from purchased products
  const purchasedProductIds = [];
  const categories = new Set();
  const tags = new Set();
  
  user.orders.forEach(order => {
    order.items.forEach(item => {
      if (item.product) {
        purchasedProductIds.push(item.product._id);
        
        if (item.product.category) {
          categories.add(item.product.category);
        }
        
        if (item.product.tags && Array.isArray(item.product.tags)) {
          item.product.tags.forEach(tag => tags.add(tag));
        }
      }
    });
  });
  
  // Step 3: Find similar products using aggregation
  const recommendations = await Product.aggregate([
    // Match products in the same categories or with the same tags
    {
      $match: {
        $and: [
          // Exclude already purchased products
          { _id: { $nin: purchasedProductIds } },
          // Include products with matching categories or tags
          {
            $or: [
              { category: { $in: Array.from(categories) } },
              { tags: { $in: Array.from(tags) } }
            ]
          }
        ]
      }
    },
    
    // Add a relevance score based on category and tag matches
    {
      $addFields: {
        categoryMatch: {
          $cond: [
            { $in: ['$category', Array.from(categories)] },
            1,
            0
          ]
        },
        tagMatches: {
          $size: {
            $filter: {
              input: '$tags',
              as: 'tag',
              cond: { $in: ['$$tag', Array.from(tags)] }
            }
          }
        }
      }
    },
    
    // Calculate overall relevance score
    {
      $addFields: {
        relevanceScore: {
          $add: [
            { $multiply: ['$categoryMatch', 3] }, // Category match is worth 3 points
            '$tagMatches'                         // Each tag match is worth 1 point
          ]
        }
      }
    },
    
    // Filter out products with no relevance
    {
      $match: {
        relevanceScore: { $gt: 0 }
      }
    },
    
    // Sort by recommendation score in descending order
    { $sort: { relevanceScore: -1 } },
    
    // Limit to top 10 recommendations
    { $limit: 10 }
  ]);
  
  return recommendations;
}
```