/**
 * Day 9 Exercises: Advanced MongoDB and Mongoose
 * 
 * This file contains exercises to practice advanced MongoDB and Mongoose concepts
 * including middleware, plugins, indexing, aggregation, performance optimization,
 * and more.
 */

const mongoose = require('mongoose');
const { Schema } = mongoose;
const crypto = require('crypto');
const NodeCache = require('node-cache');

// In-memory cache for Exercise 3
const cache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// Connection URL - replace with your MongoDB connection string if needed
const url = 'mongodb://localhost:27017/advanced_mongoose_exercises';

/**
 * Exercise 1: Advanced Mongoose Middleware and Plugins
 * 
 * In this exercise, you'll implement various Mongoose middleware (pre/post hooks)
 * and create reusable plugins.
 */

// 1.1: Create a schema with multiple middleware hooks
const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters']
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: props => `${props.value} is not a valid email address!`
    }
  },
  password: {
    type: String,
    required: true,
    minlength: [8, 'Password must be at least 8 characters']
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'editor'],
    default: 'user'
  },
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  loginAttempts: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// TODO: Implement pre-save middleware to hash password
userSchema.pre('save', function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) return next();
  
  // Hash the password using crypto
  const salt = crypto.randomBytes(16).toString('hex');
  this.password = crypto
    .pbkdf2Sync(this.password, salt, 1000, 64, 'sha512')
    .toString('hex') + ':' + salt;
  
  next();
});

// TODO: Implement pre-update middleware to update the updatedAt timestamp
userSchema.pre(['updateOne', 'findOneAndUpdate'], function(next) {
  this.set({ updatedAt: new Date() });
  next();
});

// TODO: Implement post-save middleware for audit logging
userSchema.post('save', function(doc) {
  console.log(`Audit: User ${doc.username} (${doc._id}) was saved at ${new Date()}`);
});

// TODO: Implement post-findOne middleware to update lastLogin
userSchema.post('findOne', function(doc) {
  if (doc) {
    // Update lastLogin without triggering hooks
    doc.constructor.updateOne(
      { _id: doc._id },
      { $set: { lastLogin: new Date() } }
    ).exec();
  }
});

// 1.2: Create a custom plugin for pagination
function paginationPlugin(schema) {
  // TODO: Implement a pagination plugin that adds a static method to the schema
  schema.statics.paginate = async function(query = {}, options = {}) {
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;
    const sort = options.sort || { createdAt: -1 };
    
    const countPromise = this.countDocuments(query).exec();
    const docsPromise = this.find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();
    
    const [totalDocs, docs] = await Promise.all([countPromise, docsPromise]);
    
    const totalPages = Math.ceil(totalDocs / limit);
    
    return {
      docs,
      totalDocs,
      totalPages,
      currentPage: page,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    };
  };
};

// 1.3: Create a plugin for soft delete functionality
function softDeletePlugin(schema) {
  // TODO: Implement a soft delete plugin that adds isDeleted field and query helpers
  schema.add({
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    }
  });
  
  // Add query helper to exclude deleted documents
  schema.query.notDeleted = function() {
    return this.where({ isDeleted: false });
  };
  
  // Add static methods for soft delete operations
  schema.statics.softDelete = function(id) {
    return this.updateOne(
      { _id: id },
      { 
        $set: { 
          isDeleted: true,
          deletedAt: new Date()
        } 
      }
    );
  };
  
  schema.statics.restore = function(id) {
    return this.updateOne(
      { _id: id },
      { 
        $set: { 
          isDeleted: false,
          deletedAt: null
        } 
      }
    );
  };
  
  // Add pre-find hooks to exclude deleted documents by default
  schema.pre(['find', 'findOne', 'findOneAndUpdate', 'count', 'countDocuments'], function() {
    // Only apply this if the query doesn't already have isDeleted specified
    if (this._conditions.isDeleted === undefined) {
      this.where({ isDeleted: false });
    }
  });
}

// Apply plugins to the schema
userSchema.plugin(paginationPlugin);
userSchema.plugin(softDeletePlugin);

// 1.4: Add instance methods and query helpers
userSchema.methods.comparePassword = function(candidatePassword) {
  // TODO: Implement password comparison method
  const [hashedPassword, salt] = this.password.split(':');
  const candidateHash = crypto
    .pbkdf2Sync(candidatePassword, salt, 1000, 64, 'sha512')
    .toString('hex');
  
  return hashedPassword === candidateHash;
};

userSchema.methods.incrementLoginAttempts = function() {
  return this.constructor.updateOne(
    { _id: this._id },
    { $inc: { loginAttempts: 1 } }
  );
};

userSchema.statics.findByRole = function(role) {
  return this.find({ role }).notDeleted();
};

userSchema.query.active = function() {
  return this.where({ isActive: true });
};

// Create the User model
const User = mongoose.model('User', userSchema);

/**
 * Exercise 2: Advanced Indexing and Query Optimization
 * 
 * In this exercise, you'll implement advanced indexing strategies and optimize queries.
 */

// 2.1: Create a product schema with appropriate indexes
const productSchema = new Schema({
  name: {
    type: String,
    required: true,
    index: true
  },
  description: String,
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    index: true
  },
  tags: [{
    type: String,
    index: true
  }],
  inStock: {
    type: Boolean,
    default: true,
    index: true
  },
  quantity: {
    type: Number,
    default: 0,
    min: 0
  },
  ratings: [{
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    value: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// TODO: Create compound indexes for common query patterns
productSchema.index({ category: 1, price: 1 }); // For filtering by category and sorting by price
productSchema.index({ name: 'text', description: 'text' }); // For text search

// TODO: Add a virtual for average rating
productSchema.virtual('averageRating').get(function() {
  if (this.ratings.length === 0) return 0;
  
  const sum = this.ratings.reduce((total, rating) => total + rating.value, 0);
  return (sum / this.ratings.length).toFixed(1);
});

// Apply plugins
productSchema.plugin(paginationPlugin);
productSchema.plugin(softDeletePlugin);

// Create the Product model
const Product = mongoose.model('Product', productSchema);

/**
 * Exercise 3: Implementing Caching Strategies
 * 
 * In this exercise, you'll implement in-memory caching for expensive operations.
 */

// 3.1: Create a caching middleware for expensive queries
async function findProductsWithCache(query, options = {}) {
  // TODO: Implement caching for product queries
  const cacheKey = `products_${JSON.stringify(query)}_${JSON.stringify(options)}`;
  
  // Check if data exists in cache
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log('Cache hit for:', cacheKey);
    return cachedData;
  }
  
  console.log('Cache miss for:', cacheKey);
  
  // If not in cache, fetch from database
  const products = await Product.paginate(query, options);
  
  // Store in cache
  cache.set(cacheKey, products);
  
  return products;
}

// 3.2: Implement cache invalidation
function invalidateProductCache() {
  // TODO: Implement cache invalidation logic
  const keys = cache.keys();
  const productKeys = keys.filter(key => key.startsWith('products_'));
  
  if (productKeys.length > 0) {
    console.log(`Invalidating ${productKeys.length} product cache entries`);
    productKeys.forEach(key => cache.del(key));
    return true;
  }
  
  return false;
}

// Add middleware to invalidate cache on product changes
productSchema.post(['save', 'updateOne', 'findOneAndUpdate', 'remove'], function() {
  invalidateProductCache();
});

/**
 * Exercise 4: Advanced Aggregation Framework
 * 
 * In this exercise, you'll implement complex aggregation pipelines.
 */

// 4.1: Create an order schema for aggregation exercises
const orderSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: String,
    price: Number,
    quantity: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'debit_card', 'paypal', 'bank_transfer'],
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// Apply plugins
orderSchema.plugin(paginationPlugin);

// Create the Order model
const Order = mongoose.model('Order', orderSchema);

// 4.2: Implement aggregation pipelines
async function getSalesAnalytics() {
  // TODO: Implement an aggregation pipeline for sales analytics
  return Order.aggregate([
    // Match only completed orders
    { $match: { status: { $in: ['shipped', 'delivered'] } } },
    
    // Unwind the items array
    { $unwind: '$items' },
    
    // Group by product and calculate metrics
    { $group: {
      _id: '$items.product',
      totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      totalQuantity: { $sum: '$items.quantity' },
      orderCount: { $sum: 1 },
      averageOrderValue: { $avg: { $multiply: ['$items.price', '$items.quantity'] } }
    }},
    
    // Lookup product details
    { $lookup: {
      from: 'products',
      localField: '_id',
      foreignField: '_id',
      as: 'productDetails'
    }},
    
    // Unwind the productDetails array
    { $unwind: '$productDetails' },
    
    // Project the final result
    { $project: {
      product: '$productDetails.name',
      category: '$productDetails.category',
      totalSales: 1,
      totalQuantity: 1,
      orderCount: 1,
      averageOrderValue: 1
    }},
    
    // Sort by total sales in descending order
    { $sort: { totalSales: -1 } }
  ]);
}

async function getCustomerSegmentation() {
  // TODO: Implement an aggregation pipeline for customer segmentation
  return Order.aggregate([
    // Lookup user details
    { $lookup: {
      from: 'users',
      localField: 'user',
      foreignField: '_id',
      as: 'userDetails'
    }},
    
    // Unwind the userDetails array
    { $unwind: '$userDetails' },
    
    // Group by user
    { $group: {
      _id: '$user',
      username: { $first: '$userDetails.username' },
      email: { $first: '$userDetails.email' },
      totalSpent: { $sum: '$totalAmount' },
      orderCount: { $sum: 1 },
      averageOrderValue: { $avg: '$totalAmount' },
      lastOrderDate: { $max: '$createdAt' }
    }},
    
    // Add customer segment based on spending
    { $addFields: {
      segment: {
        $switch: {
          branches: [
            { case: { $gte: ['$totalSpent', 1000] }, then: 'VIP' },
            { case: { $gte: ['$totalSpent', 500] }, then: 'Gold' },
            { case: { $gte: ['$totalSpent', 100] }, then: 'Silver' }
          ],
          default: 'Bronze'
        }
      },
      daysSinceLastOrder: {
        $divide: [
          { $subtract: [new Date(), '$lastOrderDate'] },
          1000 * 60 * 60 * 24 // Convert milliseconds to days
        ]
      }
    }},
    
    // Project the final result
    { $project: {
      username: 1,
      email: 1,
      totalSpent: 1,
      orderCount: 1,
      averageOrderValue: 1,
      lastOrderDate: 1,
      segment: 1,
      daysSinceLastOrder: 1
    }},
    
    // Sort by total spent in descending order
    { $sort: { totalSpent: -1 } }
  ]);
}

/**
 * Exercise 5: Transactions and Change Streams
 * 
 * In this exercise, you'll implement MongoDB transactions and change streams.
 */

// 5.1: Implement a function that uses transactions
async function createOrderWithTransaction(orderData) {
  // TODO: Implement a transaction for creating an order and updating product inventory
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    // Create the order
    const order = new Order(orderData);
    await order.save({ session });
    
    // Update product inventory for each item
    for (const item of orderData.items) {
      const result = await Product.updateOne(
        { _id: item.product, quantity: { $gte: item.quantity } },
        { $inc: { quantity: -item.quantity } },
        { session }
      );
      
      // If the product doesn't have enough inventory, throw an error
      if (result.modifiedCount === 0) {
        throw new Error(`Not enough inventory for product ${item.product}`);
      }
    }
    
    // Commit the transaction
    await session.commitTransaction();
    session.endSession();
    
    return order;
  } catch (error) {
    // Abort the transaction on error
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
}

// 5.2: Implement a change stream listener
function setupChangeStreams() {
  // TODO: Implement change stream listeners for products and orders
  
  // Watch for product changes
  const productChangeStream = Product.watch();
  productChangeStream.on('change', change => {
    console.log('Product change detected:', change.operationType);
    
    // Handle different types of changes
    switch (change.operationType) {
      case 'insert':
        console.log('New product added:', change.fullDocument.name);
        break;
      case 'update':
        console.log('Product updated:', change.documentKey._id);
        // Invalidate cache for this product
        invalidateProductCache();
        break;
      case 'delete':
        console.log('Product deleted:', change.documentKey._id);
        // Invalidate cache
        invalidateProductCache();
        break;
    }
  });
  
  // Watch for order status changes
  const orderChangeStream = Order.watch([
    { $match: { 'updateDescription.updatedFields.status': { $exists: true } } }
  ]);
  
  orderChangeStream.on('change', change => {
    if (change.operationType === 'update') {
      const orderId = change.documentKey._id;
      const newStatus = change.updateDescription.updatedFields.status;
      
      console.log(`Order ${orderId} status changed to: ${newStatus}`);
      
      // Here you could trigger notifications or other business logic
      // based on order status changes
    }
  });
  
  return {
    productChangeStream,
    orderChangeStream,
    close: () => {
      productChangeStream.close();
      orderChangeStream.close();
      console.log('Change streams closed');
    }
  };
}

/**
 * Run the exercises
 */
async function runAdvancedMongooseExercises() {
  try {
    // Connect to MongoDB
    await mongoose.connect(url, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
    
    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    
    // Exercise 1: Create users with middleware and plugins
    console.log('\nExercise 1: Testing middleware and plugins');
    const admin = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'securepassword123',
      role: 'admin'
    });
    
    await admin.save();
    console.log('Admin user created:', admin.username);
    
    // Test password comparison
    const passwordMatch = admin.comparePassword('securepassword123');
    console.log('Password match:', passwordMatch);
    
    // Test pagination plugin
    for (let i = 0; i < 15; i++) {
      await new User({
        username: `user${i}`,
        email: `user${i}@example.com`,
        password: 'password123',
        role: 'user'
      }).save();
    }
    
    const paginatedUsers = await User.paginate({}, { page: 1, limit: 5 });
    console.log(`Paginated users: ${paginatedUsers.docs.length} of ${paginatedUsers.totalDocs}`);
    console.log(`Total pages: ${paginatedUsers.totalPages}`);
    
    // Test soft delete plugin
    await User.softDelete(admin._id);
    const deletedAdmin = await User.findById(admin._id);
    console.log('Admin after soft delete:', deletedAdmin ? 'Not found (as expected)' : 'Found (unexpected)');
    
    const deletedAdminWithDeleted = await User.findById(admin._id).where({ isDeleted: true });
    console.log('Admin with isDeleted=true:', deletedAdminWithDeleted ? 'Found (as expected)' : 'Not found (unexpected)');
    
    // Exercise 2: Create products with indexes
    console.log('\nExercise 2: Testing indexing and query optimization');
    const products = [
      {
        name: 'Smartphone',
        description: 'Latest model with advanced features',
        price: 699.99,
        category: 'Electronics',
        tags: ['tech', 'mobile', 'smartphone'],
        quantity: 50
      },
      {
        name: 'Laptop',
        description: 'High-performance laptop for professionals',
        price: 1299.99,
        category: 'Electronics',
        tags: ['tech', 'computer', 'laptop'],
        quantity: 30
      },
      {
        name: 'Headphones',
        description: 'Noise-cancelling wireless headphones',
        price: 199.99,
        category: 'Electronics',
        tags: ['audio', 'wireless', 'headphones'],
        quantity: 100
      },
      {
        name: 'Coffee Maker',
        description: 'Automatic coffee maker with timer',
        price: 89.99,
        category: 'Kitchen',
        tags: ['appliance', 'coffee', 'kitchen'],
        quantity: 25
      },
      {
        name: 'Running Shoes',
        description: 'Lightweight running shoes for athletes',
        price: 129.99,
        category: 'Footwear',
        tags: ['sports', 'running', 'shoes'],
        quantity: 75
      }
    ];
    
    await Product.insertMany(products);
    console.log(`${products.length} products created`);
    
    // Test indexes with explain
    const queryExplain = await Product.find({ category: 'Electronics' })
      .sort({ price: -1 })
      .explain('executionStats');
    
    console.log('Query execution stats:');
    console.log(`- Execution time: ${queryExplain.executionStats.executionTimeMillis}ms`);
    console.log(`- Documents examined: ${queryExplain.executionStats.totalDocsExamined}`);
    console.log(`- Index used: ${queryExplain.queryPlanner.winningPlan.inputStage.indexName || 'None'}`);
    
    // Test text search
    const searchResults = await Product.find(
      { $text: { $search: 'wireless headphones' } },
      { score: { $meta: 'textScore' } }
    ).sort({ score: { $meta: 'textScore' } });
    
    console.log(`Text search results: ${searchResults.length} products found`);
    searchResults.forEach(product => {
      console.log(`- ${product.name}: ${product.description}`);
    });
    
    // Exercise 3: Test caching
    console.log('\nExercise 3: Testing caching strategies');
    
    console.log('First query (cache miss):');
    const firstQuery = await findProductsWithCache({ category: 'Electronics' });
    console.log(`Found ${firstQuery.docs.length} electronics products`);
    
    console.log('\nSecond query (should be cache hit):');
    const secondQuery = await findProductsWithCache({ category: 'Electronics' });
    console.log(`Found ${secondQuery.docs.length} electronics products`);
    
    // Update a product to invalidate cache
    await Product.findOneAndUpdate(
      { name: 'Smartphone' },
      { price: 649.99 }
    );
    
    console.log('\nThird query after update (should be cache miss):');
    const thirdQuery = await findProductsWithCache({ category: 'Electronics' });
    console.log(`Found ${thirdQuery.docs.length} electronics products`);
    
    // Exercise 4: Create orders and run aggregations
    console.log('\nExercise 4: Testing aggregation framework');
    
    // Create some orders
    const user = await User.findOne({ role: 'user' });
    
    const orders = [
      {
        user: user._id,
        items: [
          {
            product: (await Product.findOne({ name: 'Smartphone' }))._id,
            name: 'Smartphone',
            price: 649.99,
            quantity: 1
          },
          {
            product: (await Product.findOne({ name: 'Headphones' }))._id,
            name: 'Headphones',
            price: 199.99,
            quantity: 1
          }
        ],
        totalAmount: 849.98,
        status: 'delivered',
        shippingAddress: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zipCode: '12345',
          country: 'USA'
        },
        paymentMethod: 'credit_card'
      },
      {
        user: user._id,
        items: [
          {
            product: (await Product.findOne({ name: 'Laptop' }))._id,
            name: 'Laptop',
            price: 1299.99,
            quantity: 1
          }
        ],
        totalAmount: 1299.99,
        status: 'shipped',
        shippingAddress: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zipCode: '12345',
          country: 'USA'
        },
        paymentMethod: 'paypal'
      },
      {
        user: user._id,
        items: [
          {
            product: (await Product.findOne({ name: 'Coffee Maker' }))._id,
            name: 'Coffee Maker',
            price: 89.99,
            quantity: 1
          },
          {
            product: (await Product.findOne({ name: 'Running Shoes' }))._id,
            name: 'Running Shoes',
            price: 129.99,
            quantity: 1
          }
        ],
        totalAmount: 219.98,
        status: 'delivered',
        shippingAddress: {
          street: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zipCode: '12345',
          country: 'USA'
        },
        paymentMethod: 'debit_card'
      }
    ];
    
    await Order.insertMany(orders);
    console.log(`${orders.length} orders created`);
    
    // Run sales analytics aggregation
    const salesAnalytics = await getSalesAnalytics();
    console.log('Sales analytics:');
    salesAnalytics.forEach(item => {
      console.log(`- ${item.product} (${item.category}):`);
      console.log(`  Total Sales: $${item.totalSales.toFixed(2)}`);
      console.log(`  Total Quantity: ${item.totalQuantity}`);
      console.log(`  Order Count: ${item.orderCount}`);
      console.log(`  Average Order Value: $${item.averageOrderValue.toFixed(2)}`);
    });
    
    // Run customer segmentation aggregation
    const customerSegmentation = await getCustomerSegmentation();
    console.log('\nCustomer segmentation:');
    customerSegmentation.forEach(customer => {
      console.log(`- ${customer.username} (${customer.email}):`);
      console.log(`  Segment: ${customer.segment}`);
      console.log(`  Total Spent: $${customer.totalSpent.toFixed(2)}`);
      console.log(`  Order Count: ${customer.orderCount}`);
      console.log(`  Average Order Value: $${customer.averageOrderValue.toFixed(2)}`);
      console.log(`  Days Since Last Order: ${Math.round(customer.daysSinceLastOrder)}`);
    });
    
    // Exercise 5: Test transactions and change streams
    console.log('\nExercise 5: Testing transactions and change streams');
    
    // Set up change streams
    const changeStreams = setupChangeStreams();
    console.log('Change streams set up');
    
    // Create an order with transaction
    try {
      const newOrderData = {
        user: user._id,
        items: [
          {
            product: (await Product.findOne({ name: 'Headphones' }))._id,
            name: 'Headphones',
            price: 199.99,
            quantity: 2
          }
        ],
        totalAmount: 399.98,
        status: 'pending',
        shippingAddress: {
          street: '456 Oak Ave',
          city: 'Othertown',
          state: 'NY',
          zipCode: '67890',
          country: 'USA'
        },
        paymentMethod: 'credit_card'
      };
      
      const newOrder = await createOrderWithTransaction(newOrderData);
      console.log('Order created with transaction:', newOrder._id);
      
      // Check updated inventory
      const updatedProduct = await Product.findOne({ name: 'Headphones' });
      console.log(`Updated Headphones inventory: ${updatedProduct.quantity}`);
      
      // Update order status to trigger change stream
      await Order.updateOne(
        { _id: newOrder._id },
        { status: 'processing' }
      );
      
      // Wait a moment for change stream to process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Close change streams
      changeStreams.close();
      
    } catch (error) {
      console.error('Transaction error:', error.message);
    }
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    // Close the connection
    await mongoose.connection.close();
    console.log('\nConnection closed');
  }
}

// Uncomment to run the exercises
// runAdvancedMongooseExercises();

module.exports = {
  User,
  Product,
  Order,
  paginationPlugin,
  softDeletePlugin,
  findProductsWithCache,
  invalidateProductCache,
  getSalesAnalytics,
  getCustomerSegmentation,
  createOrderWithTransaction,
  setupChangeStreams,
  runAdvancedMongooseExercises
};