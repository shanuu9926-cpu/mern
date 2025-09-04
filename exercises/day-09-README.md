# Day 9: Advanced MongoDB and Mongoose Exercises

This README provides instructions for completing the exercises in `day-09-exercises.js`, which focus on advanced MongoDB and Mongoose concepts.

## Overview

The exercises cover the following advanced topics:

1. **Advanced Mongoose Middleware and Plugins**
   - Implementing pre/post hooks
   - Creating custom plugins for pagination and soft delete
   - Adding instance methods and query helpers

2. **Advanced Indexing and Query Optimization**
   - Creating appropriate indexes for common query patterns
   - Implementing compound and text indexes
   - Using explain() to analyze query performance

3. **Implementing Caching Strategies**
   - In-memory caching for expensive queries
   - Cache invalidation techniques

4. **Advanced Aggregation Framework**
   - Complex aggregation pipelines for data analysis
   - Customer segmentation and sales analytics

5. **Transactions and Change Streams**
   - Using MongoDB transactions for atomic operations
   - Implementing change streams to react to data changes

## Getting Started

1. Make sure MongoDB is installed and running on your system
2. Install the required dependencies:
   ```
   npm install mongoose crypto node-cache
   ```
3. Open `day-09-exercises.js` in your code editor

## Instructions

The exercise file contains a structured set of tasks with some implementations already provided and others marked with `TODO` comments for you to complete.

### Exercise 1: Advanced Mongoose Middleware and Plugins

Complete the middleware and plugin implementations for the User schema:

- Implement password hashing in the pre-save middleware
- Create timestamp updating middleware for updates
- Add audit logging in post-save middleware
- Implement the pagination plugin
- Create the soft delete plugin
- Add instance methods and query helpers

### Exercise 2: Advanced Indexing and Query Optimization

Work with the Product schema to implement efficient indexing:

- Create appropriate single-field indexes
- Implement compound indexes for common query patterns
- Add a text index for search functionality
- Create a virtual for calculating average ratings

### Exercise 3: Implementing Caching Strategies

Implement caching for expensive database operations:

- Create a function that caches product query results
- Implement cache invalidation when data changes
- Add middleware to trigger cache invalidation

### Exercise 4: Advanced Aggregation Framework

Implement complex aggregation pipelines:

- Create a pipeline for sales analytics
- Implement customer segmentation based on order data
- Use various aggregation stages like $lookup, $group, $project, etc.

### Exercise 5: Transactions and Change Streams

Implement MongoDB transactions and change streams:

- Create a function that uses transactions for order creation
- Set up change stream listeners for products and orders
- Handle different types of change events

## Running the Exercises

To run all the exercises, uncomment the following line at the bottom of the file:

```javascript
// runAdvancedMongooseExercises();
```

This will execute all the exercises in sequence and display the results in the console.

## Expected Output

When run successfully, the exercises will demonstrate:

1. User creation with middleware hooks
2. Password hashing and comparison
3. Pagination functionality
4. Soft delete operations
5. Query optimization with indexes
6. Text search capabilities
7. Caching performance improvements
8. Complex data analysis with aggregation
9. Atomic operations with transactions
10. Real-time reactions with change streams

## Additional Challenges

Once you've completed the basic exercises, try these additional challenges:

1. Implement field-level encryption for sensitive user data
2. Create a more sophisticated caching strategy with TTL variations
3. Add geospatial indexes and queries for location-based features
4. Implement a versioning plugin that tracks document changes
5. Create a more complex transaction that spans multiple collections

## Resources

- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [MongoDB Aggregation Framework](https://docs.mongodb.com/manual/aggregation/)
- [MongoDB Transactions](https://docs.mongodb.com/manual/core/transactions/)
- [MongoDB Change Streams](https://docs.mongodb.com/manual/changeStreams/)