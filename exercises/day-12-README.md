# Day 12: Microservices Architecture - Exercise Instructions

## Overview

In these exercises, you'll build a simple microservices ecosystem using Node.js. You'll implement multiple services that communicate with each other, an API gateway, service discovery, event-driven communication, and containerization.

## Prerequisites

- Node.js and npm installed
- MongoDB installed locally or access to a MongoDB instance
- Docker and Docker Compose installed (for Exercise 5)
- Basic understanding of Express.js and RESTful APIs
- Familiarity with asynchronous JavaScript

## Required Dependencies

You'll need various packages for different services. Here are the core ones:

```bash
# Core dependencies for all services
npm install express mongoose winston cors helmet

# For API Gateway
npm install http-proxy-middleware express-rate-limit jsonwebtoken opossum

# For Event-Driven Communication
npm install amqplib

# For Distributed Tracing (Bonus)
npm install @opentelemetry/api @opentelemetry/sdk-node @opentelemetry/auto-instrumentations-node @opentelemetry/exporter-jaeger
```

## Exercise 1: Create a Basic Microservice

Implement a user service with the following structure:

```
user-service/
├── src/
│   ├── api/
│   │   ├── controllers/
│   │   │   └── userController.js
│   │   ├── middlewares/
│   │   │   └── errorMiddleware.js
│   │   └── routes/
│   │       ├── userRoutes.js
│   │       └── healthRoutes.js
│   ├── config/
│   │   └── index.js
│   ├── models/
│   │   └── userModel.js
│   ├── utils/
│   │   └── logger.js
│   └── app.js
├── package.json
└── .env
```

**Tasks:**

1. Create the directory structure shown above
2. Implement the user model with fields: name, email, password (hashed), role
3. Create CRUD API endpoints for users
4. Implement a health check endpoint
5. Add proper error handling and logging
6. Test your service using Postman or curl

## Exercise 2: Implement an API Gateway

Create an API gateway that routes requests to your user service:

```
api-gateway/
├── src/
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   └── loggerMiddleware.js
│   ├── routes/
│   │   └── index.js
│   ├── utils/
│   │   ├── circuitBreaker.js
│   │   └── logger.js
│   └── app.js
├── package.json
└── .env
```

**Tasks:**

1. Create the directory structure shown above
2. Implement request routing to the user service
3. Add authentication middleware using JWT
4. Implement request logging
5. Add rate limiting to protect services
6. Implement a simple circuit breaker pattern
7. Test the gateway by accessing user service endpoints through it

## Exercise 3: Service Discovery Implementation

Implement a simple service registry:

```
service-registry/
├── src/
│   ├── models/
│   │   └── serviceModel.js
│   ├── routes/
│   │   └── registryRoutes.js
│   ├── utils/
│   │   └── logger.js
│   └── app.js
├── package.json
└── .env
```

**Tasks:**

1. Create the directory structure shown above
2. Implement a service that allows other services to register themselves
3. Create endpoints for registering, listing, and finding services
4. Modify the user service to register itself with the registry on startup
5. Update the API gateway to discover services through the registry
6. Test the complete flow with service registration and discovery

## Exercise 4: Event-Driven Communication

Implement event-driven communication between services:

```
notification-service/
├── src/
│   ├── config/
│   │   └── index.js
│   ├── events/
│   │   ├── consumers.js
│   │   └── handlers.js
│   ├── utils/
│   │   └── logger.js
│   └── app.js
├── package.json
└── .env
```

**Tasks:**

1. Create the directory structure shown above
2. Set up a simple notification service that listens for events
3. Modify the user service to publish events when users are created/updated/deleted
4. Use RabbitMQ or another message broker for communication
5. Implement proper error handling and retry logic
6. Test the event flow by creating/updating/deleting users and observing notifications

## Exercise 5: Containerization with Docker

Containerize all the microservices:

**Tasks:**

1. Create Dockerfiles for each service
2. Create a docker-compose.yml file to run all services together
3. Configure proper networking between containers
4. Set up environment variables for configuration
5. Implement volume mounting for persistent data
6. Build and run your containerized microservices ecosystem

## Bonus Exercise: Distributed Tracing

Implement distributed tracing across your microservices:

**Tasks:**

1. Add OpenTelemetry instrumentation to all services
2. Configure a Jaeger or Zipkin instance for collecting traces
3. Ensure proper context propagation between services
4. Add custom spans for important operations
5. Visualize and analyze traces

## Submission

Submit your completed exercises as a GitHub repository with the following:

1. Source code for all services
2. README.md with setup and running instructions
3. Screenshots or recordings demonstrating the functionality
4. Brief explanation of your implementation choices

## Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)
- [RabbitMQ Tutorials](https://www.rabbitmq.com/getstarted.html)
- [Docker Documentation](https://docs.docker.com/)
- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)