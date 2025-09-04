/**
 * Day 12 Solutions: Microservices Architecture
 * 
 * This file contains reference implementations for the microservices architecture exercises.
 * Note that these are simplified examples and would need to be expanded for production use.
 */

/**
 * Exercise 1: Create a Basic Microservice
 * 
 * Below is a simplified implementation of the user service.
 */

// user-service/src/models/userModel.js
/**
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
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
*/

// user-service/src/api/controllers/userController.js
/**
const User = require('../../models/userModel');
const { publishEvent } = require('../../events/publishers');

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
    const { name, email, password, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const user = new User({
      name,
      email,
      password,
      role
    });
    
    await user.save();
    
    // Publish user created event
    publishEvent('user.created', {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
    
    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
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
    
    // Publish user updated event
    publishEvent('user.updated', {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active
    });
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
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
    
    // Publish user deleted event
    publishEvent('user.deleted', {
      id: req.params.id
    });
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};
*/

// user-service/src/api/routes/userRoutes.js
/**
const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/', userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/', userController.createUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

module.exports = router;
*/

// user-service/src/api/routes/healthRoutes.js
/**
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date(),
    service: 'user-service',
    version: process.env.npm_package_version || '1.0.0'
  });
});

module.exports = router;
*/

// user-service/src/app.js
/**
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const userRoutes = require('./api/routes/userRoutes');
const healthRoutes = require('./api/routes/healthRoutes');
const { errorHandler } = require('./api/middlewares/errorMiddleware');
const logger = require('./utils/logger');
const config = require('./config');
const { registerService } = require('./utils/serviceRegistry');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to database
mongoose.connect(config.mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => {
  logger.info('Connected to MongoDB');
})
.catch(err => {
  logger.error('MongoDB connection error:', err);
  process.exit(1);
});

// Routes
app.use('/health', healthRoutes);
app.use('/users', userRoutes);

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = config.port || 3001;
app.listen(PORT, () => {
  logger.info(`User service running on port ${PORT}`);
  
  // Register with service registry
  registerService({
    name: 'user-service',
    host: config.host || 'localhost',
    port: PORT,
    endpoints: [
      { method: 'GET', path: '/users' },
      { method: 'GET', path: '/users/:id' },
      { method: 'POST', path: '/users' },
      { method: 'PUT', path: '/users/:id' },
      { method: 'DELETE', path: '/users/:id' },
      { method: 'GET', path: '/health' }
    ]
  });
});

module.exports = app;
*/

/**
 * Exercise 2: Implement an API Gateway
 * 
 * Below is a simplified implementation of the API Gateway.
 */

// api-gateway/src/middlewares/authMiddleware.js
/**
const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');

exports.authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    req.user = decoded;
    next();
  } catch (error) {
    logger.error('Authentication error:', error);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

exports.authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }
  
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    
    next();
  };
};
*/

// api-gateway/src/utils/circuitBreaker.js
/**
const CircuitBreaker = require('opossum');
const { createProxyMiddleware } = require('http-proxy-middleware');
const logger = require('./logger');

exports.createServiceBreaker = (serviceUrl, options = {}) => {
  const defaultOptions = {
    timeout: 5000,
    errorThresholdPercentage: 50,
    resetTimeout: 30000,
    ...options
  };
  
  const proxyOptions = {
    target: serviceUrl,
    changeOrigin: true,
    pathRewrite: options.pathRewrite,
    onError: (err, req, res) => {
      logger.error(`Proxy error: ${err.message}`);
      res.status(500).json({ message: 'Service unavailable' });
    }
  };
  
  const proxy = createProxyMiddleware(proxyOptions);
  
  const breaker = new CircuitBreaker(proxy, defaultOptions);
  
  breaker.fallback((req, res) => {
    logger.warn(`Circuit open for ${serviceUrl}`);
    res.status(503).json({
      message: 'Service temporarily unavailable',
      fallback: true
    });
  });
  
  breaker.on('open', () => logger.warn(`Circuit breaker opened for ${serviceUrl}`));
  breaker.on('close', () => logger.info(`Circuit breaker closed for ${serviceUrl}`));
  breaker.on('halfOpen', () => logger.info(`Circuit breaker half-open for ${serviceUrl}`));
  
  return (req, res, next) => {
    breaker.fire(req, res, next)
      .catch(error => {
        logger.error('Circuit breaker error', { error: error.message, service: serviceUrl });
        // Fallback will handle the response
      });
  };
};
*/

// api-gateway/src/app.js
/**
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { authenticate, authorize } = require('./middlewares/authMiddleware');
const logger = require('./utils/logger');
const { createServiceBreaker } = require('./utils/circuitBreaker');
const { getService } = require('./utils/serviceRegistry');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' }
});

app.use(apiLimiter);

// Routes with circuit breakers
app.use('/api/users', authenticate, async (req, res, next) => {
  try {
    const userService = await getService('user-service');
    if (!userService) {
      return res.status(503).json({ message: 'User service unavailable' });
    }
    
    const serviceUrl = `http://${userService.host}:${userService.port}`;
    const breaker = createServiceBreaker(serviceUrl, {
      pathRewrite: path => path.replace(/^\/api\/users/, '/users')
    });
    
    breaker(req, res, next);
  } catch (error) {
    logger.error('Service discovery error:', error);
    res.status(503).json({ message: 'Service discovery failed' });
  }
});

// Admin routes with authorization
app.use('/api/admin', authenticate, authorize(['admin']), async (req, res, next) => {
  // Admin-specific routes
  res.status(200).json({ message: 'Admin access granted' });
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date(),
    service: 'api-gateway'
  });
});

// Error handling
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ message: 'Internal server error' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`API Gateway running on port ${PORT}`);
});

module.exports = app;
*/

/**
 * Exercise 3: Service Discovery Implementation
 * 
 * Below is a simplified implementation of the Service Registry.
 */

// service-registry/src/models/serviceModel.js
/**
const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  host: {
    type: String,
    required: true,
    trim: true
  },
  port: {
    type: Number,
    required: true
  },
  endpoints: [{
    method: {
      type: String,
      enum: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
      required: true
    },
    path: {
      type: String,
      required: true,
      trim: true
    }
  }],
  status: {
    type: String,
    enum: ['UP', 'DOWN'],
    default: 'UP'
  },
  lastHeartbeat: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Create a compound index on name, host, and port
serviceSchema.index({ name: 1, host: 1, port: 1 }, { unique: true });

const Service = mongoose.model('Service', serviceSchema);

module.exports = Service;
*/

// service-registry/src/routes/registryRoutes.js
/**
const express = require('express');
const Service = require('../models/serviceModel');
const logger = require('../utils/logger');

const router = express.Router();

// Register a service
router.post('/register', async (req, res) => {
  try {
    const { name, host, port, endpoints } = req.body;
    
    if (!name || !host || !port) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    // Check if service already exists
    const existingService = await Service.findOne({ name, host, port });
    
    if (existingService) {
      // Update existing service
      existingService.endpoints = endpoints || existingService.endpoints;
      existingService.status = 'UP';
      existingService.lastHeartbeat = new Date();
      
      await existingService.save();
      
      logger.info(`Service updated: ${name} at ${host}:${port}`);
      return res.json(existingService);
    }
    
    // Create new service
    const service = new Service({
      name,
      host,
      port,
      endpoints,
      status: 'UP',
      lastHeartbeat: new Date()
    });
    
    await service.save();
    
    logger.info(`Service registered: ${name} at ${host}:${port}`);
    res.status(201).json(service);
  } catch (error) {
    logger.error('Service registration error:', error);
    res.status(500).json({ message: 'Service registration failed' });
  }
});

// Get all services
router.get('/services', async (req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (error) {
    logger.error('Error fetching services:', error);
    res.status(500).json({ message: 'Error fetching services' });
  }
});

// Get service by name
router.get('/services/:name', async (req, res) => {
  try {
    const services = await Service.find({ 
      name: req.params.name,
      status: 'UP'
    });
    
    if (services.length === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    // Return a random instance for load balancing
    const randomIndex = Math.floor(Math.random() * services.length);
    res.json(services[randomIndex]);
  } catch (error) {
    logger.error(`Error fetching service ${req.params.name}:`, error);
    res.status(500).json({ message: 'Error fetching service' });
  }
});

// Heartbeat endpoint
router.put('/heartbeat', async (req, res) => {
  try {
    const { name, host, port } = req.body;
    
    if (!name || !host || !port) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const service = await Service.findOne({ name, host, port });
    
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    service.status = 'UP';
    service.lastHeartbeat = new Date();
    await service.save();
    
    res.json({ message: 'Heartbeat received' });
  } catch (error) {
    logger.error('Heartbeat error:', error);
    res.status(500).json({ message: 'Heartbeat failed' });
  }
});

// Deregister a service
router.delete('/services', async (req, res) => {
  try {
    const { name, host, port } = req.body;
    
    if (!name || !host || !port) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const result = await Service.deleteOne({ name, host, port });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    
    logger.info(`Service deregistered: ${name} at ${host}:${port}`);
    res.json({ message: 'Service deregistered successfully' });
  } catch (error) {
    logger.error('Service deregistration error:', error);
    res.status(500).json({ message: 'Service deregistration failed' });
  }
});

module.exports = router;
*/

// user-service/src/utils/serviceRegistry.js
/**
const axios = require('axios');
const logger = require('./logger');
const config = require('../config');

const registryUrl = config.serviceRegistry || 'http://localhost:3002';

exports.registerService = async (serviceInfo) => {
  try {
    const response = await axios.post(`${registryUrl}/register`, serviceInfo);
    logger.info(`Service registered: ${serviceInfo.name}`);
    
    // Start heartbeat
    setInterval(async () => {
      try {
        await axios.put(`${registryUrl}/heartbeat`, {
          name: serviceInfo.name,
          host: serviceInfo.host,
          port: serviceInfo.port
        });
        logger.debug(`Heartbeat sent: ${serviceInfo.name}`);
      } catch (error) {
        logger.error(`Heartbeat failed: ${error.message}`);
      }
    }, 30000); // Send heartbeat every 30 seconds
    
    return response.data;
  } catch (error) {
    logger.error(`Service registration failed: ${error.message}`);
    // Continue even if registration fails
    return null;
  }
};

// Deregister on process exit
process.on('SIGINT', async () => {
  try {
    await axios.delete(`${registryUrl}/services`, {
      data: {
        name: config.serviceName,
        host: config.host || 'localhost',
        port: config.port || 3001
      }
    });
    logger.info('Service deregistered');
    process.exit(0);
  } catch (error) {
    logger.error(`Service deregistration failed: ${error.message}`);
    process.exit(1);
  }
});
*/

// api-gateway/src/utils/serviceRegistry.js
/**
const axios = require('axios');
const logger = require('./logger');
const config = require('../config');

const registryUrl = config.serviceRegistry || 'http://localhost:3002';

exports.getService = async (serviceName) => {
  try {
    const response = await axios.get(`${registryUrl}/services/${serviceName}`);
    return response.data;
  } catch (error) {
    logger.error(`Service discovery failed for ${serviceName}: ${error.message}`);
    return null;
  }
};

exports.getAllServices = async () => {
  try {
    const response = await axios.get(`${registryUrl}/services`);
    return response.data;
  } catch (error) {
    logger.error(`Failed to get all services: ${error.message}`);
    return [];
  }
};
*/

/**
 * Exercise 4: Event-Driven Communication
 * 
 * Below is a simplified implementation of event-driven communication.
 */

// user-service/src/events/publishers.js
/**
const amqp = require('amqplib');
const logger = require('../utils/logger');
const config = require('../config');

let channel = null;

// Connect to RabbitMQ
async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect(config.rabbitmqUrl || 'amqp://localhost');
    channel = await connection.createChannel();
    
    // Ensure exchange exists
    await channel.assertExchange('user_events', 'topic', { durable: true });
    
    logger.info('Connected to RabbitMQ');
    return channel;
  } catch (error) {
    logger.error(`RabbitMQ connection error: ${error.message}`);
    setTimeout(connectRabbitMQ, 5000); // Retry after 5 seconds
    return null;
  }
}

// Initialize connection
connectRabbitMQ();

// Publish event
exports.publishEvent = async (routingKey, data) => {
  try {
    if (!channel) {
      channel = await connectRabbitMQ();
      if (!channel) return false;
    }
    
    const success = channel.publish(
      'user_events',
      routingKey,
      Buffer.from(JSON.stringify(data)),
      { persistent: true }
    );
    
    if (success) {
      logger.info(`Event published: ${routingKey}`);
    } else {
      logger.warn(`Failed to publish event: ${routingKey}`);
    }
    
    return success;
  } catch (error) {
    logger.error(`Event publishing error: ${error.message}`);
    channel = null; // Reset channel to trigger reconnection
    return false;
  }
};
*/

// notification-service/src/events/consumers.js
/**
const amqp = require('amqplib');
const logger = require('../utils/logger');
const handlers = require('./handlers');
const config = require('../config');

let channel = null;

// Connect to RabbitMQ
async function connectRabbitMQ() {
  try {
    const connection = await amqp.connect(config.rabbitmqUrl || 'amqp://localhost');
    connection.on('error', (err) => {
      logger.error(`RabbitMQ connection error: ${err.message}`);
      channel = null;
      setTimeout(connectRabbitMQ, 5000);
    });
    
    channel = await connection.createChannel();
    
    // Ensure exchange exists
    await channel.assertExchange('user_events', 'topic', { durable: true });
    
    // Create queue
    const { queue } = await channel.assertQueue('notification_service_queue', {
      durable: true
    });
    
    // Bind queue to exchange with routing patterns
    await channel.bindQueue(queue, 'user_events', 'user.created');
    await channel.bindQueue(queue, 'user_events', 'user.updated');
    await channel.bindQueue(queue, 'user_events', 'user.deleted');
    
    // Set prefetch to process one message at a time
    await channel.prefetch(1);
    
    // Consume messages
    await channel.consume(queue, async (msg) => {
      try {
        if (!msg) return;
        
        const content = JSON.parse(msg.content.toString());
        const routingKey = msg.fields.routingKey;
        
        logger.info(`Received event: ${routingKey}`);
        
        // Process message based on routing key
        switch (routingKey) {
          case 'user.created':
            await handlers.handleUserCreated(content);
            break;
          case 'user.updated':
            await handlers.handleUserUpdated(content);
            break;
          case 'user.deleted':
            await handlers.handleUserDeleted(content);
            break;
          default:
            logger.warn(`No handler for event: ${routingKey}`);
        }
        
        // Acknowledge message
        channel.ack(msg);
      } catch (error) {
        logger.error(`Error processing message: ${error.message}`);
        
        // Reject and requeue if it's a temporary error
        if (error.isTemporary) {
          channel.nack(msg, false, true);
        } else {
          // Dead-letter the message for permanent errors
          channel.nack(msg, false, false);
        }
      }
    });
    
    logger.info('Connected to RabbitMQ and consuming messages');
  } catch (error) {
    logger.error(`RabbitMQ setup error: ${error.message}`);
    setTimeout(connectRabbitMQ, 5000); // Retry after 5 seconds
  }
}

// Initialize connection
connectRabbitMQ();
*/

// notification-service/src/events/handlers.js
/**
const logger = require('../utils/logger');

exports.handleUserCreated = async (userData) => {
  try {
    logger.info(`Processing user created event for ${userData.email}`);
    
    // In a real implementation, you would:
    // 1. Send welcome email
    // 2. Create user profile in notification preferences
    // 3. Log the event for analytics
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
    
    logger.info(`Welcome email sent to ${userData.email}`);
    return true;
  } catch (error) {
    logger.error(`Error handling user created event: ${error.message}`);
    // Determine if error is temporary or permanent
    error.isTemporary = true; // For demonstration
    throw error;
  }
};

exports.handleUserUpdated = async (userData) => {
  try {
    logger.info(`Processing user updated event for ${userData.email}`);
    
    // In a real implementation, you would:
    // 1. Update user profile in notification system
    // 2. Send notification if important fields changed
    // 3. Log the event for analytics
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
    
    logger.info(`User profile updated for ${userData.email}`);
    return true;
  } catch (error) {
    logger.error(`Error handling user updated event: ${error.message}`);
    error.isTemporary = true; // For demonstration
    throw error;
  }
};

exports.handleUserDeleted = async (userData) => {
  try {
    logger.info(`Processing user deleted event for ${userData.id}`);
    
    // In a real implementation, you would:
    // 1. Remove user from notification system
    // 2. Send confirmation email
    // 3. Log the event for analytics
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 100));
    
    logger.info(`User removed from notification system: ${userData.id}`);
    return true;
  } catch (error) {
    logger.error(`Error handling user deleted event: ${error.message}`);
    error.isTemporary = true; // For demonstration
    throw error;
  }
};
*/

/**
 * Exercise 5: Containerization with Docker
 * 
 * Below are example Dockerfiles and docker-compose.yml for the microservices.
 */

// user-service/Dockerfile
/**
FROM node:16-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "src/app.js"]
*/

// api-gateway/Dockerfile
/**
FROM node:16-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/app.js"]
*/

// service-registry/Dockerfile
/**
FROM node:16-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3002

CMD ["node", "src/app.js"]
*/

// notification-service/Dockerfile
/**
FROM node:16-alpine

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 3003

CMD ["node", "src/app.js"]
*/

// docker-compose.yml
/**
version: '3.8'

services:
  mongodb:
    image: mongo:4.4
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=root
      - MONGO_INITDB_ROOT_PASSWORD=example
    networks:
      - microservices_network

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"  # AMQP port
      - "15672:15672"  # Management UI
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    networks:
      - microservices_network

  service-registry:
    build: ./service-registry
    ports:
      - "3002:3002"
    environment:
      - PORT=3002
      - MONGO_URI=mongodb://root:example@mongodb:27017/service_registry?authSource=admin
      - NODE_ENV=development
    depends_on:
      - mongodb
    networks:
      - microservices_network

  user-service:
    build: ./user-service
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - MONGO_URI=mongodb://root:example@mongodb:27017/user_service?authSource=admin
      - SERVICE_REGISTRY=http://service-registry:3002
      - RABBITMQ_URL=amqp://rabbitmq:5672
      - NODE_ENV=development
    depends_on:
      - mongodb
      - service-registry
      - rabbitmq
    networks:
      - microservices_network

  notification-service:
    build: ./notification-service
    ports:
      - "3003:3003"
    environment:
      - PORT=3003
      - MONGO_URI=mongodb://root:example@mongodb:27017/notification_service?authSource=admin
      - SERVICE_REGISTRY=http://service-registry:3002
      - RABBITMQ_URL=amqp://rabbitmq:5672
      - NODE_ENV=development
    depends_on:
      - mongodb
      - rabbitmq
    networks:
      - microservices_network

  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - SERVICE_REGISTRY=http://service-registry:3002
      - JWT_SECRET=your_jwt_secret_key
      - NODE_ENV=development
    depends_on:
      - service-registry
      - user-service
      - notification-service
    networks:
      - microservices_network

networks:
  microservices_network:
    driver: bridge

volumes:
  mongodb_data:
  rabbitmq_data:
*/

/**
 * Bonus Exercise: Distributed Tracing
 * 
 * Below is a simplified implementation of distributed tracing with OpenTelemetry.
 */

// tracing.js (to be included in each service)
/**
const opentelemetry = require('@opentelemetry/sdk-node');
const { getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');
const { Resource } = require('@opentelemetry/resources');
const { SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions');

function setupTracing(serviceName) {
  const exporter = new JaegerExporter({
    serviceName: serviceName,
    host: process.env.JAEGER_HOST || 'localhost',
    port: process.env.JAEGER_PORT || 6832,
  });

  const sdk = new opentelemetry.NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
    }),
    traceExporter: exporter,
    instrumentations: [getNodeAutoInstrumentations()],
  });

  // Initialize the SDK
  sdk.start();

  // Gracefully shut down the SDK on process exit
  process.on('SIGTERM', () => {
    sdk.shutdown()
      .then(() => console.log('Tracing terminated'))
      .catch((error) => console.log('Error terminating tracing', error))
      .finally(() => process.exit(0));
  });

  return sdk;
}

module.exports = { setupTracing };
*/

// Add to the beginning of app.js in each service
/**
// Initialize tracing before importing other modules
const { setupTracing } = require('./utils/tracing');
setupTracing('user-service'); // Replace with appropriate service name
*/

// Example of adding custom spans in a controller
/**
const { trace } = require('@opentelemetry/api');

exports.getUserById = async (req, res, next) => {
  // Get the current tracer
  const tracer = trace.getTracer('user-service');
  
  // Create a custom span
  const span = tracer.startSpan('getUserById.operation');
  
  // Add attributes to the span
  span.setAttribute('userId', req.params.id);
  
  try {
    // Add event to the span
    span.addEvent('Fetching user from database');
    
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      span.setAttribute('userFound', false);
      span.end();
      return res.status(404).json({ message: 'User not found' });
    }
    
    span.setAttribute('userFound', true);
    span.addEvent('User found successfully');
    span.end();
    
    res.json(user);
  } catch (error) {
    // Record error in the span
    span.recordException(error);
    span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
    span.end();
    
    next(error);
  }
};
*/

// docker-compose.yml addition for Jaeger
/**
  jaeger:
    image: jaegertracing/all-in-one:1.29
    ports:
      - "5775:5775/udp"
      - "6831:6831/udp"
      - "6832:6832/udp"
      - "5778:5778"
      - "16686:16686"  # UI port
      - "14268:14268"
      - "14250:14250"
    environment:
      - COLLECTOR_ZIPKIN_HOST_PORT=:9411
    networks:
      - microservices_network
*/