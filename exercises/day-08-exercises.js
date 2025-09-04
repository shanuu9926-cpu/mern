// Day 8 Exercises: MongoDB and Mongoose ODM

// ========================================================
// Exercise 1: Basic MongoDB Operations with Native Driver
// ========================================================
/*
  Create a simple Node.js application that performs CRUD operations on a MongoDB database
  using the native MongoDB driver.
  
  Tasks:
  1. Connect to a MongoDB database
  2. Create a collection and insert documents
  3. Query documents with various filters
  4. Update documents
  5. Delete documents
  6. Perform a simple aggregation
*/

// Install the MongoDB driver: npm install mongodb
const { MongoClient, ObjectId } = require('mongodb');

// Connection URL and database name
const url = 'mongodb://localhost:27017';
const dbName = 'exercise_db';

// Create a new MongoClient
const client = new MongoClient(url, { useUnifiedTopology: true });

async function runMongoDbExercise() {
  try {
    // Connect to the MongoDB server
    await client.connect();
    console.log('Connected to MongoDB server');
    
    // Get the database and collection
    const db = client.db(dbName);
    const collection = db.collection('products');
    
    // Clear any existing data
    await collection.deleteMany({});
    console.log('Collection cleared');
    
    // Create: Insert documents
    console.log('\nInserting documents...');
    const insertResult = await collection.insertMany([
      { 
        name: 'Laptop', 
        category: 'Electronics', 
        price: 1200, 
        specs: { ram: '16GB', processor: 'i7', storage: '512GB SSD' },
        inStock: true,
        tags: ['computer', 'work', 'high-performance']
      },
      { 
        name: 'Smartphone', 
        category: 'Electronics', 
        price: 800, 
        specs: { ram: '8GB', processor: 'Snapdragon', storage: '256GB' },
        inStock: true,
        tags: ['mobile', 'communication']
      },
      { 
        name: 'Headphones', 
        category: 'Accessories', 
        price: 150, 
        specs: { type: 'Over-ear', wireless: true },
        inStock: true,
        tags: ['audio', 'music']
      },
      { 
        name: 'Monitor', 
        category: 'Electronics', 
        price: 300, 
        specs: { size: '27 inch', resolution: '4K' },
        inStock: false,
        tags: ['display', 'computer']
      },
      { 
        name: 'Keyboard', 
        category: 'Accessories', 
        price: 80, 
        specs: { type: 'Mechanical', layout: 'US' },
        inStock: true,
        tags: ['input', 'computer']
      }
    ]);
    console.log(`${insertResult.insertedCount} documents were inserted`);
    
    // Read: Find all documents
    console.log('\nFinding all documents:');
    const allProducts = await collection.find().toArray();
    console.log(`Found ${allProducts.length} products`);
    allProducts.forEach(product => {
      console.log(`- ${product.name}: $${product.price}`);
    });
    
    // Read: Find documents with a filter
    console.log('\nFinding electronics products:');
    const electronics = await collection.find({ category: 'Electronics' }).toArray();
    console.log(`Found ${electronics.length} electronics products`);
    electronics.forEach(product => {
      console.log(`- ${product.name}: $${product.price}`);
    });
    
    // Read: Find documents with complex filters
    console.log('\nFinding expensive in-stock products:');
    const expensiveInStock = await collection.find({
      price: { $gt: 200 },
      inStock: true
    }).toArray();
    console.log(`Found ${expensiveInStock.length} expensive in-stock products`);
    expensiveInStock.forEach(product => {
      console.log(`- ${product.name}: $${product.price}`);
    });
    
    // Read: Find documents with projection
    console.log('\nFinding products with projection:');
    const projectedProducts = await collection.find(
      {},
      { projection: { _id: 0, name: 1, price: 1 } }
    ).toArray();
    console.log('Products (name and price only):', projectedProducts);
    
    // Update: Update a single document
    console.log('\nUpdating a document...');
    const updateResult = await collection.updateOne(
      { name: 'Laptop' },
      { 
        $set: { price: 1100, 'specs.ram': '32GB' },
        $push: { tags: 'discount' }
      }
    );
    console.log(`${updateResult.modifiedCount} document was updated`);
    
    // Read: Find the updated document
    const updatedLaptop = await collection.findOne({ name: 'Laptop' });
    console.log('Updated laptop:', updatedLaptop);
    
    // Update: Update multiple documents
    console.log('\nUpdating multiple documents...');
    const multiUpdateResult = await collection.updateMany(
      { category: 'Accessories' },
      { $mul: { price: 0.9 } } // 10% discount
    );
    console.log(`${multiUpdateResult.modifiedCount} documents were updated`);
    
    // Delete: Delete a document
    console.log('\nDeleting a document...');
    const deleteResult = await collection.deleteOne({ name: 'Monitor' });
    console.log(`${deleteResult.deletedCount} document was deleted`);
    
    // Aggregation: Calculate statistics by category
    console.log('\nRunning aggregation pipeline...');
    const aggregationResult = await collection.aggregate([
      { $group: {
        _id: '$category',
        count: { $sum: 1 },
        avgPrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' },
        totalValue: { $sum: '$price' }
      }},
      { $sort: { count: -1 } }
    ]).toArray();
    
    console.log('Category statistics:');
    aggregationResult.forEach(stat => {
      console.log(`- ${stat._id}:`);
      console.log(`  Count: ${stat.count}`);
      console.log(`  Average Price: $${stat.avgPrice.toFixed(2)}`);
      console.log(`  Price Range: $${stat.minPrice} - $${stat.maxPrice}`);
      console.log(`  Total Value: $${stat.totalValue}`);
    });
    
    // TODO: Implement your own queries and operations here
    // 1. Find products with specific tags
    // 2. Update products that are out of stock
    // 3. Create a more complex aggregation pipeline
    
  } catch (err) {
    console.error('An error occurred:', err);
  } finally {
    // Close the connection
    await client.close();
    console.log('\nConnection closed');
  }
}

// Uncomment to run the MongoDB exercise
// runMongoDbExercise();

// ========================================================
// Exercise 2: Mongoose Schema Design and CRUD Operations
// ========================================================
/*
  Create a Node.js application that uses Mongoose to model and interact with MongoDB.
  
  Tasks:
  1. Define schemas with validation, virtuals, and methods
  2. Create models and establish relationships
  3. Implement CRUD operations
  4. Use Mongoose middleware (pre/post hooks)
  5. Implement queries with population
*/

// Install Mongoose: npm install mongoose
const mongoose = require('mongoose');

// Connect to MongoDB
async function connectToMongoDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/blog_app', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
    return true;
  } catch (err) {
    console.error('Could not connect to MongoDB', err);
    return false;
  }
}

// Define schemas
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
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
});

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: String,
  slug: {
    type: String,
    lowercase: true,
    unique: true,
    trim: true
  }
});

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
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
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
  published: {
    type: Boolean,
    default: false
  },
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

// Add virtual properties
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

postSchema.virtual('commentCount').get(function() {
  return this.comments.length;
});

postSchema.virtual('excerpt').get(function() {
  return this.content.length > 150 ? 
    `${this.content.substring(0, 150)}...` : 
    this.content;
});

// Add methods
userSchema.methods.getInitials = function() {
  return this.username.charAt(0).toUpperCase();
};

postSchema.methods.addComment = async function(commentData) {
  this.comments.push(commentData);
  this.updatedAt = Date.now();
  return this.save();
};

// Add static methods
postSchema.statics.findByTag = function(tag) {
  return this.find({ tags: tag }).sort({ createdAt: -1 });
};

userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email });
};

// Add middleware (pre/post hooks)
postSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = Date.now();
  }
  next();
});

userSchema.pre('save', function(next) {
  console.log(`Saving user: ${this.username}`);
  next();
});

postSchema.post('save', function(doc) {
  console.log(`Post saved: ${doc.title}`);
});

// Create models
const User = mongoose.model('User', userSchema);
const Category = mongoose.model('Category', categorySchema);
const Post = mongoose.model('Post', postSchema);

// CRUD operations
async function createUser(userData) {
  try {
    const user = new User(userData);
    await user.save();
    console.log(`User created: ${user.username}`);
    return user;
  } catch (err) {
    console.error('Error creating user:', err.message);
    throw err;
  }
}

async function createCategory(categoryData) {
  try {
    const category = new Category(categoryData);
    await category.save();
    console.log(`Category created: ${category.name}`);
    return category;
  } catch (err) {
    console.error('Error creating category:', err.message);
    throw err;
  }
}

async function createPost(postData) {
  try {
    const post = new Post(postData);
    await post.save();
    console.log(`Post created: ${post.title}`);
    return post;
  } catch (err) {
    console.error('Error creating post:', err.message);
    throw err;
  }
}

async function findPosts(filter = {}) {
  try {
    return await Post.find(filter)
      .populate('author', 'username email -_id')
      .populate('category', 'name -_id')
      .sort({ createdAt: -1 });
  } catch (err) {
    console.error('Error finding posts:', err.message);
    throw err;
  }
}

async function updatePost(postId, updateData) {
  try {
    const post = await Post.findByIdAndUpdate(
      postId,
      updateData,
      { new: true, runValidators: true }
    );
    console.log(`Post updated: ${post.title}`);
    return post;
  } catch (err) {
    console.error('Error updating post:', err.message);
    throw err;
  }
}

async function deletePost(postId) {
  try {
    const post = await Post.findByIdAndDelete(postId);
    console.log(`Post deleted: ${post.title}`);
    return post;
  } catch (err) {
    console.error('Error deleting post:', err.message);
    throw err;
  }
}

// Example usage
async function runMongooseExercise() {
  try {
    // Connect to MongoDB
    const connected = await connectToMongoDB();
    if (!connected) return;
    
    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Post.deleteMany({});
    console.log('Collections cleared');
    
    // Create users
    const user1 = await createUser({
      username: 'johndoe',
      email: 'john@example.com',
      password: 'password123',
      bio: 'A passionate blogger'
    });
    
    const user2 = await createUser({
      username: 'janesmith',
      email: 'jane@example.com',
      password: 'password456',
      bio: 'Tech enthusiast and writer'
    });
    
    // Create categories
    const techCategory = await createCategory({
      name: 'Technology',
      description: 'Posts about technology and gadgets',
      slug: 'technology'
    });
    
    const devCategory = await createCategory({
      name: 'Development',
      description: 'Programming and software development',
      slug: 'development'
    });
    
    // Create posts
    const post1 = await createPost({
      title: 'Introduction to MongoDB',
      content: 'MongoDB is a NoSQL database that provides high performance, high availability, and easy scalability. It works on concept of collection and document.',
      author: user1._id,
      category: techCategory._id,
      tags: ['mongodb', 'database', 'nosql'],
      published: true
    });
    
    const post2 = await createPost({
      title: 'Mongoose ODM Basics',
      content: 'Mongoose provides a straight-forward, schema-based solution to model your application data. It includes built-in type casting, validation, query building, business logic hooks and more.',
      author: user2._id,
      category: devCategory._id,
      tags: ['mongoose', 'mongodb', 'nodejs'],
      published: true
    });
    
    // Add comments to posts
    await post1.addComment({
      content: 'Great introduction to MongoDB!',
      author: user2._id
    });
    
    await post2.addComment({
      content: 'This helped me understand Mongoose better.',
      author: user1._id
    });
    
    // Find posts with population
    console.log('\nAll posts:');
    const allPosts = await findPosts();
    allPosts.forEach(post => {
      console.log(`- ${post.title} by ${post.author.username}`);
      console.log(`  Category: ${post.category ? post.category.name : 'Uncategorized'}`);
      console.log(`  Comments: ${post.commentCount}`);
      console.log(`  Excerpt: ${post.excerpt}`);
    });
    
    // Find posts by tag
    console.log('\nPosts with MongoDB tag:');
    const mongodbPosts = await Post.findByTag('mongodb');
    mongodbPosts.forEach(post => {
      console.log(`- ${post.title}`);
    });
    
    // Update a post
    const updatedPost = await updatePost(post1._id, {
      title: 'Advanced MongoDB Concepts',
      content: 'This updated post covers advanced MongoDB concepts including indexing, aggregation, and transactions.',
      tags: [...post1.tags, 'advanced']
    });
    console.log('\nUpdated post:', updatedPost.title);
    
    // Delete a post
    await deletePost(post2._id);
    
    // Verify deletion
    const remainingPosts = await findPosts();
    console.log('\nRemaining posts:', remainingPosts.length);
    
    // TODO: Implement your own operations here
    // 1. Add more complex queries
    // 2. Implement user authentication
    // 3. Add more relationships between models
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
    
  } catch (err) {
    console.error('Exercise error:', err);
    await mongoose.disconnect();
  }
}

// Uncomment to run the Mongoose exercise
// runMongooseExercise();

// ========================================================
// Exercise 3: MongoDB Aggregation Framework
// ========================================================
/*
  Create a Node.js application that uses MongoDB's aggregation framework to analyze data.
  
  Tasks:
  1. Create a sample dataset
  2. Implement various aggregation pipelines
  3. Analyze the data using different aggregation stages
  4. Format and display the results
*/

async function runAggregationExercise() {
  const client = new MongoClient(url, { useUnifiedTopology: true });
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('sales_analytics');
    const productsCollection = db.collection('products');
    const salesCollection = db.collection('sales');
    
    // Clear existing data
    await productsCollection.deleteMany({});
    await salesCollection.deleteMany({});
    
    // Insert sample products data
    await productsCollection.insertMany([
      { id: 'p1', name: 'Laptop', category: 'Electronics', price: 1200, cost: 900, supplier: 'TechCorp' },
      { id: 'p2', name: 'Smartphone', category: 'Electronics', price: 800, cost: 500, supplier: 'MobileTech' },
      { id: 'p3', name: 'Headphones', category: 'Accessories', price: 150, cost: 70, supplier: 'AudioPro' },
      { id: 'p4', name: 'Monitor', category: 'Electronics', price: 300, cost: 180, supplier: 'TechCorp' },
      { id: 'p5', name: 'Keyboard', category: 'Accessories', price: 80, cost: 30, supplier: 'InputDevices' },
      { id: 'p6', name: 'Mouse', category: 'Accessories', price: 50, cost: 20, supplier: 'InputDevices' },
      { id: 'p7', name: 'Tablet', category: 'Electronics', price: 500, cost: 320, supplier: 'MobileTech' },
      { id: 'p8', name: 'Printer', category: 'Office', price: 250, cost: 150, supplier: 'OfficeSolutions' },
      { id: 'p9', name: 'Desk Chair', category: 'Furniture', price: 180, cost: 100, supplier: 'OfficeSolutions' },
      { id: 'p10', name: 'Desk', category: 'Furniture', price: 300, cost: 180, supplier: 'FurnitureCo' }
    ]);
    
    // Insert sample sales data
    await salesCollection.insertMany([
      { date: new Date('2023-01-05'), productId: 'p1', quantity: 3, region: 'North', customerId: 'c1', paymentMethod: 'Credit Card' },
      { date: new Date('2023-01-10'), productId: 'p2', quantity: 5, region: 'South', customerId: 'c2', paymentMethod: 'PayPal' },
      { date: new Date('2023-01-15'), productId: 'p3', quantity: 10, region: 'East', customerId: 'c3', paymentMethod: 'Credit Card' },
      { date: new Date('2023-01-20'), productId: 'p1', quantity: 2, region: 'West', customerId: 'c4', paymentMethod: 'Debit Card' },
      { date: new Date('2023-02-05'), productId: 'p4', quantity: 4, region: 'North', customerId: 'c5', paymentMethod: 'Credit Card' },
      { date: new Date('2023-02-10'), productId: 'p5', quantity: 8, region: 'South', customerId: 'c1', paymentMethod: 'PayPal' },
      { date: new Date('2023-02-15'), productId: 'p6', quantity: 12, region: 'East', customerId: 'c2', paymentMethod: 'Credit Card' },
      { date: new Date('2023-02-20'), productId: 'p2', quantity: 3, region: 'West', customerId: 'c3', paymentMethod: 'Debit Card' },
      { date: new Date('2023-03-05'), productId: 'p7', quantity: 2, region: 'North', customerId: 'c4', paymentMethod: 'Credit Card' },
      { date: new Date('2023-03-10'), productId: 'p8', quantity: 1, region: 'South', customerId: 'c5', paymentMethod: 'PayPal' },
      { date: new Date('2023-03-15'), productId: 'p9', quantity: 3, region: 'East', customerId: 'c1', paymentMethod: 'Credit Card' },
      { date: new Date('2023-03-20'), productId: 'p10', quantity: 2, region: 'West', customerId: 'c2', paymentMethod: 'Debit Card' },
      { date: new Date('2023-04-05'), productId: 'p1', quantity: 1, region: 'North', customerId: 'c3', paymentMethod: 'Credit Card' },
      { date: new Date('2023-04-10'), productId: 'p2', quantity: 2, region: 'South', customerId: 'c4', paymentMethod: 'PayPal' },
      { date: new Date('2023-04-15'), productId: 'p3', quantity: 5, region: 'East', customerId: 'c5', paymentMethod: 'Credit Card' },
      { date: new Date('2023-04-20'), productId: 'p4', quantity: 3, region: 'West', customerId: 'c1', paymentMethod: 'Debit Card' }
    ]);
    
    console.log('Sample data inserted');
    
    // Aggregation 1: Total sales by product category
    console.log('\n1. Total sales by product category:');
    const categorySales = await salesCollection.aggregate([
      // Join sales with products
      { $lookup: {
        from: 'products',
        localField: 'productId',
        foreignField: 'id',
        as: 'product'
      }},
      // Unwind the product array
      { $unwind: '$product' },
      // Calculate sales amount
      { $addFields: {
        salesAmount: { $multiply: ['$quantity', '$product.price'] }
      }},
      // Group by category
      { $group: {
        _id: '$product.category',
        totalSales: { $sum: '$salesAmount' },
        totalQuantity: { $sum: '$quantity' },
        averageOrderValue: { $avg: '$salesAmount' },
        count: { $sum: 1 }
      }},
      // Sort by total sales
      { $sort: { totalSales: -1 } }
    ]).toArray();
    
    categorySales.forEach(category => {
      console.log(`- ${category._id}:`);
      console.log(`  Total Sales: $${category.totalSales.toFixed(2)}`);
      console.log(`  Total Quantity: ${category.totalQuantity}`);
      console.log(`  Average Order Value: $${category.averageOrderValue.toFixed(2)}`);
      console.log(`  Number of Orders: ${category.count}`);
    });
    
    // Aggregation 2: Monthly sales trend
    console.log('\n2. Monthly sales trend:');
    const monthlySales = await salesCollection.aggregate([
      // Join sales with products
      { $lookup: {
        from: 'products',
        localField: 'productId',
        foreignField: 'id',
        as: 'product'
      }},
      // Unwind the product array
      { $unwind: '$product' },
      // Calculate sales amount
      { $addFields: {
        salesAmount: { $multiply: ['$quantity', '$product.price'] },
        month: { $month: '$date' },
        year: { $year: '$date' }
      }},
      // Group by year and month
      { $group: {
        _id: {
          year: '$year',
          month: '$month'
        },
        totalSales: { $sum: '$salesAmount' },
        orderCount: { $sum: 1 }
      }},
      // Sort by year and month
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]).toArray();
    
    monthlySales.forEach(month => {
      console.log(`- ${month._id.year}-${month._id.month.toString().padStart(2, '0')}:`);
      console.log(`  Total Sales: $${month.totalSales.toFixed(2)}`);
      console.log(`  Order Count: ${month.orderCount}`);
    });
    
    // Aggregation 3: Sales by region with product details
    console.log('\n3. Sales by region with product details:');
    const regionSales = await salesCollection.aggregate([
      // Join sales with products
      { $lookup: {
        from: 'products',
        localField: 'productId',
        foreignField: 'id',
        as: 'product'
      }},
      // Unwind the product array
      { $unwind: '$product' },
      // Calculate sales amount and profit
      { $addFields: {
        salesAmount: { $multiply: ['$quantity', '$product.price'] },
        costAmount: { $multiply: ['$quantity', '$product.cost'] },
        profit: { $subtract: [
          { $multiply: ['$quantity', '$product.price'] },
          { $multiply: ['$quantity', '$product.cost'] }
        ]}
      }},
      // Group by region
      { $group: {
        _id: '$region',
        totalSales: { $sum: '$salesAmount' },
        totalCost: { $sum: '$costAmount' },
        totalProfit: { $sum: '$profit' },
        profitMargin: { 
          $avg: { 
            $divide: [
              '$profit',
              '$salesAmount'
            ] 
          } 
        },
        topProducts: { 
          $push: { 
            productId: '$productId',
            productName: '$product.name',
            quantity: '$quantity',
            salesAmount: '$salesAmount'
          } 
        }
      }},
      // Add profit margin percentage
      { $addFields: {
        profitMarginPercentage: { $multiply: ['$profitMargin', 100] }
      }},
      // Sort by total sales
      { $sort: { totalSales: -1 } },
      // Limit top products array
      { $project: {
        totalSales: 1,
        totalCost: 1,
        totalProfit: 1,
        profitMarginPercentage: 1,
        topProducts: { $slice: ['$topProducts', 3] }
      }}
    ]).toArray();
    
    regionSales.forEach(region => {
      console.log(`- ${region._id}:`);
      console.log(`  Total Sales: $${region.totalSales.toFixed(2)}`);
      console.log(`  Total Cost: $${region.totalCost.toFixed(2)}`);
      console.log(`  Total Profit: $${region.totalProfit.toFixed(2)}`);
      console.log(`  Profit Margin: ${region.profitMarginPercentage.toFixed(2)}%`);
      console.log('  Top Products:');
      region.topProducts.forEach(product => {
        console.log(`    - ${product.productName}: $${product.salesAmount.toFixed(2)} (${product.quantity} units)`);
      });
    });
    
    // Aggregation 4: Payment method analysis
    console.log('\n4. Payment method analysis:');
    const paymentAnalysis = await salesCollection.aggregate([
      // Join sales with products
      { $lookup: {
        from: 'products',
        localField: 'productId',
        foreignField: 'id',
        as: 'product'
      }},
      // Unwind the product array
      { $unwind: '$product' },
      // Calculate sales amount
      { $addFields: {
        salesAmount: { $multiply: ['$quantity', '$product.price'] }
      }},
      // Group by payment method
      { $group: {
        _id: '$paymentMethod',
        totalSales: { $sum: '$salesAmount' },
        orderCount: { $sum: 1 },
        averageOrderValue: { $avg: '$salesAmount' },
        uniqueCustomers: { $addToSet: '$customerId' }
      }},
      // Add customer count
      { $addFields: {
        uniqueCustomerCount: { $size: '$uniqueCustomers' }
      }},
      // Project to remove uniqueCustomers array
      { $project: {
        totalSales: 1,
        orderCount: 1,
        averageOrderValue: 1,
        uniqueCustomerCount: 1
      }},
      // Sort by total sales
      { $sort: { totalSales: -1 } }
    ]).toArray();
    
    paymentAnalysis.forEach(payment => {
      console.log(`- ${payment._id}:`);
      console.log(`  Total Sales: $${payment.totalSales.toFixed(2)}`);
      console.log(`  Order Count: ${payment.orderCount}`);
      console.log(`  Average Order Value: $${payment.averageOrderValue.toFixed(2)}`);
      console.log(`  Unique Customers: ${payment.uniqueCustomerCount}`);
    });
    
    // TODO: Implement your own aggregation pipelines here
    // 1. Customer segmentation analysis
    // 2. Product performance metrics
    // 3. Time-based analysis (day of week, hour of day)
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await client.close();
    console.log('\nConnection closed');
  }
}

// Uncomment to run the aggregation exercise
// runAggregationExercise();

module.exports = {
  runMongoDbExercise,
  connectToMongoDB,
  User,
  Category,
  Post,
  createUser,
  createCategory,
  createPost,
  findPosts,
  updatePost,
  deletePost,
  runMongooseExercise,
  runAggregationExercise
};