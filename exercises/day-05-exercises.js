/**
 * Day 5 Exercises: RESTful API Design and Best Practices
 * 
 * This file contains starter code for the exercises related to RESTful API design.
 * Complete the exercises according to the instructions in the comments.
 */

// Import required modules
const express = require('express');

/**
 * Exercise 1: Basic RESTful API
 * 
 * Instructions:
 * 1. Set up an Express.js application with appropriate middleware
 * 2. Implement CRUD operations for posts and comments
 * 3. Use proper HTTP methods and status codes
 * 4. Implement basic validation for request data
 * 5. Add error handling middleware
 */

// Sample data
let posts = [
  { id: 1, title: 'First Post', content: 'This is the first post content', author: 'John Doe' },
  { id: 2, title: 'Second Post', content: 'This is the second post content', author: 'Jane Smith' }
];

let comments = [
  { id: 1, postId: 1, text: 'Great post!', author: 'Alice' },
  { id: 2, postId: 1, text: 'I learned a lot', author: 'Bob' },
  { id: 3, postId: 2, text: 'Thanks for sharing', author: 'Charlie' }
];

// TODO: Create an Express application

// TODO: Add middleware for parsing JSON and URL-encoded data

// TODO: Implement routes for posts (GET, POST, PUT, DELETE)

// TODO: Implement routes for comments (GET, POST, PUT, DELETE)

// TODO: Add validation middleware for post and comment creation/updates

// TODO: Implement error handling middleware

// TODO: Start the server

/**
 * Exercise 2: API Versioning and Pagination
 * 
 * Instructions:
 * 1. Implement API versioning using one of the approaches discussed
 * 2. Add pagination to the endpoints that return collections
 * 3. Include pagination metadata in the response
 * 4. Implement sorting and filtering options
 */

// TODO: Create versioned routers (v1, v2)

// TODO: Implement pagination for collection endpoints

// TODO: Add sorting and filtering functionality

// TODO: Mount versioned routers to the main application

/**
 * Exercise 3: HATEOAS Implementation
 * 
 * Instructions:
 * 1. Add appropriate links to each resource representation
 * 2. Include links for related resources
 * 3. Implement a consistent link format
 * 4. Test the API to ensure clients can navigate using only the provided links
 */

// TODO: Create a function to generate links for resources

// TODO: Modify response handlers to include HATEOAS links

/**
 * Solution Examples (uncomment to see)
 */

/*
// Exercise 1 Solution
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Validation middleware for posts
const validatePost = (req, res, next) => {
  const { title, content, author } = req.body;
  const errors = [];
  
  if (!title || title.trim() === '') {
    errors.push('Title is required');
  }
  
  if (!content || content.trim() === '') {
    errors.push('Content is required');
  }
  
  if (!author || author.trim() === '') {
    errors.push('Author is required');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: errors
      }
    });
  }
  
  next();
};

// Validation middleware for comments
const validateComment = (req, res, next) => {
  const { text, author, postId } = req.body;
  const errors = [];
  
  if (!text || text.trim() === '') {
    errors.push('Comment text is required');
  }
  
  if (!author || author.trim() === '') {
    errors.push('Author is required');
  }
  
  if (!postId) {
    errors.push('Post ID is required');
  } else if (!posts.some(post => post.id === parseInt(postId))) {
    errors.push('Referenced post does not exist');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: errors
      }
    });
  }
  
  next();
};

// Post routes
app.get('/posts', (req, res) => {
  res.json(posts);
});

app.get('/posts/:id', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  
  if (!post) {
    return res.status(404).json({
      error: {
        message: 'Post not found'
      }
    });
  }
  
  res.json(post);
});

app.post('/posts', validatePost, (req, res) => {
  const { title, content, author } = req.body;
  
  const newPost = {
    id: posts.length > 0 ? Math.max(...posts.map(p => p.id)) + 1 : 1,
    title,
    content,
    author,
    createdAt: new Date().toISOString()
  };
  
  posts.push(newPost);
  
  res.status(201).json(newPost);
});

app.put('/posts/:id', validatePost, (req, res) => {
  const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
  
  if (postIndex === -1) {
    return res.status(404).json({
      error: {
        message: 'Post not found'
      }
    });
  }
  
  const { title, content, author } = req.body;
  
  const updatedPost = {
    ...posts[postIndex],
    title,
    content,
    author,
    updatedAt: new Date().toISOString()
  };
  
  posts[postIndex] = updatedPost;
  
  res.json(updatedPost);
});

app.delete('/posts/:id', (req, res) => {
  const postIndex = posts.findIndex(p => p.id === parseInt(req.params.id));
  
  if (postIndex === -1) {
    return res.status(404).json({
      error: {
        message: 'Post not found'
      }
    });
  }
  
  const deletedPost = posts.splice(postIndex, 1)[0];
  
  // Also delete associated comments
  comments = comments.filter(c => c.postId !== parseInt(req.params.id));
  
  res.status(200).json(deletedPost);
});

// Comment routes
app.get('/posts/:postId/comments', (req, res) => {
  const postId = parseInt(req.params.postId);
  
  if (!posts.some(p => p.id === postId)) {
    return res.status(404).json({
      error: {
        message: 'Post not found'
      }
    });
  }
  
  const postComments = comments.filter(c => c.postId === postId);
  res.json(postComments);
});

app.post('/comments', validateComment, (req, res) => {
  const { text, author, postId } = req.body;
  
  const newComment = {
    id: comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1,
    postId: parseInt(postId),
    text,
    author,
    createdAt: new Date().toISOString()
  };
  
  comments.push(newComment);
  
  res.status(201).json(newComment);
});

app.put('/comments/:id', validateComment, (req, res) => {
  const commentIndex = comments.findIndex(c => c.id === parseInt(req.params.id));
  
  if (commentIndex === -1) {
    return res.status(404).json({
      error: {
        message: 'Comment not found'
      }
    });
  }
  
  const { text, author, postId } = req.body;
  
  const updatedComment = {
    ...comments[commentIndex],
    text,
    author,
    postId: parseInt(postId),
    updatedAt: new Date().toISOString()
  };
  
  comments[commentIndex] = updatedComment;
  
  res.json(updatedComment);
});

app.delete('/comments/:id', (req, res) => {
  const commentIndex = comments.findIndex(c => c.id === parseInt(req.params.id));
  
  if (commentIndex === -1) {
    return res.status(404).json({
      error: {
        message: 'Comment not found'
      }
    });
  }
  
  const deletedComment = comments.splice(commentIndex, 1)[0];
  
  res.status(200).json(deletedComment);
});

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).json({
    error: {
      message: `Cannot ${req.method} ${req.url}`
    }
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      message: 'Something went wrong!',
      details: process.env.NODE_ENV === 'production' ? null : err.message
    }
  });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
*/

/*
// Exercise 2 Solution - API Versioning and Pagination

// Create Express application
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create versioned routers
const v1Router = express.Router();
const v2Router = express.Router();

// V1 API - Basic functionality
v1Router.get('/posts', (req, res) => {
  res.json(posts);
});

// V2 API - With pagination, sorting, and filtering
v2Router.get('/posts', (req, res) => {
  // Parse pagination parameters
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  // Parse sorting parameters
  const sortBy = req.query.sort || 'id';
  const order = req.query.order === 'desc' ? -1 : 1;
  
  // Parse filtering parameters
  let filteredPosts = [...posts];
  if (req.query.author) {
    filteredPosts = filteredPosts.filter(post => 
      post.author.toLowerCase().includes(req.query.author.toLowerCase())
    );
  }
  if (req.query.title) {
    filteredPosts = filteredPosts.filter(post => 
      post.title.toLowerCase().includes(req.query.title.toLowerCase())
    );
  }
  
  // Sort posts
  filteredPosts.sort((a, b) => {
    if (a[sortBy] < b[sortBy]) return -1 * order;
    if (a[sortBy] > b[sortBy]) return 1 * order;
    return 0;
  });
  
  // Paginate posts
  const paginatedPosts = filteredPosts.slice(startIndex, endIndex);
  
  // Create pagination metadata
  const totalPosts = filteredPosts.length;
  const totalPages = Math.ceil(totalPosts / limit);
  
  // Generate pagination URLs
  const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}${req.path}`;
  
  // Construct query string for pagination links
  const createQueryString = (pg) => {
    const params = new URLSearchParams();
    params.append('page', pg);
    params.append('limit', limit);
    if (req.query.sort) params.append('sort', req.query.sort);
    if (req.query.order) params.append('order', req.query.order);
    if (req.query.author) params.append('author', req.query.author);
    if (req.query.title) params.append('title', req.query.title);
    return params.toString();
  };
  
  // Construct response with pagination metadata
  res.json({
    data: paginatedPosts,
    pagination: {
      total_items: totalPosts,
      total_pages: totalPages,
      current_page: page,
      items_per_page: limit,
      first_page_url: `${baseUrl}?${createQueryString(1)}`,
      last_page_url: `${baseUrl}?${createQueryString(totalPages)}`,
      next_page_url: page < totalPages ? `${baseUrl}?${createQueryString(page + 1)}` : null,
      prev_page_url: page > 1 ? `${baseUrl}?${createQueryString(page - 1)}` : null
    }
  });
});

// Mount versioned routers
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
*/

/*
// Exercise 3 Solution - HATEOAS Implementation

// Function to generate links for a post
const generatePostLinks = (post, req) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  
  return {
    self: { href: `${baseUrl}/api/v2/posts/${post.id}`, method: 'GET' },
    update: { href: `${baseUrl}/api/v2/posts/${post.id}`, method: 'PUT' },
    delete: { href: `${baseUrl}/api/v2/posts/${post.id}`, method: 'DELETE' },
    comments: { href: `${baseUrl}/api/v2/posts/${post.id}/comments`, method: 'GET' },
    add_comment: { href: `${baseUrl}/api/v2/comments`, method: 'POST', template: { postId: post.id } }
  };
};

// Function to generate links for a comment
const generateCommentLinks = (comment, req) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  
  return {
    self: { href: `${baseUrl}/api/v2/comments/${comment.id}`, method: 'GET' },
    update: { href: `${baseUrl}/api/v2/comments/${comment.id}`, method: 'PUT' },
    delete: { href: `${baseUrl}/api/v2/comments/${comment.id}`, method: 'DELETE' },
    post: { href: `${baseUrl}/api/v2/posts/${comment.postId}`, method: 'GET' }
  };
};

// Modified route handler with HATEOAS links
v2Router.get('/posts/:id', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  
  if (!post) {
    return res.status(404).json({
      error: {
        message: 'Post not found'
      }
    });
  }
  
  // Add HATEOAS links
  const response = {
    ...post,
    _links: generatePostLinks(post, req)
  };
  
  res.json(response);
});

// Modified collection endpoint with HATEOAS links
v2Router.get('/posts', (req, res) => {
  // ... pagination logic from Exercise 2 ...
  
  // Add HATEOAS links to each post and to the collection
  const postsWithLinks = paginatedPosts.map(post => ({
    ...post,
    _links: generatePostLinks(post, req)
  }));
  
  const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`;
  
  res.json({
    data: postsWithLinks,
    pagination: {
      // ... pagination metadata from Exercise 2 ...
    },
    _links: {
      self: { href: `${baseUrl}/posts?${createQueryString(page)}`, method: 'GET' },
      create_post: { href: `${baseUrl}/posts`, method: 'POST' },
      first: { href: `${baseUrl}/posts?${createQueryString(1)}`, method: 'GET' },
      last: { href: `${baseUrl}/posts?${createQueryString(totalPages)}`, method: 'GET' },
      next: page < totalPages ? { href: `${baseUrl}/posts?${createQueryString(page + 1)}`, method: 'GET' } : null,
      prev: page > 1 ? { href: `${baseUrl}/posts?${createQueryString(page - 1)}`, method: 'GET' } : null
    }
  });
});
*/