/**
 * Day 12 Testing Examples: Microservices Architecture
 * 
 * This file contains examples of different testing approaches for microservices architecture.
 */

/**
 * 1. Unit Testing Example
 * 
 * Testing a single function in isolation
 */

// Example: Testing a user validation function
const { expect } = require('chai');
const { validateUser } = require('../src/services/userService');

describe('User Validation', () => {
  it('should validate a valid user object', () => {
    const validUser = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'Password123!'
    };
    
    const result = validateUser(validUser);
    expect(result.isValid).to.be.true;
    expect(result.errors).to.be.empty;
  });
  
  it('should reject a user with invalid email', () => {
    const invalidUser = {
      name: 'John Doe',
      email: 'invalid-email',
      password: 'Password123!'
    };
    
    const result = validateUser(invalidUser);
    expect(result.isValid).to.be.false;
    expect(result.errors).to.include('Invalid email format');
  });
  
  it('should reject a user with short password', () => {
    const invalidUser = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'short'
    };
    
    const result = validateUser(invalidUser);
    expect(result.isValid).to.be.false;
    expect(result.errors).to.include('Password must be at least 8 characters');
  });
});

/**
 * 2. Integration Testing Example
 * 
 * Testing the interaction between components within a single service
 */

// Example: Testing user controller with database
const request = require('supertest');
const { expect } = require('chai');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/userModel');

describe('User API Integration Tests', () => {
  before(async () => {
    // Connect to test database
    await mongoose.connect('mongodb://localhost:27017/test_db', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  });
  
  beforeEach(async () => {
    // Clear users collection before each test
    await User.deleteMany({});
  });
  
  after(async () => {
    // Disconnect after tests
    await mongoose.connection.close();
  });
  
  describe('POST /users', () => {
    it('should create a new user', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!'
      };
      
      const response = await request(app)
        .post('/users')
        .send(userData)
        .expect(201);
      
      expect(response.body).to.have.property('id');
      expect(response.body.name).to.equal(userData.name);
      expect(response.body.email).to.equal(userData.email);
      expect(response.body).to.not.have.property('password');
      
      // Verify user was saved to database
      const savedUser = await User.findOne({ email: userData.email });
      expect(savedUser).to.not.be.null;
      expect(savedUser.name).to.equal(userData.name);
    });
    
    it('should return 400 if email already exists', async () => {
      // Create a user first
      await User.create({
        name: 'Existing User',
        email: 'existing@example.com',
        password: 'Password123!'
      });
      
      // Try to create another user with the same email
      const response = await request(app)
        .post('/users')
        .send({
          name: 'New User',
          email: 'existing@example.com',
          password: 'DifferentPass123!'
        })
        .expect(400);
      
      expect(response.body).to.have.property('message');
      expect(response.body.message).to.include('already exists');
    });
  });
});

/**
 * 3. Component Testing Example
 * 
 * Testing a service with mocked dependencies
 */

// Example: Testing order service with mocked product and payment services
const request = require('supertest');
const { expect } = require('chai');
const nock = require('nock');
const app = require('../src/app');

describe('Order Service Component Tests', () => {
  beforeEach(() => {
    // Clear all nock interceptors
    nock.cleanAll();
  });
  
  describe('POST /orders', () => {
    it('should create a new order with valid product and payment', async () => {
      // Mock product service response
      nock('http://product-service:3002')
        .get('/products/123')
        .reply(200, {
          id: '123',
          name: 'Test Product',
          price: 29.99,
          inStock: true
        });
      
      // Mock payment service response
      nock('http://payment-service:3003')
        .post('/payments')
        .reply(201, {
          id: 'pay_123',
          status: 'succeeded',
          amount: 29.99
        });
      
      const orderData = {
        productId: '123',
        quantity: 1,
        paymentMethod: 'credit_card',
        shippingAddress: {
          street: '123 Test St',
          city: 'Test City',
          zipCode: '12345'
        }
      };
      
      const response = await request(app)
        .post('/orders')
        .send(orderData)
        .expect(201);
      
      expect(response.body).to.have.property('id');
      expect(response.body.status).to.equal('confirmed');
      expect(response.body.totalAmount).to.equal(29.99);
      expect(response.body.productId).to.equal('123');
    });
    
    it('should return 400 if product is out of stock', async () => {
      // Mock product service response for out of stock product
      nock('http://product-service:3002')
        .get('/products/456')
        .reply(200, {
          id: '456',
          name: 'Out of Stock Product',
          price: 49.99,
          inStock: false
        });
      
      const orderData = {
        productId: '456',
        quantity: 1,
        paymentMethod: 'credit_card',
        shippingAddress: {
          street: '123 Test St',
          city: 'Test City',
          zipCode: '12345'
        }
      };
      
      const response = await request(app)
        .post('/orders')
        .send(orderData)
        .expect(400);
      
      expect(response.body).to.have.property('message');
      expect(response.body.message).to.include('out of stock');
    });
    
    it('should return 500 if payment service fails', async () => {
      // Mock product service response
      nock('http://product-service:3002')
        .get('/products/123')
        .reply(200, {
          id: '123',
          name: 'Test Product',
          price: 29.99,
          inStock: true
        });
      
      // Mock payment service failure
      nock('http://payment-service:3003')
        .post('/payments')
        .reply(500, {
          error: 'Payment processing failed'
        });
      
      const orderData = {
        productId: '123',
        quantity: 1,
        paymentMethod: 'credit_card',
        shippingAddress: {
          street: '123 Test St',
          city: 'Test City',
          zipCode: '12345'
        }
      };
      
      const response = await request(app)
        .post('/orders')
        .send(orderData)
        .expect(500);
      
      expect(response.body).to.have.property('message');
      expect(response.body.message).to.include('payment failed');
    });
  });
});

/**
 * 4. Contract Testing Example
 * 
 * Testing the contract between services using Pact
 */

// Example: Consumer (Order Service) contract test
const { Pact } = require('@pact-foundation/pact');
const { expect } = require('chai');
const { ProductClient } = require('../src/clients/productClient');

describe('Product Service Client Contract Tests', () => {
  const provider = new Pact({
    consumer: 'OrderService',
    provider: 'ProductService',
    port: 8888,
    log: './logs/pact.log',
    dir: './pacts',
    logLevel: 'warn'
  });
  
  before(() => provider.setup());
  after(() => provider.finalize());
  
  describe('getting a product', () => {
    before(() => {
      return provider.addInteraction({
        state: 'a product with ID 123 exists',
        uponReceiving: 'a request for product 123',
        withRequest: {
          method: 'GET',
          path: '/products/123'
        },
        willRespondWith: {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          },
          body: {
            id: '123',
            name: 'Test Product',
            price: 29.99,
            inStock: true
          }
        }
      });
    });
    
    it('should return the product when it exists', async () => {
      const productClient = new ProductClient(`http://localhost:${provider.port}`);
      const product = await productClient.getProduct('123');
      
      expect(product).to.deep.equal({
        id: '123',
        name: 'Test Product',
        price: 29.99,
        inStock: true
      });
    });
  });
  
  describe('getting a non-existent product', () => {
    before(() => {
      return provider.addInteraction({
        state: 'a product with ID 999 does not exist',
        uponReceiving: 'a request for product 999',
        withRequest: {
          method: 'GET',
          path: '/products/999'
        },
        willRespondWith: {
          status: 404,
          headers: {
            'Content-Type': 'application/json'
          },
          body: {
            message: 'Product not found'
          }
        }
      });
    });
    
    it('should throw an error when product does not exist', async () => {
      const productClient = new ProductClient(`http://localhost:${provider.port}`);
      
      try {
        await productClient.getProduct('999');
        throw new Error('Expected error was not thrown');
      } catch (error) {
        expect(error.message).to.include('Product not found');
        expect(error.status).to.equal(404);
      }
    });
  });
});

/**
 * 5. End-to-End Testing Example
 * 
 * Testing the entire system with all services running
 */

// Example: E2E test for order creation flow
const { expect } = require('chai');
const axios = require('axios');

describe('Order Creation E2E Tests', function() {
  // Increase timeout for E2E tests
  this.timeout(10000);
  
  let authToken;
  let userId;
  let productId;
  
  before(async () => {
    // Register a test user
    const registerResponse = await axios.post('http://localhost:3000/api/auth/register', {
      name: 'E2E Test User',
      email: `e2e-test-${Date.now()}@example.com`,
      password: 'TestPassword123!'
    });
    
    userId = registerResponse.data.id;
    
    // Login to get auth token
    const loginResponse = await axios.post('http://localhost:3000/api/auth/login', {
      email: registerResponse.data.email,
      password: 'TestPassword123!'
    });
    
    authToken = loginResponse.data.token;
    
    // Get a product ID to use in tests
    const productsResponse = await axios.get('http://localhost:3000/api/products');
    productId = productsResponse.data[0].id;
  });
  
  after(async () => {
    // Clean up - delete test user
    if (userId) {
      try {
        await axios.delete(`http://localhost:3000/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${authToken}` }
        });
      } catch (error) {
        console.error('Error cleaning up test user:', error.message);
      }
    }
  });
  
  it('should create an order through the entire system', async () => {
    // 1. Create an order
    const orderData = {
      productId,
      quantity: 1,
      paymentMethod: 'credit_card',
      paymentDetails: {
        cardNumber: '4242424242424242',
        expiryMonth: '12',
        expiryYear: '2025',
        cvc: '123'
      },
      shippingAddress: {
        street: '123 E2E Test St',
        city: 'Test City',
        state: 'TS',
        zipCode: '12345',
        country: 'Test Country'
      }
    };
    
    const orderResponse = await axios.post(
      'http://localhost:3000/api/orders',
      orderData,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    expect(orderResponse.status).to.equal(201);
    expect(orderResponse.data).to.have.property('id');
    expect(orderResponse.data.status).to.equal('confirmed');
    
    const orderId = orderResponse.data.id;
    
    // 2. Verify order was created correctly
    const getOrderResponse = await axios.get(
      `http://localhost:3000/api/orders/${orderId}`,
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    
    expect(getOrderResponse.status).to.equal(200);
    expect(getOrderResponse.data.id).to.equal(orderId);
    expect(getOrderResponse.data.productId).to.equal(productId);
    expect(getOrderResponse.data.userId).to.equal(userId);
    
    // 3. Verify payment was processed
    expect(getOrderResponse.data).to.have.property('payment');
    expect(getOrderResponse.data.payment.status).to.equal('succeeded');
    
    // 4. Verify inventory was updated (optional, depends on implementation)
    const productResponse = await axios.get(`http://localhost:3000/api/products/${productId}`);
    expect(productResponse.status).to.equal(200);
    
    // 5. Verify notification was sent (this would require a mock notification service with API)
    // const notificationsResponse = await axios.get(
    //   `http://localhost:3000/api/users/${userId}/notifications`,
    //   { headers: { Authorization: `Bearer ${authToken}` } }
    // );
    // 
    // const orderNotification = notificationsResponse.data.find(
    //   notification => notification.type === 'order_confirmation' && notification.orderId === orderId
    // );
    // 
    // expect(orderNotification).to.exist;
  });
});

/**
 * 6. Performance Testing Example
 * 
 * Using Artillery for load testing
 */

// Example: artillery.yml configuration file
/*
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 5
      rampTo: 20
      name: "Warm up phase"
    - duration: 120
      arrivalRate: 20
      name: "Sustained load"
    - duration: 60
      arrivalRate: 20
      rampTo: 40
      name: "Increased load"
  payload:
    path: "users.csv"
    fields:
      - "email"
      - "password"

scenarios:
  - name: "User login and browse products"
    flow:
      - post:
          url: "/api/auth/login"
          json:
            email: "{{ email }}"
            password: "{{ password }}"
          capture:
            - json: "$.token"
              as: "token"
      
      - get:
          url: "/api/products"
          headers:
            Authorization: "Bearer {{ token }}"
          capture:
            - json: "$[0].id"
              as: "productId"
      
      - get:
          url: "/api/products/{{ productId }}"
          headers:
            Authorization: "Bearer {{ token }}"
      
      - think: 3
      
      - get:
          url: "/api/products/categories"
          headers:
            Authorization: "Bearer {{ token }}"
      
      - get:
          url: "/api/products?category=electronics"
          headers:
            Authorization: "Bearer {{ token }}"
*/

/**
 * 7. Chaos Testing Example
 * 
 * Using Chaos Monkey for Spring Boot (conceptual example)
 */

// Example: Chaos Monkey configuration (conceptual)
/*
// In a real implementation, you would use a tool like Chaos Monkey for Spring Boot,
// Chaos Toolkit, or a custom implementation

// chaos-monkey-config.js
module.exports = {
  enabled: true,
  services: [
    {
      name: 'user-service',
      attacks: [
        {
          type: 'latency',
          probability: 0.2,
          latencyRangeMs: [1000, 5000]
        },
        {
          type: 'exception',
          probability: 0.1,
          exceptionTypes: ['DatabaseConnectionError', 'TimeoutError']
        }
      ]
    },
    {
      name: 'order-service',
      attacks: [
        {
          type: 'killApplication',
          probability: 0.05,
          cronExpression: '0 0 * * * *' // Once per hour
        }
      ]
    }
  ]
};

// Example middleware for latency attacks
function chaosLatencyMiddleware(req, res, next) {
  const config = require('./chaos-monkey-config');
  if (!config.enabled) return next();
  
  const serviceName = process.env.SERVICE_NAME;
  const serviceConfig = config.services.find(s => s.name === serviceName);
  
  if (!serviceConfig) return next();
  
  const latencyAttack = serviceConfig.attacks.find(a => a.type === 'latency');
  if (!latencyAttack) return next();
  
  if (Math.random() < latencyAttack.probability) {
    const [min, max] = latencyAttack.latencyRangeMs;
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    
    console.log(`[CHAOS MONKEY] Adding ${delay}ms latency to request`);
    setTimeout(next, delay);
  } else {
    next();
  }
}
*/

/**
 * 8. Security Testing Example
 * 
 * Using OWASP ZAP for security scanning
 */

// Example: OWASP ZAP API script (conceptual)
/*
const ZapClient = require('zaproxy');
const { expect } = require('chai');

describe('Security Tests', function() {
  this.timeout(300000); // 5 minutes timeout for security scans
  
  let zapClient;
  const apiKey = process.env.ZAP_API_KEY || '';
  const target = 'http://localhost:3000';
  
  before(async () => {
    zapClient = new ZapClient({
      apiKey,
      proxy: {
        host: 'localhost',
        port: 8080
      }
    });
    
    // Clear previous scan data
    await zapClient.core.newSession('', true);
    
    // Access the target to ensure it's in the site tree
    await zapClient.core.accessUrl(target);
    
    // Spider the target to discover endpoints
    const scanId = await zapClient.spider.scan(target);
    
    // Wait for spider to complete
    let status;
    do {
      await new Promise(resolve => setTimeout(resolve, 5000));
      status = await zapClient.spider.status(scanId);
    } while (parseInt(status) < 100);
  });
  
  it('should not have high-risk vulnerabilities', async () => {
    // Start active scan
    const scanId = await zapClient.ascan.scan(target);
    
    // Wait for active scan to complete
    let status;
    do {
      await new Promise(resolve => setTimeout(resolve, 10000));
      status = await zapClient.ascan.status(scanId);
      console.log(`Scan progress: ${status}%`);
    } while (parseInt(status) < 100);
    
    // Get alerts
    const alerts = await zapClient.core.alerts(target);
    
    // Filter high-risk alerts
    const highRiskAlerts = alerts.filter(alert => alert.risk === 'High');
    
    // Generate report
    console.log('Security scan completed');
    console.log(`Total alerts: ${alerts.length}`);
    console.log(`High-risk alerts: ${highRiskAlerts.length}`);
    
    if (highRiskAlerts.length > 0) {
      console.log('High-risk vulnerabilities found:');
      highRiskAlerts.forEach(alert => {
        console.log(`- ${alert.name}: ${alert.url}`);
      });
    }
    
    // Fail test if high-risk vulnerabilities are found
    expect(highRiskAlerts.length).to.equal(0, 'High-risk vulnerabilities detected');
  });
});
*/

/**
 * 9. Resilience Testing Example
 * 
 * Testing service resilience with circuit breakers
 */

// Example: Testing circuit breaker behavior
const { expect } = require('chai');
const nock = require('nock');
const CircuitBreaker = require('opossum');
const ProductClient = require('../src/clients/productClient');

describe('Circuit Breaker Resilience Tests', () => {
  let productClient;
  let breaker;
  
  beforeEach(() => {
    nock.cleanAll();
    
    // Create a new client for each test
    productClient = new ProductClient('http://product-service:3002');
    
    // Create a circuit breaker for the getProduct method
    breaker = new CircuitBreaker(productClient.getProduct.bind(productClient), {
      timeout: 3000,
      errorThresholdPercentage: 50,
      resetTimeout: 10000
    });
  });
  
  it('should successfully call service when it is available', async () => {
    // Mock successful response
    nock('http://product-service:3002')
      .get('/products/123')
      .reply(200, {
        id: '123',
        name: 'Test Product',
        price: 29.99
      });
    
    const result = await breaker.fire('123');
    
    expect(result).to.deep.equal({
      id: '123',
      name: 'Test Product',
      price: 29.99
    });
    expect(breaker.status.stats.successes).to.equal(1);
    expect(breaker.status.stats.failures).to.equal(0);
    expect(breaker.status.state).to.equal('closed');
  });
  
  it('should trip circuit after multiple failures', async () => {
    // Mock service failure
    nock('http://product-service:3002')
      .get('/products/123')
      .times(5)
      .reply(500, { error: 'Internal Server Error' });
    
    // Make multiple requests to trigger circuit breaker
    const promises = [];
    for (let i = 0; i < 5; i++) {
      promises.push(breaker.fire('123').catch(err => err));
    }
    
    await Promise.all(promises);
    
    // Circuit should be open now
    expect(breaker.status.state).to.equal('open');
    
    // Next request should fail fast without calling the service
    const startTime = Date.now();
    try {
      await breaker.fire('123');
      throw new Error('Expected circuit to be open');
    } catch (error) {
      const duration = Date.now() - startTime;
      expect(duration).to.be.lessThan(100); // Should fail fast
      expect(error.message).to.include('Circuit breaker is open');
    }
  });
  
  it('should use fallback when circuit is open', async () => {
    // Set up fallback
    breaker.fallback(() => ({
      id: '123',
      name: 'Fallback Product',
      price: 0,
      isFallback: true
    }));
    
    // Mock service failure
    nock('http://product-service:3002')
      .get('/products/123')
      .times(5)
      .reply(500, { error: 'Internal Server Error' });
    
    // Make multiple requests to trigger circuit breaker
    for (let i = 0; i < 5; i++) {
      await breaker.fire('123').catch(err => err);
    }
    
    // Circuit should be open now
    expect(breaker.status.state).to.equal('open');
    
    // Next request should use fallback
    const result = await breaker.fire('123');
    expect(result).to.deep.equal({
      id: '123',
      name: 'Fallback Product',
      price: 0,
      isFallback: true
    });
  });
  
  it('should go to half-open state after reset timeout', async function() {
    this.timeout(15000); // Increase timeout for this test
    
    // Mock service failure
    nock('http://product-service:3002')
      .get('/products/123')
      .times(5)
      .reply(500, { error: 'Internal Server Error' });
    
    // Make multiple requests to trigger circuit breaker
    for (let i = 0; i < 5; i++) {
      await breaker.fire('123').catch(err => err);
    }
    
    // Circuit should be open now
    expect(breaker.status.state).to.equal('open');
    
    // Wait for reset timeout (10 seconds)
    await new Promise(resolve => setTimeout(resolve, 11000));
    
    // Circuit should be half-open now
    expect(breaker.status.state).to.equal('half-open');
    
    // Mock successful response for the test request
    nock('http://product-service:3002')
      .get('/products/123')
      .reply(200, {
        id: '123',
        name: 'Test Product',
        price: 29.99
      });
    
    // Make a request, which should succeed and close the circuit
    const result = await breaker.fire('123');
    
    expect(result).to.deep.equal({
      id: '123',
      name: 'Test Product',
      price: 29.99
    });
    
    // Circuit should be closed now
    expect(breaker.status.state).to.equal('closed');
  });
});