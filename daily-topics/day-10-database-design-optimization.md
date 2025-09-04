# Day 10: Database Design & Optimization

## Topic Overview

Database design and optimization are critical aspects of backend development that directly impact application performance, scalability, and maintainability. This topic covers essential principles of database design, normalization, indexing strategies, query optimization, and performance tuning for both SQL and NoSQL databases.

## Detailed Explanation

### Database Design Principles

#### 1. **Data Modeling**

Data modeling is the process of creating a conceptual representation of data objects, their relationships, and the rules that govern operations on them.

- **Conceptual Model**: High-level view of entities and relationships
- **Logical Model**: Detailed view including attributes, relationships, and constraints
- **Physical Model**: Implementation-specific details including tables, columns, data types, and indexes

#### 2. **Normalization (SQL Databases)**

Normalization is the process of organizing data to reduce redundancy and improve data integrity.

- **First Normal Form (1NF)**: Eliminate repeating groups, create separate tables for related data
- **Second Normal Form (2NF)**: Meet 1NF requirements and remove partial dependencies
- **Third Normal Form (3NF)**: Meet 2NF requirements and remove transitive dependencies
- **Boyce-Codd Normal Form (BCNF)**: A stronger version of 3NF
- **Fourth Normal Form (4NF)**: Address multi-valued dependencies
- **Fifth Normal Form (5NF)**: Address join dependencies

#### 3. **Denormalization**

Strategic violation of normalization rules to improve read performance.

- **When to denormalize**: High read-to-write ratio, complex queries with many joins
- **Common techniques**: Redundant columns, pre-joined tables, summary tables, materialized views

#### 4. **Schema Design for NoSQL Databases**

- **Document Databases (MongoDB)**: Embedding vs. referencing, document structure optimization
- **Key-Value Stores (Redis)**: Key design patterns, value serialization
- **Column-Family Stores (Cassandra)**: Column family design, partitioning strategies
- **Graph Databases (Neo4j)**: Node and relationship modeling

### Database Optimization Techniques

#### 1. **Indexing Strategies**

- **B-Tree Indexes**: Standard index type for equality and range queries
- **Hash Indexes**: Optimized for equality queries
- **Bitmap Indexes**: Efficient for low-cardinality columns
- **Covering Indexes**: Include all fields needed by a query
- **Composite Indexes**: Multiple columns in a single index
- **Partial Indexes**: Index only a subset of rows
- **Text Indexes**: Specialized for full-text search

#### 2. **Query Optimization**

- **Query Execution Plans**: Understanding how databases execute queries
- **EXPLAIN Plans**: Analyzing query performance
- **Query Rewriting**: Restructuring queries for better performance
- **Join Optimization**: Selecting appropriate join types and order
- **Subquery Optimization**: Converting subqueries to joins when beneficial

#### 3. **Database Configuration Tuning**

- **Memory Allocation**: Buffer pools, caches, working memory
- **Disk I/O Configuration**: RAID levels, storage engines, tablespaces
- **Connection Pooling**: Managing database connections efficiently
- **Transaction Isolation Levels**: Balancing consistency and performance

#### 4. **Scaling Strategies**

- **Vertical Scaling**: Adding more resources to a single server
- **Horizontal Scaling**: Adding more servers (sharding, replication)
- **Read Replicas**: Distributing read operations
- **Sharding**: Partitioning data across multiple servers
- **Caching Layers**: Reducing database load with caching

## Interview Questions & Answers

### Q1: What is database normalization and when might you choose to denormalize?

**Answer**: Database normalization is the process of organizing data in a database to reduce redundancy and improve data integrity. It involves dividing large tables into smaller ones and defining relationships between them according to normalization rules (1NF through 5NF).

I might choose to denormalize in the following scenarios:

1. **Performance optimization**: When read performance is critical and the application has a high read-to-write ratio
2. **Query simplification**: When normalized schemas require complex joins that impact performance
3. **Reporting and analytics**: For data warehousing where historical data integrity is less important than query speed
4. **Specific access patterns**: When application access patterns benefit from having related data stored together

When denormalizing, it's important to carefully manage data consistency, potentially using triggers, stored procedures, or application logic to maintain integrity across redundant data.

### Q2: Explain the difference between clustered and non-clustered indexes and their impact on query performance.

**Answer**: 

**Clustered Index**:
- Determines the physical order of data in a table (only one per table)
- The leaf nodes contain the actual data pages of the table
- Generally faster for range queries and accessing multiple rows
- Automatically created when a primary key is defined
- Modifications to the indexed column(s) can cause physical data reordering

**Non-Clustered Index**:
- Creates a separate structure that points to the data rows
- The leaf nodes contain pointers to the data rather than the data itself
- Multiple non-clustered indexes can exist on a single table
- Excellent for selective queries that return few rows
- Takes additional storage space

**Impact on Performance**:
- Clustered indexes are typically faster for range scans and sorting operations
- Non-clustered indexes excel at point lookups and highly selective queries
- Non-clustered indexes require an additional lookup to access the actual data (unless it's a covering index)
- Too many non-clustered indexes can slow down write operations as each index must be updated

The choice between them depends on the specific query patterns, with clustered indexes being ideal for columns frequently used in range queries, sorting, or grouping, while non-clustered indexes work best for columns used in highly selective WHERE clauses or joins.

### Q3: How would you approach database design differently for OLTP vs. OLAP systems?

**Answer**: 

**OLTP (Online Transaction Processing) Database Design**:
- **Normalization**: Highly normalized (3NF or BCNF) to minimize redundancy and ensure data integrity
- **Schema**: Optimized for quick inserts, updates, and selective retrievals
- **Indexing**: Focused on primary keys and selective foreign keys
- **Table Design**: Many tables with relatively few columns
- **Query Patterns**: Simple queries affecting few records
- **Concurrency**: High concurrency with many simultaneous users
- **Data Volume**: Typically smaller, with historical data often archived

**OLAP (Online Analytical Processing) Database Design**:
- **Denormalization**: Often denormalized to improve read performance
- **Schema**: Star or snowflake schema with fact and dimension tables
- **Indexing**: Bitmap indexes, covering indexes for analytical queries
- **Table Design**: Fewer tables with many columns
- **Query Patterns**: Complex queries involving aggregations across many records
- **Concurrency**: Lower concurrency with fewer simultaneous users
- **Data Volume**: Typically larger, including historical data

The key differences in approach include:
1. Prioritizing write performance and data integrity in OLTP vs. read performance and analytical capabilities in OLAP
2. Using normalization in OLTP vs. dimensional modeling in OLAP
3. Designing for point access in OLTP vs. range scans and aggregations in OLAP
4. Optimizing for transaction throughput in OLTP vs. query response time in OLAP

### Q4: What strategies would you use to optimize a slow-performing MongoDB database?

**Answer**: To optimize a slow-performing MongoDB database, I would implement the following strategies:

1. **Indexing Optimization**:
   - Create appropriate indexes based on query patterns
   - Use compound indexes for queries with multiple conditions
   - Implement text indexes for text search operations
   - Use covered queries where possible (queries satisfied entirely by indexes)
   - Review and remove unused indexes that slow down writes

2. **Schema Design Improvements**:
   - Evaluate embedding vs. referencing decisions based on access patterns
   - Consider denormalization for frequently accessed data
   - Implement document pre-joining where appropriate
   - Use appropriate data types and consistent field names

3. **Query Optimization**:
   - Use `explain()` to analyze query execution plans
   - Rewrite inefficient queries to leverage indexes
   - Limit returned fields with projection
   - Use appropriate pagination with `limit()` and `skip()`
   - Implement aggregation pipeline optimization

4. **Hardware and Configuration Tuning**:
   - Allocate sufficient RAM for working set
   - Configure appropriate write concern and read preference
   - Implement proper shard key selection for horizontal scaling
   - Use appropriate storage engine (WiredTiger) configuration

5. **Scaling Strategies**:
   - Implement horizontal scaling with sharding for write-heavy workloads
   - Set up replica sets for read scaling and high availability
   - Consider using Atlas or other managed services for automatic scaling

6. **Caching and Data Access Patterns**:
   - Implement application-level caching
   - Use read-from-secondary strategy for read-heavy operations
   - Batch operations where possible

The optimization approach should be data-driven, starting with identifying the slowest queries through monitoring and profiling, then implementing targeted improvements based on actual usage patterns.

## Practical Exercise

Design and optimize a database for an e-commerce platform with the following requirements:

1. Store product information including categories, attributes, and inventory
2. Manage customer accounts, addresses, and order history
3. Handle shopping carts and checkout process
4. Support product reviews and ratings
5. Enable product search and filtering
6. Generate sales reports and analytics

Implement both SQL (PostgreSQL) and NoSQL (MongoDB) versions, comparing their design approaches and optimization strategies.