// Day 7 Exercises: Databases - SQL & NoSQL

// ========================================================
// Exercise 1: SQL Database Operations with Node.js
// ========================================================
/*
  Create a simple Node.js application that performs CRUD operations on a SQL database.
  You can use MySQL or PostgreSQL for this exercise.
  
  Tasks:
  1. Create a database connection
  2. Create a table for storing user information
  3. Implement functions for creating, reading, updating, and deleting users
  4. Implement a transaction that transfers "credits" between two users
*/

// MySQL Example (you'll need to install mysql2)
// npm install mysql2
const mysql = require('mysql2/promise');

// Database connection configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',      // replace with your MySQL username
  password: '',      // replace with your MySQL password
  database: 'node_course'
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Initialize database and tables
async function initializeDatabase() {
  try {
    // Create users table if it doesn't exist
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        credits INT DEFAULT 100,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// CRUD Operations

// Create a new user
async function createUser(username, email) {
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (username, email) VALUES (?, ?)',
      [username, email]
    );
    console.log(`User created with ID: ${result.insertId}`);
    return result.insertId;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

// Get all users
async function getAllUsers() {
  try {
    const [rows] = await pool.execute('SELECT * FROM users');
    return rows;
  } catch (error) {
    console.error('Error getting users:', error);
    throw error;
  }
}

// Get user by ID
async function getUserById(id) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
}

// Update user
async function updateUser(id, userData) {
  try {
    const { username, email } = userData;
    const [result] = await pool.execute(
      'UPDATE users SET username = ?, email = ? WHERE id = ?',
      [username, email, id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

// Delete user
async function deleteUser(id) {
  try {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Transaction: Transfer credits between users
async function transferCredits(fromUserId, toUserId, amount) {
  const connection = await pool.getConnection();
  
  try {
    // Start transaction
    await connection.beginTransaction();
    
    // Deduct credits from sender
    await connection.execute(
      'UPDATE users SET credits = credits - ? WHERE id = ? AND credits >= ?',
      [amount, fromUserId, amount]
    );
    
    // Check if the sender had enough credits
    const [senderResult] = await connection.execute(
      'SELECT ROW_COUNT() as affected'
    );
    
    if (senderResult[0].affected === 0) {
      throw new Error('Insufficient credits or user not found');
    }
    
    // Add credits to receiver
    await connection.execute(
      'UPDATE users SET credits = credits + ? WHERE id = ?',
      [amount, toUserId]
    );
    
    // Commit transaction
    await connection.commit();
    console.log(`Successfully transferred ${amount} credits from user ${fromUserId} to user ${toUserId}`);
    return true;
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    console.error('Transaction failed:', error);
    throw error;
  } finally {
    // Release connection back to the pool
    connection.release();
  }
}

// Example usage
async function runSqlExercise() {
  try {
    await initializeDatabase();
    
    // Create users
    const user1Id = await createUser('john_doe', 'john@example.com');
    const user2Id = await createUser('jane_smith', 'jane@example.com');
    
    // Get all users
    const users = await getAllUsers();
    console.log('All users:', users);
    
    // Update a user
    await updateUser(user1Id, { username: 'john_updated', email: 'john_updated@example.com' });
    
    // Transfer credits
    await transferCredits(user1Id, user2Id, 50);
    
    // Get updated users
    const updatedUsers = await getAllUsers();
    console.log('Updated users after transfer:', updatedUsers);
    
    // Delete a user
    await deleteUser(user1Id);
    
    // Close the pool when done
    await pool.end();
  } catch (error) {
    console.error('Exercise error:', error);
  }
}

// Uncomment to run the SQL exercise
// runSqlExercise();

// ========================================================
// Exercise 2: MongoDB CRUD Operations with Mongoose
// ========================================================
/*
  Create a Node.js application that uses Mongoose to interact with MongoDB.
  
  Tasks:
  1. Define a schema for a blog post with title, content, author, tags, and comments
  2. Implement CRUD operations for blog posts
  3. Implement functions to add and remove comments from a blog post
  4. Create a function that finds blog posts by tag
*/

// MongoDB with Mongoose Example (you'll need to install mongoose)
// npm install mongoose
const mongoose = require('mongoose');

// Define schemas
const commentSchema = new mongoose.Schema({
  author: { type: String, required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const blogPostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: { type: String, required: true },
  tags: [{ type: String }],
  comments: [commentSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Create model
const BlogPost = mongoose.model('BlogPost', blogPostSchema);

// Connect to MongoDB
async function connectToMongoDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/node_course', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

// CRUD Operations

// Create a new blog post
async function createBlogPost(postData) {
  try {
    const blogPost = new BlogPost(postData);
    await blogPost.save();
    console.log('Blog post created:', blogPost._id);
    return blogPost;
  } catch (error) {
    console.error('Error creating blog post:', error);
    throw error;
  }
}

// Get all blog posts
async function getAllBlogPosts() {
  try {
    return await BlogPost.find().sort({ createdAt: -1 });
  } catch (error) {
    console.error('Error getting blog posts:', error);
    throw error;
  }
}

// Get blog post by ID
async function getBlogPostById(id) {
  try {
    return await BlogPost.findById(id);
  } catch (error) {
    console.error('Error getting blog post:', error);
    throw error;
  }
}

// Update blog post
async function updateBlogPost(id, updateData) {
  try {
    updateData.updatedAt = Date.now();
    return await BlogPost.findByIdAndUpdate(
      id,
      updateData,
      { new: true } // Return the updated document
    );
  } catch (error) {
    console.error('Error updating blog post:', error);
    throw error;
  }
}

// Delete blog post
async function deleteBlogPost(id) {
  try {
    return await BlogPost.findByIdAndDelete(id);
  } catch (error) {
    console.error('Error deleting blog post:', error);
    throw error;
  }
}

// Add comment to blog post
async function addComment(postId, comment) {
  try {
    const post = await BlogPost.findById(postId);
    if (!post) throw new Error('Blog post not found');
    
    post.comments.push(comment);
    post.updatedAt = Date.now();
    await post.save();
    
    return post;
  } catch (error) {
    console.error('Error adding comment:', error);
    throw error;
  }
}

// Remove comment from blog post
async function removeComment(postId, commentId) {
  try {
    const post = await BlogPost.findById(postId);
    if (!post) throw new Error('Blog post not found');
    
    post.comments.id(commentId).remove();
    post.updatedAt = Date.now();
    await post.save();
    
    return post;
  } catch (error) {
    console.error('Error removing comment:', error);
    throw error;
  }
}

// Find blog posts by tag
async function findBlogPostsByTag(tag) {
  try {
    return await BlogPost.find({ tags: tag }).sort({ createdAt: -1 });
  } catch (error) {
    console.error('Error finding blog posts by tag:', error);
    throw error;
  }
}

// Example usage
async function runMongoExercise() {
  try {
    await connectToMongoDB();
    
    // Create blog posts
    const post1 = await createBlogPost({
      title: 'Introduction to MongoDB',
      content: 'MongoDB is a NoSQL database...',
      author: 'John Doe',
      tags: ['mongodb', 'database', 'nosql']
    });
    
    const post2 = await createBlogPost({
      title: 'Working with Mongoose',
      content: 'Mongoose is an ODM for MongoDB...',
      author: 'Jane Smith',
      tags: ['mongodb', 'mongoose', 'nodejs']
    });
    
    // Get all blog posts
    const allPosts = await getAllBlogPosts();
    console.log('All blog posts:', allPosts.map(post => ({ id: post._id, title: post.title })));
    
    // Add comments
    await addComment(post1._id, {
      author: 'Alice',
      content: 'Great introduction!'
    });
    
    await addComment(post1._id, {
      author: 'Bob',
      content: 'Very helpful article.'
    });
    
    // Find posts by tag
    const mongodbPosts = await findBlogPostsByTag('mongodb');
    console.log('Posts with mongodb tag:', mongodbPosts.map(post => post.title));
    
    // Update a post
    const updatedPost = await updateBlogPost(post2._id, {
      title: 'Advanced Mongoose Techniques',
      content: 'Learn advanced Mongoose features...',
      tags: ['mongodb', 'mongoose', 'nodejs', 'advanced']
    });
    console.log('Updated post:', updatedPost.title);
    
    // Remove a comment (assuming post1 has at least one comment)
    if (post1.comments.length > 0) {
      const commentId = post1.comments[0]._id;
      await removeComment(post1._id, commentId);
      console.log('Comment removed');
    }
    
    // Delete a post
    await deleteBlogPost(post2._id);
    console.log('Post deleted');
    
    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Exercise error:', error);
  }
}

// Uncomment to run the MongoDB exercise
// runMongoExercise();

// ========================================================
// Exercise 3: Database Relationships
// ========================================================
/*
  Implement a database schema for an e-commerce application with the following entities and relationships:
  
  1. Users (customers and admins)
  2. Products with categories
  3. Orders with order items
  4. Reviews for products
  
  Implement this schema in both SQL and NoSQL to compare the approaches.
  Below are skeleton implementations for both approaches.
*/

// SQL Schema (using MySQL syntax)
/*
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role ENUM('customer', 'admin') DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  category_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  total_amount DECIMAL(10, 2) NOT NULL,
  shipping_address TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  user_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY (product_id, user_id) -- One review per product per user
);
*/

// MongoDB Schema (using Mongoose)
/*
// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  createdAt: { type: Date, default: Date.now }
});

// Category Schema
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String
});

// Product Schema
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  reviews: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

// Order Schema
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true }, // Denormalized for order history
    price: { type: Number, required: true }, // Price at time of purchase
    quantity: { type: Number, required: true }
  }],
  status: { 
    type: String, 
    enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'], 
    default: 'pending' 
  },
  totalAmount: { type: Number, required: true },
  shippingAddress: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Create models
const User = mongoose.model('User', userSchema);
const Category = mongoose.model('Category', categorySchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);
*/

// TODO: Implement functions to perform CRUD operations on these models
// For example:
// - Create a new product with a category
// - Create an order with multiple items
// - Add a review to a product
// - Get all orders for a specific user
// - Get all products in a specific category

module.exports = {
  // SQL functions
  initializeDatabase,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  transferCredits,
  
  // MongoDB functions
  connectToMongoDB,
  createBlogPost,
  getAllBlogPosts,
  getBlogPostById,
  updateBlogPost,
  deleteBlogPost,
  addComment,
  removeComment,
  findBlogPostsByTag
};