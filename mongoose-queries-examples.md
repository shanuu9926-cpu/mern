# Mongoose Queries and Examples

This file contains practical Mongoose query examples for reference.

## Basic Queries

### Creating Documents

```javascript
// Using Model constructor and save()
const user = new User({
  name: 'John Doe',
  email: 'john@example.com',
  age: 30
});

const savedUser = await user.save();

// Using Model.create()
const user = await User.create({
  name: 'Jane Smith',
  email: 'jane@example.com',
  age: 25
});

// Using Model.insertMany() for multiple documents
const users = await User.insertMany([
  { name: 'Alice', email: 'alice@example.com', age: 28 },
  { name: 'Bob', email: 'bob@example.com', age: 32 }
]);
```

### Finding Documents

```javascript
// Find all documents in a collection
const users = await User.find();

// Find documents that match specific criteria
const adultUsers = await User.find({ age: { $gte: 18 } });

// Find a single document
const user = await User.findOne({ email: 'john@example.com' });

// Find a document by its ID
const user = await User.findById('60a1e7f32d1b8c2d9c5e7e1a');

// Find with projection (selecting specific fields)
const users = await User.find({}, 'name email -_id'); // Include name and email, exclude _id

// Find with sorting
const users = await User.find().sort({ age: -1 }); // Sort by age in descending order

// Find with pagination
const page = 2;
const limit = 10;
const users = await User.find()
  .skip((page - 1) * limit)
  .limit(limit);
```

### Updating Documents

```javascript
// Update a single document
const updatedUser = await User.updateOne(
  { email: 'john@example.com' },
  { $set: { age: 31 } }
);

// Update multiple documents
const result = await User.updateMany(
  { age: { $lt: 18 } },
  { $set: { isMinor: true } }
);

// Find a document and update it
const user = await User.findOneAndUpdate(
  { email: 'john@example.com' },
  { $set: { age: 32 } },
  { new: true } // Return the updated document
);

// Find a document by ID and update it
const user = await User.findByIdAndUpdate(
  '60a1e7f32d1b8c2d9c5e7e1a',
  { $set: { age: 33 } },
  { new: true, runValidators: true } // Return updated doc and run validators
);
```

### Deleting Documents

```javascript
// Delete a single document
const result = await User.deleteOne({ email: 'john@example.com' });

// Delete multiple documents
const result = await User.deleteMany({ age: { $lt: 18 } });

// Find a document and delete it
const user = await User.findOneAndDelete({ email: 'john@example.com' });

// Find a document by ID and delete it
const user = await User.findByIdAndDelete('60a1e7f32d1b8c2d9c5e7e1a');
```

## Intermediate Queries

### Population (References)

```javascript
// Basic population
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a').populate('author');
console.log(book.author.name);

// Populate multiple paths
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author')
  .populate('categories');

// Populate with field selection
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate('author', 'name -_id'); // Include name, exclude _id

// Populate with query conditions
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'categories',
    match: { name: { $in: ['Fiction', 'Fantasy'] } }
  });

// Nested population
const book = await Book.findById('60a1e7f32d1b8c2d9c5e7e1a')
  .populate({
    path: 'author',
    populate: {
      path: 'publisher',
      select: 'name country'
    }
  });
```

### Validation

```javascript
// Schema with validation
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
  }
});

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
  }
}
```

### Middleware (Hooks)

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

## Advanced Queries

### Aggregation Framework

```javascript
// Basic aggregation pipeline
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
```

### Lookup (Joins)

```javascript
// Finding users with their posts and comments count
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

### Transactions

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

### Geospatial Queries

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
```

### Text Search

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
```

## Complex Query Examples

### User Engagement Analysis

```javascript
const userEngagement = await User.aggregate([
  // Match active users
  { $match: { isActive: true } },
  
  // Lookup posts, comments, and likes collections
  {
    $lookup: {
      from: 'posts',
      localField: '_id',
      foreignField: 'author',
      as: 'posts'
    }
  },
  {
    $lookup: {
      from: 'comments',
      localField: '_id',
      foreignField: 'author',
      as: 'comments'
    }
  },
  {
    $lookup: {
      from: 'likes',
      localField: '_id',
      foreignField: 'user',
      as: 'likes'
    }
  },
  
  // Add fields for metrics
  {
    $addFields: {
      postCount: { $size: '$posts' },
      commentCount: { $size: '$comments' },
      likeCount: { $size: '$likes' },
      // Calculate engagement score
      engagementScore: {
        $add: [
          { $multiply: [{ $size: '$posts' }, 10] }, // Each post is worth 10 points
          { $multiply: [{ $size: '$comments' }, 5] }, // Each comment is worth 5 points
          { $size: '$likes' } // Each like is worth 1 point
        ]
      },
      // Calculate last activity date
      lastActivityDate: {
        $max: [
          { $max: '$posts.createdAt' },
          { $max: '$comments.createdAt' },
          { $max: '$likes.createdAt' }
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
      postCount: 1,
      commentCount: 1,
      likeCount: 1,
      engagementScore: 1,
      lastActivityDate: 1,
      daysSinceLastActivity: {
        $ceil: {
          $divide: [
            { $subtract: [new Date(), '$lastActivityDate'] },
            1000 * 60 * 60 * 24 // Convert milliseconds to days
          ]
        }
      }
    }
  },
  
  // Sort by engagement score in descending order
  { $sort: { engagementScore: -1 } }
]);
```

### Product Recommendations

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

### Low Stock High Demand Products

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
      orderCount: { $gt: 50 }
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

### Most Active Users in Social Media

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

## Performance Optimization Queries

```javascript
// Create indexes for frequently queried fields
userSchema.index({ email: 1 }); // Single field index
userSchema.index({ firstName: 1, lastName: 1 }); // Compound index

// Use lean queries for read-only operations
const users = await User.find().lean(); // Returns plain JavaScript objects

// Select only required fields
const users = await User.find({}, 'name email'); // Only select name and email

// Use explain() to analyze query performance
const result = await User.find({ age: { $gte: 18 } }).explain('executionStats');
console.log(result);

// Use multiple targeted queries instead of deep population
const user = await User.findById(id);
const posts = await Post.find({ author: id });
const postIds = posts.map(post => post._id);
const comments = await Comment.find({ post: { $in: postIds } })
  .populate('author');
```