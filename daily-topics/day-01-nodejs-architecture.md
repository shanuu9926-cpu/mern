# Day 1: Node.js Architecture & Core Modules

## Topic Overview

Node.js is a JavaScript runtime built on Chrome's V8 JavaScript engine. It uses an event-driven, non-blocking I/O model that makes it lightweight and efficient, perfect for data-intensive real-time applications that run across distributed devices.

## Detailed Explanation

### Node.js Architecture

Node.js operates on a single-threaded event loop model with non-blocking I/O calls, allowing it to support thousands of concurrent connections without incurring the cost of thread context switching. The architecture consists of several key components:

1. **V8 Engine**: Google's open-source JavaScript engine that compiles JavaScript directly to native machine code before executing it. It handles memory allocation, garbage collection, and provides the data types, operators, objects, and functions.

2. **Libuv**: A multi-platform support library that provides the event loop, asynchronous I/O, and other core functionality. It abstracts operations like file system access, networking, concurrency, etc.

3. **Core Modules**: Built-in modules that provide essential functionality (HTTP, FS, Path, etc.).

4. **C++ Bindings**: Allow JavaScript to communicate with the underlying operating system.

5. **Event Loop**: The mechanism that allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded.



Answering the Interview Question for Students
When teaching your students how to answer “Explain the event loop in Node.js and how it works,” coach them to structure their response like this:

Define the Event Loop: “The event loop is the mechanism in Node.js that enables non-blocking I/O operations, allowing it to handle multiple tasks efficiently despite being single-threaded.”
Explain Non-Blocking I/O: “Instead of waiting for tasks like file reading or network requests to complete, Node.js offloads them to the operating system or Libuv’s thread pool and continues processing other tasks.”
Describe the Phases: “The event loop runs in a cycle with phases like:

Timers: For setTimeout and setInterval.
Poll: For I/O operations like file or network requests.
Check: For setImmediate callbacks.
Close: For cleanup tasks like closing connections.”


Give an Example: “For example, if you read a file with fs.readFile, the event loop delegates the task and moves on. When the file is read, the callback is added to the poll phase for execution.”
Highlight Benefits: “This makes Node.js ideal for scalable, I/O-heavy apps like web servers or real-time chat systems.”



### Event Loop Phases

The event loop operates in the following phases:

1. **Timers**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`
2. **Pending callbacks**: Executes I/O callbacks deferred to the next loop iteration
3. **Idle, prepare**: Used internally
4. **Poll**: Retrieves new I/O events; executes I/O related callbacks
5. **Check**: Executes callbacks scheduled by `setImmediate()`
6. **Close callbacks**: Executes close event callbacks (e.g., `socket.on('close', ...)`)

### Core Modules

Node.js comes with several built-in modules that provide essential functionality:

1. **fs (File System)**: Provides an API for interacting with the file system
2. **http/https**: For creating HTTP/HTTPS servers and making HTTP/HTTPS requests
3. **path**: Utilities for working with file and directory paths
4. **os**: Provides operating system-related utility methods
5. **events**: For handling and working with events
6. **stream**: For handling streaming data
7. **util**: Utility functions for developers
8. **crypto**: Cryptographic functionality
9. **buffer**: For handling binary data
10. **url**: For parsing and resolving URLs

## Interview Questions & Answers

### Q1: Explain the event loop in Node.js and how it works.

**Answer**: The event loop is a mechanism that allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded. It works by offloading operations to the system kernel whenever possible and executing callbacks when operations complete.

The event loop goes through several phases in each iteration:
1. Timers: Executes callbacks scheduled by setTimeout() and setInterval()
2. Pending callbacks: Executes I/O callbacks deferred from the previous iteration
3. Idle, prepare: Used internally by Node.js
4. Poll: Retrieves new I/O events and executes I/O related callbacks
5. Check: Executes setImmediate() callbacks
6. Close callbacks: Executes close event callbacks

This design allows Node.js to handle thousands of concurrent connections with a single thread, making it memory-efficient and suitable for I/O-bound applications.

### Q2: What is the difference between process.nextTick() and setImmediate()?

**Answer**: Both `process.nextTick()` and `setImmediate()` are used to schedule callbacks to be executed asynchronously, but they work differently:

- `process.nextTick()`: Callbacks are executed after the current operation completes, regardless of the current phase of the event loop, but before the event loop continues. It has higher priority and will execute before any I/O events or timers.

- `setImmediate()`: Callbacks are executed in the check phase of the event loop, which comes after the poll phase. This means I/O events may be processed before a setImmediate callback.

In practice, `process.nextTick()` callbacks are processed immediately after the current operation, even before the event loop proceeds to the next phase, while `setImmediate()` callbacks are processed in the next iteration of the event loop.

### Q3: How does Node.js handle concurrency with a single thread?

**Answer**: Node.js handles concurrency with a single thread through its event-driven, non-blocking I/O model:

1. **Event Loop**: The single thread runs an event loop that processes incoming requests and events.

2. **Non-blocking I/O**: When an I/O operation is initiated, Node.js doesn't wait for it to complete. Instead, it registers a callback and continues processing other requests.

3. **Libuv**: This library provides a thread pool for handling operations that can't be executed asynchronously at the OS level.

4. **Asynchronous APIs**: Node.js core APIs are designed to be non-blocking, using callbacks, promises, or async/await patterns.

This approach allows Node.js to handle thousands of concurrent connections efficiently without creating a separate thread for each connection, which would consume more memory and CPU resources.

### Q4: What are Buffers in Node.js and when would you use them?

**Answer**: Buffers in Node.js are instances of the Buffer class, which are designed to handle binary data. They represent a fixed-length sequence of bytes and provide a way to work with binary data directly.

You would use Buffers when:
1. **Reading files**: When reading binary files like images or videos
2. **Network operations**: When receiving binary data over TCP/UDP sockets
3. **Cryptographic operations**: When working with binary data in encryption/decryption
4. **Manipulating binary data**: When you need to modify binary data directly
5. **Working with character encodings**: When converting between different character encodings

Buffers are particularly useful when dealing with I/O operations or when working with data that can't be represented as UTF-8 encoded strings.

### Q5: Explain the difference between synchronous and asynchronous methods in Node.js core modules.

**Answer**: Node.js core modules often provide both synchronous and asynchronous versions of methods:

**Synchronous methods**:
- Block the event loop until the operation completes
- Usually have names ending with 'Sync' (e.g., `fs.readFileSync()`)  
- Return values directly and throw exceptions on errors
- Easier to understand and debug
- Should only be used during application initialization or for simple scripts where blocking isn't a concern

**Asynchronous methods**:
- Don't block the event loop
- Accept a callback function or return a Promise (in newer APIs)
- Allow the application to continue processing while I/O operations are in progress
- Better for production applications as they don't block the single thread
- More complex error handling patterns

For example, in the `fs` module:
```javascript
// Synchronous (blocking)  
const data = fs.readFileSync('/path/to/file', 'utf8');  
console.log(data);  

// Asynchronous (non-blocking)  
fs.readFile('/path/to/file', 'utf8', (err, data) => {  
  if (err) throw err;  
  console.log(data);  
});
```

## Coding Exercises

### Exercise 1: Create a Simple HTTP Server

Create a basic HTTP server that responds with "Hello, World!" when accessed.

**Instructions**:
1. Use the `http` core module
2. Create a server that listens on port 3000
3. Respond with "Hello, World!" for all requests
4. Include proper headers for text/plain content

### Exercise 2: File System Operations

Create a script that demonstrates both synchronous and asynchronous file operations.

**Instructions**:
1. Use the `fs` core module
2. Create a new file synchronously with some content
3. Read the file asynchronously and log its contents
4. Append additional content to the file asynchronously
5. Read the updated file synchronously and log its contents

### Exercise 3: Custom Event Emitter

Create a custom event emitter that simulates a simple logging system.

**Instructions**:
1. Use the `events` core module
2. Create a custom Logger class that extends EventEmitter
3. Implement methods for info, warn, and error logs that emit corresponding events
4. Set up listeners for each event type that log messages with timestamps
5. Demonstrate the logger by triggering various log events

## Additional Resources

- [Node.js Official Documentation](https://nodejs.org/en/docs/)
- [Node.js Event Loop Explained](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [Understanding the Node.js Event Loop](https://blog.risingstack.com/node-js-at-scale-understanding-node-js-event-loop/)
- [Node.js Core Modules Reference](https://nodejs.org/api/)