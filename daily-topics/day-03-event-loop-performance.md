# Day 3: Event Loop & Performance Optimization

## Topic Overview

Understanding the Node.js event loop and how to optimize performance is crucial for building efficient and scalable applications. Today, we'll dive deep into the event loop's inner workings and explore various techniques to optimize Node.js application performance.

## Detailed Explanation

### The Event Loop in Depth

The event loop is the core mechanism that allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded. It works by offloading operations to the system kernel whenever possible and handling the callbacks when operations complete.

#### Event Loop Phases

The event loop operates in the following phases:

1. **Timers**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`
2. **Pending callbacks**: Executes I/O callbacks deferred to the next loop iteration
3. **Idle, prepare**: Used internally by Node.js
4. **Poll**: Retrieves new I/O events and executes I/O related callbacks
5. **Check**: Executes callbacks scheduled by `setImmediate()`
6. **Close callbacks**: Executes close event callbacks (e.g., `socket.on('close', ...)`)

After each phase, the event loop checks if it should exit (no more callbacks to process). If not, it continues to the next phase.

#### Microtasks and Macrotasks

The event loop also distinguishes between microtasks and macrotasks:

- **Microtasks**: Include `process.nextTick()` callbacks and promise callbacks (`.then()`, `.catch()`, `.finally()`). These are executed between each phase of the event loop.
- **Macrotasks**: Include timer callbacks, I/O callbacks, and `setImmediate()` callbacks. These are executed during their respective phases in the event loop.

Microtasks have higher priority and are processed before the next macrotask.

### Performance Optimization Techniques

#### 1. Asynchronous Programming Best Practices

- **Avoid blocking the event loop**: Long-running synchronous operations block the event loop, preventing it from handling other tasks.
- **Use asynchronous methods**: Prefer asynchronous versions of methods (e.g., `fs.readFile()` instead of `fs.readFileSync()`).
- **Break up long-running tasks**: Split CPU-intensive tasks into smaller chunks using `setImmediate()` or `process.nextTick()` to allow the event loop to handle other operations.

#### 2. Memory Management

- **Avoid memory leaks**: Common sources include event listeners, closures, and global variables.
- **Monitor memory usage**: Use tools like `process.memoryUsage()` or external monitoring tools.
- **Implement proper error handling**: Unhandled errors can lead to memory leaks.
- **Use streams for large data**: Process data in chunks rather than loading everything into memory.

#### 3. CPU Optimization

- **Use worker threads**: For CPU-intensive tasks, use the `worker_threads` module to offload work to separate threads.
- **Implement caching**: Cache frequently accessed data to reduce computation.
- **Optimize algorithms**: Use efficient algorithms and data structures.
- **Use native modules**: For performance-critical operations, consider using C/C++ native modules.

#### 4. I/O Optimization

- **Use connection pooling**: For databases and external services.
- **Implement batching**: Combine multiple operations into a single request.
- **Use streams**: Process data incrementally rather than waiting for the entire payload.
- **Implement proper error handling and retries**: Handle network failures gracefully.

#### 5. Profiling and Monitoring

- **Use Node.js built-in profilers**: `--prof`, `--inspect`
- **Implement application metrics**: Track response times, error rates, etc.
- **Use APM tools**: Application Performance Monitoring tools like New Relic, Datadog, etc.
- **Log strategically**: Implement proper logging without impacting performance.

## Interview Questions & Answers

### Q1: Explain the Node.js event loop and its phases in detail.

**Answer**: 

The Node.js event loop is a mechanism that allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded. It works by offloading operations to the system kernel whenever possible and executing callbacks when operations complete.

The event loop goes through the following phases in each iteration:

1. **Timers Phase**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`. The event loop checks if any timers have expired and calls their callbacks.

2. **Pending Callbacks Phase**: Executes I/O callbacks deferred from the previous loop iteration. These are typically callbacks for operations that couldn't be completed immediately and were deferred.

3. **Idle, Prepare Phase**: Used internally by Node.js for housekeeping.

4. **Poll Phase**: Retrieves new I/O events and executes I/O related callbacks. If there are no timers scheduled, it may block here waiting for I/O operations to complete. The poll phase has two main functions:
   - Execute scripts for timers whose threshold has elapsed
   - Process events in the poll queue

5. **Check Phase**: Executes callbacks scheduled by `setImmediate()`. This phase is executed right after the poll phase has completed.

6. **Close Callbacks Phase**: Executes close event callbacks, such as `socket.on('close', ...)` or `process.on('exit', ...)`.

Between each phase, the event loop checks for and executes microtasks, which include `process.nextTick()` callbacks and promise callbacks. These have higher priority than the regular phases.

After completing all phases, if there are no more callbacks to process, the event loop will exit. Otherwise, it starts a new iteration.

### Q2: What is the difference between process.nextTick() and setImmediate()? When would you use one over the other?

**Answer**: 

`process.nextTick()` and `setImmediate()` are both used to defer the execution of code, but they work differently within the event loop:

**process.nextTick()**:
- Executes callbacks before the next phase of the event loop begins
- Callbacks are placed in the "nextTick queue" and processed after the current operation completes, regardless of the current phase
- Has higher priority than other microtasks like Promise callbacks
- Can potentially block the event loop if used recursively ("starving" the event loop)

**setImmediate()**:
- Executes callbacks in the Check phase of the event loop
- Callbacks are placed in the "immediate queue" and processed in the next iteration of the event loop
- Has lower priority than `process.nextTick()` and other microtasks
- Designed to execute code after the poll phase has completed

**When to use process.nextTick()**:
- When you need to ensure a callback executes before the event loop continues to the next phase
- For error handling or cleanup after an operation
- To ensure consistent API behavior (e.g., making an asynchronous function always behave asynchronously)
- When you need to execute something with higher priority than Promise callbacks

**When to use setImmediate()**:
- When you want to yield to the event loop and allow other I/O operations to be processed
- For breaking up CPU-intensive tasks to prevent blocking the event loop
- When working with I/O operations, as it allows the poll phase to complete first
- To avoid recursion issues that might occur with `process.nextTick()`

In general, `setImmediate()` is safer for recurring events as it allows other operations to be processed between iterations, while `process.nextTick()` is better for one-off operations that need to happen as soon as possible but still asynchronously.

### Q3: How can you identify and fix memory leaks in a Node.js application?

**Answer**: 

Identifying and fixing memory leaks in Node.js applications involves several steps:

**Identification Methods**:

1. **Monitor Memory Usage**:
   - Use `process.memoryUsage()` to track memory consumption over time
   - Look for steadily increasing memory usage that doesn't stabilize
   ```javascript
   setInterval(() => {
     const { rss, heapTotal, heapUsed } = process.memoryUsage();
     console.log(`RSS: ${rss/1024/1024}MB, HeapTotal: ${heapTotal/1024/1024}MB, HeapUsed: ${heapUsed/1024/1024}MB`);
   }, 5000);
   ```

2. **Use Heap Snapshots**:
   - Generate heap snapshots using Chrome DevTools or the `heapdump` module
   - Compare snapshots to identify objects that are growing in number
   ```javascript
   const heapdump = require('heapdump');
   // Generate a heap snapshot
   heapdump.writeSnapshot(`./heap-${Date.now()}.heapsnapshot`);
   ```

3. **Use Node.js Inspector**:
   - Run Node.js with the `--inspect` flag
   - Connect Chrome DevTools to analyze memory usage and take heap snapshots

4. **Use Memory Profiling Tools**:
   - Tools like `clinic.js`, `node-memwatch`, or `v8-profiler`
   - APM solutions like New Relic, Datadog, or Dynatrace

**Common Causes of Memory Leaks**:

1. **Event Listeners Not Being Removed**:
   ```javascript
   // Leak example
   function addListener(emitter) {
     emitter.on('data', function onData() { /* ... */ });
     // Never removes the listener
   }
   
   // Fix
   function addListener(emitter) {
     const onData = function() { /* ... */ };
     emitter.on('data', onData);
     return function removeListener() {
       emitter.removeListener('data', onData);
     };
   }
   ```

2. **Closures Capturing Large Objects**:
   ```javascript
   // Leak example
   function createProcessor(largeData) {
     return function process() {
       // Uses largeData but never releases it
       return largeData.map(item => item * 2);
     };
   }
   
   // Fix
   function createProcessor(largeData) {
     // Extract only what's needed
     const necessaryData = extractNecessaryData(largeData);
     return function process() {
       return necessaryData.map(item => item * 2);
     };
   }
   ```

3. **Caches Without Size Limits**:
   ```javascript
   // Leak example
   const cache = {};
   function getData(key) {
     if (!cache[key]) {
       cache[key] = fetchData(key); // Cache grows indefinitely
     }
     return cache[key];
   }
   
   // Fix: Use a size-limited cache or LRU cache
   const LRU = require('lru-cache');
   const cache = new LRU({ max: 500 }); // Limit to 500 items
   function getData(key) {
     if (!cache.has(key)) {
       cache.set(key, fetchData(key));
     }
     return cache.get(key);
   }
   ```

4. **Global Variables**:
   ```javascript
   // Leak example
   global.largeData = loadLargeData(); // Never cleaned up
   
   // Fix: Scope properly and clean up when done
   function processData() {
     const largeData = loadLargeData();
     // Process data
     // largeData goes out of scope when function exits
   }
   ```

5. **Circular References**:
   ```javascript
   // Leak example
   function createObjects() {
     const obj1 = {};
     const obj2 = {};
     obj1.ref = obj2;
     obj2.ref = obj1; // Circular reference
     return obj1;
   }
   
   // Fix: Break circular references when no longer needed
   function cleanupObjects(obj1) {
     obj1.ref.ref = null; // Break circular reference
     obj1.ref = null;
   }
   ```

**Best Practices to Prevent Memory Leaks**:

1. **Properly remove event listeners** when they're no longer needed
2. **Use weak references** when appropriate (WeakMap, WeakSet)
3. **Implement proper error handling** to prevent memory from being held by unresolved promises
4. **Limit cache sizes** using LRU (Least Recently Used) or TTL (Time To Live) strategies
5. **Be careful with closures** and ensure they don't capture unnecessary large objects
6. **Avoid global variables** for storing large amounts of data
7. **Use streams** for processing large files instead of loading them entirely into memory
8. **Implement regular testing** for memory leaks as part of your CI/CD pipeline

By combining these identification methods and addressing the common causes, you can effectively identify and fix memory leaks in Node.js applications.

### Q4: How can you optimize CPU-intensive operations in a Node.js application?

**Answer**: 

Optimizing CPU-intensive operations in Node.js is crucial because the single-threaded nature of the event loop means that long-running CPU tasks can block the entire application. Here are several strategies to optimize CPU-intensive operations:

1. **Use Worker Threads**:
   The `worker_threads` module allows you to run JavaScript in parallel threads, which is ideal for CPU-intensive tasks.
   
   ```javascript
   const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
   
   if (isMainThread) {
     // This code runs in the main thread
     const worker = new Worker(__filename, { workerData: { input: complexData } });
     
     worker.on('message', result => {
       console.log('Calculation result:', result);
     });
     
     worker.on('error', error => {
       console.error('Worker error:', error);
     });
     
     worker.on('exit', code => {
       if (code !== 0) console.error(`Worker stopped with exit code ${code}`);
     });
   } else {
     // This code runs in the worker thread
     const result = performCpuIntensiveTask(workerData.input);
     parentPort.postMessage(result);
   }
   ```

2. **Break Up Long-Running Tasks**:
   Split CPU-intensive tasks into smaller chunks and use `setImmediate()` to yield to the event loop.
   
   ```javascript
   function processLargeArray(array, batchSize = 1000) {
     let index = 0;
     
     function processBatch() {
       const end = Math.min(index + batchSize, array.length);
       
       // Process current batch
       for (let i = index; i < end; i++) {
         // Process array[i]
       }
       
       index = end;
       
       if (index < array.length) {
         // Schedule next batch with setImmediate
         setImmediate(processBatch);
       } else {
         // All done
         console.log('Processing complete');
       }
     }
     
     processBatch();
   }
   ```

3. **Use Native Modules**:
   For extremely performance-critical operations, consider using C/C++ native modules.
   
   ```javascript
   // Using a native module for image processing instead of pure JS
   const sharp = require('sharp'); // C++ based image processing
   
   sharp('input.jpg')
     .resize(300, 200)
     .toFile('output.jpg', (err) => {
       if (err) console.error(err);
       else console.log('Image resized successfully');
     });
   ```

4. **Implement Caching**:
   Cache results of expensive computations to avoid redundant processing.
   
   ```javascript
   const cache = new Map();
   
   function expensiveCalculation(input) {
     const cacheKey = JSON.stringify(input);
     
     if (cache.has(cacheKey)) {
       return cache.get(cacheKey);
     }
     
     const result = /* perform expensive calculation */;
     cache.set(cacheKey, result);
     return result;
   }
   ```

5. **Use Efficient Algorithms and Data Structures**:
   Optimize your code by using more efficient algorithms and data structures.
   
   ```javascript
   // Inefficient: O(n²) time complexity
   function findDuplicates(array) {
     const duplicates = [];
     for (let i = 0; i < array.length; i++) {
       for (let j = i + 1; j < array.length; j++) {
         if (array[i] === array[j] && !duplicates.includes(array[i])) {
           duplicates.push(array[i]);
         }
       }
     }
     return duplicates;
   }
   
   // Efficient: O(n) time complexity
   function findDuplicatesOptimized(array) {
     const seen = new Set();
     const duplicates = new Set();
     
     for (const item of array) {
       if (seen.has(item)) {
         duplicates.add(item);
       } else {
         seen.add(item);
       }
     }
     
     return [...duplicates];
   }
   ```

6. **Use Child Processes**:
   For isolated, CPU-intensive tasks, spawn separate processes.
   
   ```javascript
   const { spawn } = require('child_process');
   
   function runCpuIntensiveTask(data) {
     return new Promise((resolve, reject) => {
       const child = spawn('node', ['cpu-intensive-script.js']);
       let result = '';
       
       child.stdin.write(JSON.stringify(data));
       child.stdin.end();
       
       child.stdout.on('data', (chunk) => {
         result += chunk.toString();
       });
       
       child.on('close', (code) => {
         if (code === 0) {
           resolve(JSON.parse(result));
         } else {
           reject(new Error(`Process exited with code ${code}`));
         }
       });
     });
   }
   ```

7. **Use WebAssembly**:
   For performance-critical code, consider using WebAssembly modules compiled from languages like Rust, C++, or Go.
   
   ```javascript
   const fs = require('fs');
   
   // Load WebAssembly module
   const wasmBuffer = fs.readFileSync('./math_operations.wasm');
   WebAssembly.instantiate(wasmBuffer).then(wasmModule => {
     const { factorial } = wasmModule.instance.exports;
     
     // Use the WebAssembly function
     console.log(factorial(10)); // Much faster for large numbers
   });
   ```

8. **Profile and Optimize Hotspots**:
   Use profiling tools to identify performance bottlenecks.
   
   ```bash
   # Run Node.js with profiling enabled
   node --prof app.js
   
   # Process the profiling data
   node --prof-process isolate-0xnnnnnnnnnnnn-v8.log > processed.txt
   ```

9. **Use Streams for Data Processing**:
   Process data incrementally rather than loading everything into memory.
   
   ```javascript
   const fs = require('fs');
   const csv = require('csv-parser');
   
   fs.createReadStream('large-file.csv')
     .pipe(csv())
     .on('data', (row) => {
       // Process each row individually
     })
     .on('end', () => {
       console.log('CSV file successfully processed');
     });
   ```

10. **Consider Horizontal Scaling**:
    For production applications, distribute CPU-intensive work across multiple Node.js instances or services.

By applying these strategies, you can significantly improve the performance of CPU-intensive operations in Node.js while maintaining the responsiveness of your application.

### Q5: What are some best practices for optimizing I/O operations in Node.js?

**Answer**: 

Optimizing I/O operations is crucial for Node.js applications since I/O is typically the main performance bottleneck. Here are best practices for optimizing I/O operations:

1. **Use Streams for Data Processing**:
   Process data incrementally rather than loading everything into memory, especially for large files or network responses.
   
   ```javascript
   // Inefficient: Loads entire file into memory
   fs.readFile('large-file.txt', (err, data) => {
     if (err) throw err;
     processData(data);
   });
   
   // Efficient: Processes data in chunks
   fs.createReadStream('large-file.txt')
     .pipe(new Transform({
       transform(chunk, encoding, callback) {
         // Process each chunk
         const processed = processChunk(chunk);
         callback(null, processed);
       }
     }))
     .pipe(fs.createWriteStream('output-file.txt'));
   ```

2. **Implement Connection Pooling**:
   Reuse connections to databases and external services instead of creating new ones for each request.
   
   ```javascript
   // Database connection pooling example with pg
   const { Pool } = require('pg');
   
   const pool = new Pool({
     host: 'localhost',
     database: 'mydb',
     user: 'user',
     password: 'password',
     max: 20, // Maximum number of clients in the pool
     idleTimeoutMillis: 30000 // Close idle clients after 30 seconds
   });
   
   async function query(text, params) {
     const client = await pool.connect();
     try {
       return await client.query(text, params);
     } finally {
       client.release(); // Return client to the pool
     }
   }
   ```

3. **Use Batching for Multiple Operations**:
   Combine multiple operations into a single request to reduce network overhead.
   
   ```javascript
   // Inefficient: Multiple individual database inserts
   for (const item of items) {
     await db.query('INSERT INTO items (name, value) VALUES ($1, $2)', [item.name, item.value]);
   }
   
   // Efficient: Batch insert
   const values = items.map(item => `('${item.name}', ${item.value})`).join(', ');
   await db.query(`INSERT INTO items (name, value) VALUES ${values}`);
   ```

4. **Implement Caching**:
   Cache frequently accessed data to reduce I/O operations.
   
   ```javascript
   const NodeCache = require('node-cache');
   const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes TTL
   
   async function getUserData(userId) {
     const cacheKey = `user:${userId}`;
     
     // Check cache first
     const cachedData = cache.get(cacheKey);
     if (cachedData) return cachedData;
     
     // If not in cache, fetch from database
     const userData = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
     
     // Store in cache for future requests
     cache.set(cacheKey, userData);
     return userData;
   }
   ```

5. **Use Asynchronous I/O Methods**:
   Always use asynchronous methods for I/O operations to avoid blocking the event loop.
   
   ```javascript
   // Bad: Blocks the event loop
   const data = fs.readFileSync('file.txt');
   processData(data);
   
   // Good: Non-blocking
   fs.readFile('file.txt', (err, data) => {
     if (err) throw err;
     processData(data);
   });
   
   // Better: Using promises and async/await
   const { readFile } = require('fs').promises;
   
   async function processFile() {
     try {
       const data = await readFile('file.txt');
       processData(data);
     } catch (err) {
       console.error('Error reading file:', err);
     }
   }
   ```

6. **Implement Proper Error Handling and Retries**:
   Handle network failures gracefully with appropriate retry mechanisms.
   
   ```javascript
   async function fetchWithRetry(url, options = {}, retries = 3, backoff = 300) {
     try {
       return await fetch(url, options);
     } catch (err) {
       if (retries <= 0) throw err;
       
       await new Promise(resolve => setTimeout(resolve, backoff));
       return fetchWithRetry(url, options, retries - 1, backoff * 2);
     }
   }
   ```

7. **Use Keep-Alive Connections**:
   Maintain persistent connections for HTTP requests to reduce connection establishment overhead.
   
   ```javascript
   const http = require('http');
   const agent = new http.Agent({ keepAlive: true });
   
   function makeRequest(options) {
     return new Promise((resolve, reject) => {
       const req = http.request({
         ...options,
         agent // Use keep-alive agent
       }, (res) => {
         let data = '';
         res.on('data', chunk => { data += chunk; });
         res.on('end', () => { resolve(data); });
       });
       
       req.on('error', reject);
       req.end();
     });
   }
   ```

8. **Use Compression**:
   Compress data to reduce network transfer size and time.
   
   ```javascript
   const express = require('express');
   const compression = require('compression');
   const app = express();
   
   // Use compression middleware
   app.use(compression());
   
   app.get('/large-data', (req, res) => {
     // Response will be automatically compressed
     res.send(largeDataObject);
   });
   ```

9. **Implement Pagination**:
   Return data in smaller chunks instead of large payloads.
   
   ```javascript
   app.get('/api/users', async (req, res) => {
     const page = parseInt(req.query.page) || 1;
     const limit = parseInt(req.query.limit) || 20;
     const offset = (page - 1) * limit;
     
     const users = await db.query(
       'SELECT * FROM users ORDER BY id LIMIT $1 OFFSET $2',
       [limit, offset]
     );
     
     const total = await db.query('SELECT COUNT(*) FROM users');
     
     res.json({
       users,
       pagination: {
         total: total.rows[0].count,
         page,
         limit,
         pages: Math.ceil(total.rows[0].count / limit)
       }
     });
   });
   ```

10. **Use Appropriate Data Serialization**:
    Choose the right serialization format based on your needs (JSON, Protocol Buffers, MessagePack, etc.).
    
    ```javascript
    // For internal services, consider Protocol Buffers for efficiency
    const protobuf = require('protobufjs');
    
    // Load the protocol definition
    const root = protobuf.loadSync('message.proto');
    const Message = root.lookupType('mypackage.Message');
    
    // Serialize data (much more efficient than JSON for large datasets)
    const payload = { id: 123, name: 'Test', values: [1, 2, 3, 4, 5] };
    const message = Message.create(payload);
    const buffer = Message.encode(message).finish();
    
    // Send the binary data
    sendData(buffer);
    ```

11. **Optimize Database Queries**:
    Use indexes, optimize query patterns, and select only the data you need.
    
    ```javascript
    // Inefficient: Selects all columns
    const users = await db.query('SELECT * FROM users WHERE active = true');
    
    // Efficient: Selects only needed columns
    const users = await db.query('SELECT id, name, email FROM users WHERE active = true');
    ```

12. **Use Prefetching and Preloading**:
    Anticipate and load data before it's needed for critical paths.
    
    ```javascript
    // When user views a product, preload related products
    app.get('/api/products/:id', async (req, res) => {
      const productId = req.params.id;
      
      // Main query for requested product
      const productPromise = db.query('SELECT * FROM products WHERE id = $1', [productId]);
      
      // Prefetch related products in parallel
      const relatedProductsPromise = db.query(
        'SELECT id, name, price FROM products WHERE category_id = (SELECT category_id FROM products WHERE id = $1) AND id != $1 LIMIT 5',
        [productId]
      );
      
      // Wait for both queries to complete
      const [product, relatedProducts] = await Promise.all([productPromise, relatedProductsPromise]);
      
      res.json({
        product: product.rows[0],
        relatedProducts: relatedProducts.rows
      });
    });
    ```

By implementing these best practices, you can significantly improve I/O performance in your Node.js applications, resulting in better response times, higher throughput, and improved scalability.

## Coding Exercises

### Exercise 1: Event Loop Visualization

Create a script that demonstrates the order of execution for different types of timers and I/O operations in the Node.js event loop.

**Instructions**:
1. Use `setTimeout()`, `setImmediate()`, `process.nextTick()`, and a file I/O operation
2. Log the order of execution for each callback
3. Explain why the callbacks execute in the observed order

### Exercise 2: Memory Leak Detection

Create a simple Express server with a deliberate memory leak, then implement monitoring to detect and fix the leak.

**Instructions**:
1. Create an Express server with an endpoint that has a memory leak (e.g., storing data in a global array without limits)
2. Implement memory usage monitoring using `process.memoryUsage()`
3. Add an endpoint to trigger garbage collection and log memory stats
4. Fix the memory leak and demonstrate the improvement

### Exercise 3: CPU-Intensive Task Optimization

Implement a CPU-intensive task (e.g., calculating Fibonacci numbers) and optimize it using worker threads.

**Instructions**:
1. Create a function that calculates Fibonacci numbers recursively (intentionally inefficient)
2. Implement an endpoint that uses this function directly (blocking the event loop)
3. Create a worker thread implementation that offloads the calculation
4. Compare the performance and event loop impact of both approaches

## Additional Resources

- [Node.js Event Loop Documentation](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [Node.js Performance Best Practices](https://nodejs.org/en/docs/guides/dont-block-the-event-loop/)
- [Node.js Debugging Guide](https://nodejs.org/en/docs/guides/debugging-getting-started/)
- [Worker Threads Documentation](https://nodejs.org/api/worker_threads.html)
- [Memory Management in V8](https://v8.dev/blog/trash-talk)