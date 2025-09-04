/**
 * Day 12 Exercises: Microservices Architecture
 * 
 * These exercises will help you understand and implement key concepts of microservices architecture
 * using Node.js. You'll build a simple microservices system with multiple services that communicate
 * with each other.
 */

/**
 * Exercise 1: Create a Basic Microservice
 * 
 * Implement a simple user service microservice with the following features:
 * - Express server with RESTful API endpoints for CRUD operations
 * - MongoDB connection for data persistence
 * - Basic error handling and logging
 * - Health check endpoint
 * 
 * Requirements:
 * - Create a new directory called 'user-service'
 * - Implement the service with proper folder structure
 * - Include package.json with necessary dependencies
 * - Implement user model with fields: name, email, password (hashed), role
 * - Implement API endpoints: GET /users, GET /users/:id, POST /users, PUT /users/:id, DELETE /users/:id
 * - Implement GET /health endpoint that returns service status
 */

/**
 * Exercise 2: Implement an API Gateway
 * 
 * Create an API Gateway that routes requests to the appropriate microservice.
 * 
 * Requirements:
 * - Create a new directory called 'api-gateway'
 * - Implement routing to the user service created in Exercise 1
 * - Add basic authentication middleware
 * - Implement request logging
 * - Add rate limiting to protect services
 * - Implement simple circuit breaker pattern
 */

/**
 * Exercise 3: Service Discovery Implementation
 * 
 * Implement a simple service discovery mechanism.
 * 
 * Requirements:
 * - Create a new directory called 'service-registry'
 * - Implement a service that allows other services to register themselves
 * - Implement endpoints: POST /register, GET /services, GET /services/:name
 * - Modify the user service to register itself with the registry on startup
 * - Update the API gateway to discover services through the registry
 */

/**
 * Exercise 4: Event-Driven Communication
 * 
 * Implement event-driven communication between microservices using a message broker.
 * 
 * Requirements:
 * - Create a new directory called 'notification-service'
 * - Set up a simple notification service that listens for events
 * - Modify the user service to publish events when users are created/updated/deleted
 * - Use RabbitMQ or another message broker for communication
 * - Implement proper error handling and retry logic
 */

/**
 * Exercise 5: Containerization with Docker
 * 
 * Containerize all the microservices created in the previous exercises.
 * 
 * Requirements:
 * - Create Dockerfiles for each service
 * - Create a docker-compose.yml file to run all services together
 * - Configure proper networking between containers
 * - Set up environment variables for configuration
 * - Implement volume mounting for persistent data
 */

/**
 * Bonus Exercise: Distributed Tracing
 * 
 * Implement distributed tracing across your microservices.
 * 
 * Requirements:
 * - Add OpenTelemetry instrumentation to all services
 * - Configure a Jaeger or Zipkin instance for collecting traces
 * - Ensure proper context propagation between services
 * - Add custom spans for important operations
 * - Visualize and analyze traces
 */

// Note: These exercises are meant to be implemented as separate projects in different directories.
// The actual implementation will require multiple files and proper project structure.