# Day 12: Microservices Architecture

## Topic Overview

Microservices architecture is an approach to application development where a large application is built as a suite of small, independently deployable services. This architectural style has gained significant popularity in recent years as organizations seek more agile, scalable, and maintainable systems. Today, we'll explore the fundamentals of microservices, their benefits and challenges, implementation patterns, and best practices for Node.js developers.

## Detailed Explanation

### 1. Microservices Fundamentals

#### What are Microservices?

Microservices architecture is a method of developing software applications as a suite of small, independently deployable, modular services. Each service runs a unique process and communicates through well-defined, lightweight mechanisms (typically HTTP/REST APIs or messaging) to serve business goals.

#### Key Characteristics of Microservices

- **Service Independence**: Each microservice can be developed, deployed, and scaled independently
- **Single Responsibility**: Each service focuses on solving one specific business problem
- **Decentralized Data Management**: Each service manages its own database
- **Resilience**: Failure in one service doesn't bring down the entire system
- **Scalability**: Individual services can be scaled based on demand
- **Technology Diversity**: Different services can use different technologies
- **Automated Deployment**: CI/CD pipelines for frequent, reliable deployments
- **Domain-Driven Design**: Services are organized around business capabilities

#### Monolithic vs. Microservices Architecture

| Aspect | Monolithic Architecture | Microservices Architecture |
|--------|-------------------------|----------------------------|
| Structure | Single, unified codebase | Multiple independent services |
| Development | Simpler initial development | More complex initial setup |
| Deployment | Deploy entire application | Deploy individual services |
| Scaling | Scale entire application | Scale individual services as needed |
| Technology | Single technology stack | Can use different technologies per service |
| Team Organization | Centralized teams | Cross-functional teams per service |
| Failure Impact | Entire system affected | Limited to specific services |
| Data Management | Shared database | Database per service |
| Communication | In-process function calls | Network calls (APIs, message queues) |
| Testing | Simpler end-to-end testing | More complex integration testing |

### 2. Benefits and Challenges of Microservices

#### Benefits

1. **Scalability**: Independent scaling of services based on demand
2. **Flexibility**: Freedom to use different technologies for different services
3. **Resilience**: Failure isolation prevents system-wide outages
4. **Maintainability**: Smaller, focused codebases are easier to understand and maintain
5. **Deployment**: Faster, lower-risk deployments of individual services
6. **Team Organization**: Enables autonomous, cross-functional teams
7. **Innovation**: Easier to experiment with new technologies or approaches

#### Challenges

1. **Distributed System Complexity**: Managing network communication, latency, and failures
2. **Data Consistency**: Maintaining consistency across multiple databases
3. **Testing**: More complex integration and end-to-end testing
4. **Deployment**: Managing deployment of multiple services
5. **Monitoring**: Need for comprehensive monitoring across services
6. **Service Discovery**: Services need to find and communicate with each other
7. **Security**: More complex security implementation across services
8. **Debugging**: Tracing issues across multiple services

### 3. Microservices Patterns and Implementation

#### Core Patterns

1. **API Gateway Pattern**
   - Single entry point for all client requests
   - Handles routing, aggregation, and protocol translation
   - Simplifies client interaction with multiple services
   - Example implementation in Node.js:

```javascript
// Simple API Gateway using Express.js
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();

// Authentication middleware
app.use((req, res, next) => {
  // Validate JWT token, check permissions, etc.
  const isAuthenticated = validateToken(req.headers.authorization);
  if (!isAuthenticated) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});

// Route to User Service
app.use('/api/users', createProxyMiddleware({
  target: 'http://user-service:3001',
  changeOrigin: true,
  pathRewrite: { '^/api/users': '/users' }
}));

// Route to Product Service
app.use('/api/products', createProxyMiddleware({
  target: 'http://product-service:3002',
  changeOrigin: true,
  pathRewrite: { '^/api/products': '/products' }
}));

// Route to Order Service
app.use('/api/orders', createProxyMiddleware({
  target: 'http://order-service:3003',
  changeOrigin: true,
  pathRewrite: { '^/api/orders': '/orders' }
}));

app.listen(3000, () => {
  console.log('API Gateway running on port 3000');
});

function validateToken(token) {
  // Token validation logic
  return true; // Simplified for example
}
```

2. **Service Discovery Pattern**
   - Mechanism for services to find each other
   - Can be client-side or server-side discovery
   - Often implemented using tools like Consul, etcd, or Kubernetes
   - Example using Node.js with Consul:

```javascript
const Consul = require('consul');

// Initialize Consul client
const consul = new Consul({
  host: 'consul-server',
  port: 8500
});

// Register service
function registerService() {
  consul.agent.service.register({
    name: 'product-service',
    id: 'product-service-1',
    address: process.env.SERVICE_HOST || 'localhost',
    port: parseInt(process.env.SERVICE_PORT || '3002'),
    tags: ['api', 'products'],
    check: {
      http: `http://${process.env.SERVICE_HOST || 'localhost'}:${process.env.SERVICE_PORT || '3002'}/health`,
      interval: '10s',
      timeout: '5s'
    }
  }, (err) => {
    if (err) throw err;
    console.log('Service registered with Consul');
  });
}

// Discover service
async function discoverService(serviceName) {
  return new Promise((resolve, reject) => {
    consul.catalog.service.nodes(serviceName, (err, result) => {
      if (err) return reject(err);
      if (!result || result.length === 0) {
        return reject(new Error(`Service ${serviceName} not found`));
      }
      // Simple load balancing - random selection
      const service = result[Math.floor(Math.random() * result.length)];
      resolve(`http://${service.ServiceAddress}:${service.ServicePort}`);
    });
  });
}

// Example usage
async function callUserService() {
  try {
    const userServiceUrl = await discoverService('user-service');
    const response = await fetch(`${userServiceUrl}/users/1`);
    const userData = await response.json();
    return userData;
  } catch (error) {
    console.error('Error calling user service:', error);
    throw error;
  }
}
```

3. **Circuit Breaker Pattern**
   - Prevents cascading failures across services
   - Monitors for failures and "trips" when threshold is reached
   - Provides fallback behavior during failures
   - Example using Node.js with Opossum:

```javascript
const CircuitBreaker = require('opossum');
const axios = require('axios');

// Function to call user service
async function getUserById(id) {
  const response = await axios.get(`http://user-service:3001/users/${id}`);
  return response.data;
}

// Create circuit breaker
const breaker = new CircuitBreaker(getUserById, {
  timeout: 3000, // If function takes longer than 3 seconds, trigger a failure
  errorThresholdPercentage: 50, // When 50% of requests fail, trip the circuit
  resetTimeout: 30000 // After 30 seconds, try again
});

// Add listeners
breaker.on('open', () => console.log('Circuit breaker opened'));
breaker.on('close', () => console.log('Circuit breaker closed'));
breaker.on('halfOpen', () => console.log('Circuit breaker half-open'));

// Fallback function
breaker.fallback(() => ({ id: 'unknown', name: 'Unknown User', fallback: true }));

// Example usage in an Express route
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await breaker.fire(req.params.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Service unavailable' });
  }
});
```

4. **Database per Service Pattern**
   - Each service has its own database
   - Ensures loose coupling between services
   - Allows for appropriate database technology per service
   - Example service with its own MongoDB database:

```javascript
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

// Connect to service-specific database
mongoose.connect('mongodb://localhost:27017/product-service', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Product schema and model
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  category: String,
  inStock: Boolean
});

const Product = mongoose.model('Product', productSchema);

// CRUD endpoints
app.get('/products', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(3002, () => {
  console.log('Product service running on port 3002');
});
```

5. **Event-Driven Communication Pattern**
   - Services communicate through events
   - Enables loose coupling and asynchronous processing
   - Often implemented using message brokers like RabbitMQ or Kafka
   - Example using Node.js with RabbitMQ:

```javascript
const amqp = require('amqplib');

// Publisher (Order Service)
async function publishOrderCreatedEvent(order) {
  try {
    const connection = await amqp.connect('amqp://rabbitmq:5672');
    const channel = await connection.createChannel();
    const exchange = 'order_events';
    
    await channel.assertExchange(exchange, 'topic', { durable: true });
    
    const routingKey = 'order.created';
    const message = Buffer.from(JSON.stringify(order));
    
    channel.publish(exchange, routingKey, message, { persistent: true });
    console.log(`Order created event published for order ${order.id}`);
    
    setTimeout(() => {
      connection.close();
    }, 500);
  } catch (error) {
    console.error('Error publishing event:', error);
  }
}

// Consumer (Inventory Service)
async function setupOrderCreatedConsumer() {
  try {
    const connection = await amqp.connect('amqp://rabbitmq:5672');
    const channel = await connection.createChannel();
    const exchange = 'order_events';
    const queue = 'inventory_order_created';
    const routingKey = 'order.created';
    
    await channel.assertExchange(exchange, 'topic', { durable: true });
    await channel.assertQueue(queue, { durable: true });
    await channel.bindQueue(queue, exchange, routingKey);
    
    console.log('Waiting for order created events...');
    
    channel.consume(queue, async (message) => {
      if (message !== null) {
        const order = JSON.parse(message.content.toString());
        console.log(`Processing order ${order.id} to update inventory`);
        
        try {
          // Update inventory logic
          await updateInventory(order.items);
          channel.ack(message);
        } catch (error) {
          console.error('Error processing order:', error);
          // Nack with requeue if processing failed
          channel.nack(message, false, true);
        }
      }
    });
  } catch (error) {
    console.error('Error setting up consumer:', error);
  }
}

async function updateInventory(items) {
  // Logic to update inventory based on order items
  for (const item of items) {
    console.log(`Reducing inventory for product ${item.productId} by ${item.quantity}`);
    // Update inventory in database
  }
}

// Initialize consumer
setupOrderCreatedConsumer();
```

### 4. Implementing Microservices in Node.js

#### Service Structure

A typical Node.js microservice might have the following structure:

```
service-name/
├── src/
│   ├── api/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   └── validators/
│   ├── config/
│   ├── models/
│   ├── services/
│   ├── utils/
│   └── app.js
├── tests/
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

#### Inter-Service Communication

Services can communicate using:

1. **REST APIs**: Synchronous HTTP-based communication
2. **GraphQL**: Flexible query language for APIs
3. **gRPC**: High-performance RPC framework
4. **Message Queues**: Asynchronous communication via RabbitMQ, Kafka, etc.
5. **Event Streaming**: Real-time event processing with Kafka, Redis Streams, etc.

#### Example: Simple User Service

```javascript
// src/app.js
const express = require('express');
const mongoose = require('mongoose');
const userRoutes = require('./api/routes/userRoutes');
const healthRoutes = require('./api/routes/healthRoutes');
const { errorHandler } = require('./api/middlewares/errorMiddleware');
const config = require('./config');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to database
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/health', healthRoutes);
app.use('/users', userRoutes);

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = config.port || 3000;
app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});

module.exports = app;
```

```javascript
// src/models/userModel.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
```

```javascript
// src/api/controllers/userController.js
const User = require('../../models/userModel');

// Get all users
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// Create new user
exports.createUser = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const user = new User({
      email,
      password,
      name,
      role
    });
    
    await user.save();
    
    // Publish user created event
    // publishUserCreatedEvent(user);
    
    res.status(201).json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    });
  } catch (error) {
    next(error);
  }
};

// Update user
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, active } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (active !== undefined) user.active = active;
    
    await user.save();
    
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      active: user.active
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await User.deleteOne({ _id: req.params.id });
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};
```

```javascript
// src/api/routes/userRoutes.js
const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
```// src/app.js
const express = require('express');
const mongoose = require('mongoose');
const userRoutes = require('./api/routes/userRoutes');
const healthRoutes = require('./api/routes/healthRoutes');
const { errorHandler } = require('./api/middlewares/errorMiddleware');
const config = require('./config');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to database
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/health', healthRoutes);
app.use('/users', userRoutes);

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = config.port || 3000;
app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});

module.exports = app;
```

```javascript
// src/models/userModel.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  active: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
```

```javascript
// src/api/controllers/userController.js
const User = require('../../models/userModel');

// Get all users
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// Create new user
exports.createUser = async (req, res, next) => {
  try {
    const { email, password, name, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const user = new User({
      email,
      password,
      name,
      role
    });
    
    await user.save();
    
    // Publish user created event
    // publishUserCreatedEvent(user);
    
    res.status(201).json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role
    });
  } catch (error) {
    next(error);
  }
};

// Update user
exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, active } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (active !== undefined) user.active = active;
    
    await user.save();
    
    res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      active: user.active
    });
  } catch (error) {
    next(error);
  }
};

// Delete user
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await User.deleteOne({ _id: req.params.id });
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};
```

```javascript
// src/api/routes/userRoutes.js
const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
```

### 5. Containerization and Orchestration

Microservices are typically deployed using containers and orchestration tools:

#### Docker for Containerization

Example Dockerfile for a Node.js microservice:

```dockerfile
FROM node:16-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/app.js"]
```

#### Docker Compose for Local Development

```yaml
version: '3'

services:
  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
    depends_on:
      - user-service
      - product-service
      - order-service

  user-service:
    build: ./user-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - MONGO_URI=mongodb://mongo-user:27017/user-service
    depends_on:
      - mongo-user

  product-service:
    build: ./product-service
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=development
      - MONGO_URI=mongodb://mongo-product:27017/product-service
    depends_on:
      - mongo-product

  order-service:
    build: ./order-service
    ports:
      - "3003:3003"
    environment:
      - NODE_ENV=development
      - MONGO_URI=mongodb://mongo-order:27017/order-service
      - RABBITMQ_URI=amqp://rabbitmq:5672
    depends_on:
      - mongo-order
      - rabbitmq

  mongo-user:
    image: mongo:4
    volumes:
      - mongo-user-data:/data/db

  mongo-product:
    image: mongo:4
    volumes:
      - mongo-product-data:/data/db

  mongo-order:
    image: mongo:4
    volumes:
      - mongo-order-data:/data/db

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"

volumes:
  mongo-user-data:
  mongo-product-data:
  mongo-order-data:
```

#### Kubernetes for Production Orchestration

Example Kubernetes deployment for a microservice:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
  labels:
    app: user-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: user-service
  template:
    metadata:
      labels:
        app: user-service
    spec:
      containers:
      - name: user-service
        image: your-registry/user-service:latest
        ports:
        - containerPort: 3001
        env:
        - name: NODE_ENV
          value: "production"
        - name: MONGO_URI
          valueFrom:
            secretKeyRef:
              name: user-service-secrets
              key: mongo-uri
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "100m"
            memory: "256Mi"
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 15
          periodSeconds: 20
---
apiVersion: v1
kind: Service
metadata:
  name: user-service
spec:
  selector:
    app: user-service
  ports:
  - port: 80
    targetPort: 3001
  type: ClusterIP
```

### 6. Monitoring and Observability

Monitoring microservices requires specialized tools and approaches:

#### Distributed Tracing

Example using OpenTelemetry in Node.js:

```javascript
const { NodeTracerProvider } = require('@opentelemetry/node');
const { SimpleSpanProcessor } = require('@opentelemetry/tracing');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { registerInstrumentations } = require('@opentelemetry/instrumentation');

// Create a tracer provider
const provider = new NodeTracerProvider();

// Configure the Jaeger exporter
const exporter = new JaegerExporter({
  serviceName: 'user-service',
  host: process.env.JAEGER_HOST || 'localhost',
  port: process.env.JAEGER_PORT || 6832,
});

// Add the exporter to the provider
provider.addSpanProcessor(new SimpleSpanProcessor(exporter));

// Register the provider
provider.register();

// Register instrumentations
registerInstrumentations({
  instrumentations: [
    new HttpInstrumentation(),
    new ExpressInstrumentation(),
  ],
});

// Now your Express app will automatically generate traces
const express = require('express');
const app = express();

app.get('/users/:id', async (req, res) => {
  // Custom spans can be created for specific operations
  const tracer = provider.getTracer('user-service');
  const span = tracer.startSpan('getUserById');
  
  try {
    // Add custom attributes to the span
    span.setAttribute('userId', req.params.id);
    
    // Perform database operation
    const user = await User.findById(req.params.id);
    
    if (!user) {
      span.setAttribute('userFound', false);
      span.end();
      return res.status(404).json({ message: 'User not found' });
    }
    
    span.setAttribute('userFound', true);
    span.end();
    res.json(user);
  } catch (error) {
    // Record error in the span
    span.recordException(error);
    span.end();
    res.status(500).json({ message: 'Server error' });
  }
});
```

#### Centralized Logging

Example using Winston and Fluentd:

```javascript
const winston = require('winston');
const { createLogger, format, transports } = winston;
const { combine, timestamp, label, printf } = format;

// Custom format for logs
const logFormat = printf(({ level, message, label, timestamp, ...metadata }) => {
  return JSON.stringify({
    timestamp,
    level,
    service: label,
    message,
    metadata
  });
});

// Create logger
const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    label({ label: 'user-service' }),
    timestamp(),
    logFormat
  ),
  defaultMeta: { service: 'user-service' },
  transports: [
    // Console transport for development
    new transports.Console(),
    // File transport for local logs
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' })
  ]
});

// In production, add Fluentd transport
if (process.env.NODE_ENV === 'production') {
  const fluentTransport = require('fluent-logger').support.winstonTransport();
  logger.add(new fluentTransport('user-service', {
    host: process.env.FLUENTD_HOST || 'localhost',
    port: process.env.FLUENTD_PORT || 24224,
    timeout: 3.0,
    requireAckResponse: true
  }));
}

// Example usage in Express middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  // Once the request is processed
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('Request processed', {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
  });
  
  next();
});

// Example usage in error handler
app.use((err, req, res, next) => {
  logger.error('Request error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl,
    body: req.body
  });
  
  res.status(500).json({ message: 'Server error' });
});
```

#### Health Checks and Metrics

Example using Prometheus client for Node.js:

```javascript
const express = require('express');
const promClient = require('prom-client');

const app = express();

// Create a Registry to register metrics
const register = new promClient.Registry();

// Add default metrics (GC, memory usage, etc.)
promClient.collectDefaultMetrics({ register });

// Create custom metrics
const httpRequestDurationMicroseconds = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

const httpRequestCounter = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status']
});

// Register custom metrics
register.registerMetric(httpRequestDurationMicroseconds);
register.registerMetric(httpRequestCounter);

// Middleware to measure request duration
app.use((req, res, next) => {
  const start = process.hrtime();
  
  res.on('finish', () => {
    const route = req.route ? req.route.path : req.path;
    const method = req.method;
    const status = res.statusCode;
    
    // Calculate duration
    const duration = process.hrtime(start);
    const durationInSeconds = duration[0] + duration[1] / 1e9;
    
    // Record metrics
    httpRequestDurationMicroseconds
      .labels(method, route, status)
      .observe(durationInSeconds);
    
    httpRequestCounter
      .labels(method, route, status)
      .inc();
  });
  
  next();
});

// Expose metrics endpoint for Prometheus to scrape
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// Health check endpoint
app.get('/health', (req, res) => {
  // Check database connection, external services, etc.
  const isHealthy = checkHealth();
  
  if (isHealthy) {
    res.status(200).json({ status: 'UP' });
  } else {
    res.status(503).json({ status: 'DOWN' });
  }
});

function checkHealth() {
  // Implement health checks for dependencies
  return true; // Simplified for example
}
```

### 7. Best Practices for Microservices

1. **Start with a Monolith**: Unless you have specific scaling needs, start with a monolith and extract microservices as needed

2. **Define Service Boundaries**: Use Domain-Driven Design to identify bounded contexts and service boundaries

3. **Design for Failure**: Implement circuit breakers, timeouts, and fallbacks to handle service failures

4. **Implement Proper Monitoring**: Use distributed tracing, centralized logging, and metrics collection

5. **Automate Deployment**: Implement CI/CD pipelines for automated testing and deployment

6. **Use API Versioning**: Version your APIs to allow for backward compatibility

7. **Implement Authentication and Authorization**: Secure communication between services

8. **Document APIs**: Use tools like Swagger/OpenAPI to document service interfaces

9. **Implement Rate Limiting**: Protect services from excessive traffic

10. **Use Asynchronous Communication**: Prefer event-driven communication for better resilience and scalability

11. **Implement Proper Testing**: Unit tests, integration tests, contract tests, and end-to-end tests

12. **Keep Services Small**: Focus on single responsibility and business capability

## Interview Questions & Answers

### Q1: What are the key differences between monolithic and microservices architectures?

**Answer**: 

Monolithic and microservices architectures differ in several fundamental ways:

1. **Structure and Organization**:
   - **Monolithic**: Single, unified codebase where all components are tightly integrated and interdependent
   - **Microservices**: Multiple small, independent services, each focused on a specific business capability

2. **Development and Deployment**:
   - **Monolithic**: Simpler initial development but more complex as the application grows; entire application must be deployed together
   - **Microservices**: More complex initial setup but easier to maintain over time; services can be deployed independently

3. **Scaling**:
   - **Monolithic**: Must scale the entire application even if only one component needs more resources
   - **Microservices**: Can scale individual services based on their specific resource needs

4. **Technology Stack**:
   - **Monolithic**: Typically uses a single technology stack throughout the application
   - **Microservices**: Can use different technologies for different services based on their specific requirements

5. **Team Organization**:
   - **Monolithic**: Often organized around technical layers (UI, business logic, data access)
   - **Microservices**: Organized around business capabilities with cross-functional teams

6. **Failure Isolation**:
   - **Monolithic**: Failure in one component can potentially bring down the entire system
   - **Microservices**: Failures are isolated to specific services, improving overall system resilience

7. **Data Management**:
   - **Monolithic**: Typically uses a single, shared database
   - **Microservices**: Each service manages its own database, often using different database technologies

8. **Communication**:
   - **Monolithic**: Components communicate through in-process function calls
   - **Microservices**: Services communicate through network calls (APIs, message queues)

9. **Testing**:
   - **Monolithic**: Easier to perform end-to-end testing
   - **Microservices**: More complex integration testing but simpler unit testing

10. **Complexity**:
    - **Monolithic**: Lower operational complexity but higher code complexity as the application grows
    - **Microservices**: Higher operational complexity but more manageable code complexity

The choice between monolithic and microservices architecture depends on factors such as application size, team structure, scalability requirements, and organizational goals. Many successful systems start as monoliths and gradually evolve toward microservices as they grow and their requirements become more complex.

### Q2: How would you handle data consistency across microservices?

**Answer**: 

Handling data consistency across microservices is one of the most challenging aspects of a distributed architecture. Here are several strategies and patterns to address this challenge:

1. **Saga Pattern**:
   - A sequence of local transactions where each transaction updates data within a single service
   - Each local transaction publishes an event that triggers the next local transaction
   - If a step fails, compensating transactions are executed to undo previous changes
   - Can be implemented as:
     - **Choreography**: Services react to events published by other services
     - **Orchestration**: A central coordinator manages the transaction flow

2. **Event Sourcing**:
   - Store all changes to application state as a sequence of events
   - Reconstruct the current state by replaying events
   - Provides a complete audit trail and temporal query capability
   - Works well with CQRS (Command Query Responsibility Segregation)

3. **CQRS (Command Query Responsibility Segregation)**:
   - Separate read and write operations into different models
   - Write operations use the command model to update data
   - Read operations use the query model optimized for queries
   - Query model is updated asynchronously based on events from the command model

4. **Eventual Consistency**:
   - Accept that data will be temporarily inconsistent but will converge to a consistent state
   - Use background processes to reconcile data discrepancies
   - Implement retry mechanisms and idempotent operations

5. **Two-Phase Commit (2PC)**:
   - A distributed transaction protocol that ensures all services either commit or roll back
   - More consistent but can lead to blocking and availability issues
   - Generally avoided in microservices due to tight coupling and performance impact

6. **Outbox Pattern**:
   - Service writes to its database and to an outbox table in the same transaction
   - A separate process reads from the outbox and publishes events to a message broker
   - Ensures reliable event publishing without distributed transactions

7. **Database per Service with API Composition**:
   - Each service owns its data and provides APIs to access it
   - Composite services or API gateways combine data from multiple services
   - Maintains service independence while providing consistent views

8. **Shared Database for Related Services**:
   - Services that are closely related and have strong consistency requirements can share a database
   - Violates microservice independence but may be pragmatic for certain domains

9. **Conflict-Free Replicated Data Types (CRDTs)**:
   - Data structures that can be replicated across multiple services
   - Updates can be applied in any order and will eventually converge
   - Useful for specific types of data with known merge semantics

10. **Distributed Transactions with Compensating Actions**:
    - Allow transactions to proceed and prepare compensating actions in case of failures
    - More flexible than traditional distributed transactions
    - Requires careful design of compensating actions

Implementation considerations:

- **Idempotency**: Ensure operations can be retried without side effects
- **Retry Mechanisms**: Implement robust retry logic for failed operations
- **Circuit Breakers**: Prevent cascading failures when services are unavailable
- **Monitoring and Alerting**: Detect inconsistencies through monitoring
- **Reconciliation Processes**: Implement background processes to fix inconsistencies

The choice of strategy depends on the specific business requirements, consistency needs, and the nature of the data. In many cases, a combination of these patterns is used to address different consistency requirements across the system.

### Q3: Explain the Circuit Breaker pattern and its importance in microservices architecture.

**Answer**: 

**Circuit Breaker Pattern in Microservices**

The Circuit Breaker pattern is a stability pattern that prevents cascading failures in distributed systems by temporarily stopping the flow of requests to a failing service. It's named after electrical circuit breakers that stop the flow of electricity when a fault is detected.

**How the Circuit Breaker Pattern Works**

The pattern operates in three states:

1. **Closed State (Normal Operation)**:
   - Requests pass through to the service normally
   - The circuit breaker monitors for failures
   - If the failure rate exceeds a threshold, the circuit trips to the open state

2. **Open State (Failure Mode)**:
   - All requests to the service are rejected immediately without attempting to call the service
   - After a timeout period, the circuit transitions to the half-open state
   - This prevents overwhelming an already struggling service

3. **Half-Open State (Recovery Testing)**:
   - A limited number of requests are allowed through to the service
   - If these requests succeed, the circuit returns to the closed state
   - If they fail, the circuit returns to the open state

**Implementation Components**

1. **Failure Detection**: Mechanisms to detect when a service is failing (timeouts, exceptions, etc.)
2. **Failure Threshold**: The number or percentage of failures that will trigger the circuit to open
3. **Timeout Duration**: How long the circuit stays open before testing the service again
4. **Fallback Mechanism**: Alternative behavior when the circuit is open
5. **Reset Mechanism**: How the circuit returns to normal operation

**Importance in Microservices Architecture**

1. **Preventing Cascading Failures**:
   - When one service fails, it can cause a chain reaction of failures throughout the system
   - Circuit breakers isolate failures, preventing them from spreading

2. **Resource Protection**:
   - Prevents wasting resources on requests that are likely to fail
   - Reduces thread pool exhaustion, connection pool saturation, and memory consumption

3. **Improved User Experience**:
   - Fails fast instead of making users wait for timeouts
   - Allows for graceful degradation by providing fallback responses

4. **System Resilience**:
   - Gives failing services time to recover without being overwhelmed by requests
   - Automatically restores service when the underlying issue is resolved

5. **Monitoring and Alerting**:
   - Circuit breaker state changes provide clear signals for monitoring systems
   - Helps identify problematic services that require attention

**Implementation Example in Node.js**

Using the Opossum library:

```javascript
const CircuitBreaker = require('opossum');
const axios = require('axios');

// Function that might fail
async function callUserService(userId) {
  const response = await axios.get(`http://user-service/users/${userId}`);
  return response.data;
}

// Create circuit breaker
const breaker = new CircuitBreaker(callUserService, {
  timeout: 3000, // If function takes longer than 3 seconds, trigger a failure
  errorThresholdPercentage: 50, // When 50% of requests fail, trip the circuit
  resetTimeout: 30000, // After 30 seconds, try again
  volumeThreshold: 10 // Minimum number of requests before tripping circuit
});

// Add listeners for state changes
breaker.on('open', () => console.log('Circuit breaker opened'));
breaker.on('close', () => console.log('Circuit breaker closed'));
breaker.on('halfOpen', () => console.log('Circuit breaker half-open'));

// Define fallback behavior
breaker.fallback(() => ({ id: 'unknown', name: 'Unknown User', fallback: true }));

// Usage in an API endpoint
async function getUserData(req, res) {
  try {
    const userId = req.params.id;
    const user = await breaker.fire(userId);
    res.json(user);
  } catch (error) {
    // This will only be reached if the fallback also fails
    res.status(500).json({ error: 'Service unavailable' });
  }
}
```

**Best Practices**

1. **Configure Appropriate Thresholds**: Set failure thresholds based on normal error rates
2. **Implement Meaningful Fallbacks**: Provide useful alternatives when the circuit is open
3. **Use Different Circuits for Different Dependencies**: Create separate circuit breakers for each downstream service
4. **Monitor Circuit State**: Track and alert on circuit state changes
5. **Test Circuit Behavior**: Simulate failures to ensure proper circuit operation
6. **Consider Bulkhead Pattern**: Combine with bulkheads to further isolate failures

The Circuit Breaker pattern is essential in microservices architecture as it provides a mechanism to handle partial system failures gracefully, improving overall system resilience and availability.

### Q4: How would you design an API Gateway for a microservices architecture?

**Answer**: 

**Designing an API Gateway for Microservices Architecture**

An API Gateway serves as a single entry point for client applications to interact with a microservices ecosystem. It handles cross-cutting concerns and provides a unified interface to the underlying services. Here's a comprehensive approach to designing an effective API Gateway:

**1. Core Functionality**

- **Request Routing**: Direct requests to appropriate microservices based on paths, methods, or other criteria
- **API Composition**: Aggregate responses from multiple services into a single response
- **Protocol Translation**: Convert between different protocols (e.g., HTTP, WebSocket, gRPC)
- **Load Balancing**: Distribute requests across multiple instances of services

**2. Cross-Cutting Concerns**

- **Authentication and Authorization**:
  - Centralized authentication for all incoming requests
  - JWT validation and generation
  - OAuth 2.0 integration
  - Role-based access control

- **Rate Limiting and Throttling**:
  - Protect backend services from excessive traffic
  - Implement different rate limits for different clients or endpoints
  - Queue requests during traffic spikes

- **Caching**:
  - Cache responses to reduce load on backend services
  - Implement cache invalidation strategies
  - Support for different caching policies per endpoint

- **Logging and Monitoring**:
  - Centralized request/response logging
  - Performance metrics collection
  - Distributed tracing integration (e.g., OpenTelemetry)

- **Error Handling**:
  - Standardize error responses across services
  - Circuit breaking for failing services
  - Fallback mechanisms

**3. Design Considerations**

- **Performance Optimization**:
  - Minimize latency through efficient routing
  - Implement connection pooling to backend services
  - Consider non-blocking I/O for high throughput

- **Scalability**:
  - Stateless design for horizontal scaling
  - Efficient resource utilization
  - Clustering support

- **Resilience**:
  - Circuit breakers for failing services
  - Retry mechanisms with exponential backoff
  - Timeout management

- **Security**:
  - TLS termination
  - Input validation and sanitization
  - Protection against common attacks (CSRF, XSS, injection)
  - API keys and client identification

**4. Implementation Approaches**

- **Pattern-Based Implementation**:
  - Backend for Frontend (BFF): Create specialized gateways for different client types
  - Strangler Pattern: Gradually migrate from monolith to microservices

- **Technology Options**:
  - Custom implementation using Node.js/Express
  - Specialized API Gateway products (Kong, Amazon API Gateway, Azure API Management)
  - Service mesh solutions (Istio, Linkerd) for service-to-service communication

**5. Node.js Implementation Example**

```javascript
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const morgan = require('morgan');
const winston = require('winston');
const CircuitBreaker = require('opossum');

const app = express();

// Security headers
app.use(helmet());

// Logging
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'api-gateway' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

app.use(morgan('combined', {
  stream: { write: message => logger.info(message.trim()) }
}));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false
});

app.use(apiLimiter);

// Authentication middleware
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

// Circuit breaker factory
function createServiceBreaker(serviceUrl) {
  const proxyOptions = {
    target: serviceUrl,
    changeOrigin: true,
    pathRewrite: path => path.replace(/^\/api\/[^\/]+/, ''),
    onError: (err, req, res) => {
      res.status(500).json({ message: 'Service unavailable' });
    }
  };
  
  const proxy = createProxyMiddleware(proxyOptions);
  
  const breaker = new CircuitBreaker(proxy, {
    timeout: 5000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000
  });
  
  breaker.fallback((req, res) => {
    res.status(503).json({ message: 'Service temporarily unavailable', fallback: true });
  });
  
  return (req, res, next) => {
    breaker.fire(req, res, next)
      .catch(error => {
        logger.error('Circuit breaker error', { error: error.message, service: serviceUrl });
        // Fallback will handle the response
      });
  };
}

// Service routes with circuit breakers
app.use('/api/users', authenticate, createServiceBreaker('http://user-service:3001'));
app.use('/api/products', createServiceBreaker('http://product-service:3002'));
app.use('/api/orders', authenticate, createServiceBreaker('http://order-service:3003'));

// API composition example
app.get('/api/product-details/:id', authenticate, async (req, res) => {
  try {
    const productId = req.params.id;
    
    // Get product data
    const productResponse = await fetch(`http://product-service:3002/products/${productId}`);
    if (!productResponse.ok) {
      return res.status(productResponse.status).json({ message: 'Product not found' });
    }
    const product = await productResponse.json();
    
    // Get reviews for the product
    const reviewsResponse = await fetch(`http://review-service:3004/reviews?productId=${productId}`);
    const reviews = reviewsResponse.ok ? await reviewsResponse.json() : [];
    
    // Get inventory status
    const inventoryResponse = await fetch(`http://inventory-service:3005/inventory/${productId}`);
    const inventory = inventoryResponse.ok ? await inventoryResponse.json() : { inStock: false, quantity: 0 };
    
    // Combine the data
    const result = {
      ...product,
      reviews,
      inventory
    };
    
    res.json(result);
  } catch (error) {
    logger.error('API composition error', { error: error.message, path: req.path });
    res.status(500).json({ message: 'Error fetching product details' });
  }
});

// Error handling
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ message: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
```

**6. Deployment Considerations**

- **High Availability**: Deploy multiple instances behind a load balancer
- **Geographic Distribution**: Consider regional gateways for global applications
- **Infrastructure**: Container orchestration (Kubernetes) for automated scaling and management
- **Configuration Management**: Externalize configuration for different environments
- **Monitoring and Alerting**: Set up comprehensive monitoring for the gateway

**7. Evolution and Governance**

- **API Versioning**: Strategy for handling API changes without breaking clients
- **Documentation**: OpenAPI/Swagger integration for API documentation
- **Developer Portal**: Self-service portal for API consumers
- **Analytics**: Track API usage patterns and performance

An effective API Gateway design balances performance, security, and developer experience while providing a unified interface to a complex microservices ecosystem. The specific implementation will depend on the scale, complexity, and specific requirements of your application.

### Q5: What strategies would you use to test a microservices architecture?

**Answer**: 

**Testing Strategies for Microservices Architecture**

Testing microservices requires a comprehensive approach that addresses the unique challenges of distributed systems. Here's a multi-layered testing strategy that covers all aspects of a microservices architecture:

**1. Unit Testing**

- **Scope**: Individual components, functions, and classes within a service
- **Tools**: Jest, Mocha, Chai for Node.js
- **Techniques**:
  - Mocking external dependencies
  - Testing business logic in isolation
  - Code coverage analysis
- **Best Practices**:
  - Fast execution (milliseconds)
  - No external dependencies
  - Automated as part of CI pipeline

```javascript
// Example unit test for a user service function
const { expect } = require('chai');
const sinon = require('sinon');
const userService = require('../services/userService');
const User = require('../models/User');

describe('User Service', () => {
  describe('createUser', () => {
    it('should create a new user with hashed password', async () => {
      // Arrange
      const userData = { email: 'test@example.com', password: 'password123', name: 'Test User' };
      const saveStub = sinon.stub().resolves({ _id: '123', ...userData, password: 'hashed_password' });
      sinon.stub(User.prototype, 'save').callsFake(saveStub);
      
      // Act
      const result = await userService.createUser(userData);
      
      // Assert
      expect(result).to.have.property('id', '123');
      expect(result).to.have.property('email', 'test@example.com');
      expect(result).to.not.have.property('password'); // Password should not be returned
      
      // Cleanup
      User.prototype.save.restore();
    });
  });
});
```

**2. Integration Testing**

- **Scope**: Interactions between components within a single service
- **Tools**: Supertest, database testing libraries
- **Techniques**:
  - Testing API endpoints
  - Database interactions
  - External service clients
- **Best Practices**:
  - Use test databases (in-memory or containers)
  - Reset state between tests
  - Test error handling and edge cases

```javascript
const request = require('supertest');
const { expect } = require('chai');
const app = require('../app');
const mongoose = require('mongoose');

describe('User API', () => {
  before(async () => {
    // Connect to test database
    await mongoose.connect('mongodb://localhost:27017/test-db');
  });
  
  after(async () => {
    // Disconnect and clean up
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });
  
  describe('POST /users', () => {
    it('should create a new user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User'
      };
      
      const response = await request(app)
        .post('/users')
        .send(userData)
        .expect(201);
      
      expect(response.body).to.have.property('id');
      expect(response.body).to.have.property('email', 'test@example.com');
      expect(response.body).to.not.have.property('password');
    });
  });
});
```

**3. Component Testing**

- **Scope**: Testing a service in isolation with mocked dependencies
- **Tools**: Wiremock, Mockito, test containers
- **Techniques**:
  - Mock external service dependencies
  - Test service API contract
  - Verify service behavior with different inputs
- **Best Practices**:
  - Use realistic test data
  - Test failure scenarios
  - Verify correct interaction with mocked dependencies

```javascript
const request = require('supertest');
const nock = require('nock');
const { expect } = require('chai');
const app = require('../app');

describe('Order Service Component Test', () => {
  beforeEach(() => {
    // Mock product service
    nock('http://product-service')
      .get('/products/123')
      .reply(200, {
        id: '123',
        name: 'Test Product',
        price: 99.99,
        inStock: true
      });
    
    // Mock payment service
    nock('http://payment-service')
      .post('/payments')
      .reply(200, {
        id: 'payment123',
        status: 'completed'
      });
  });
  
  afterEach(() => {
    nock.cleanAll();