/**
 * Day 12 Deployment Examples: Microservices Architecture
 * 
 * This file contains examples of deployment configurations for microservices architecture.
 */

/**
 * 1. Docker Deployment Examples
 */

// Example: Dockerfile for a Node.js microservice
/*
FROM node:16-alpine

WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Expose the service port
EXPOSE 3000

# Set environment variables
ENV NODE_ENV=production

# Start the service
CMD ["node", "src/app.js"]
*/

// Example: docker-compose.yml for local development
/*
version: '3.8'

services:
  api-gateway:
    build: ./api-gateway
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - PORT=3000
      - SERVICE_REGISTRY=http://service-registry:3002
      - JWT_SECRET=your_jwt_secret_key
    volumes:
      - ./api-gateway:/usr/src/app
      - /usr/src/app/node_modules
    depends_on:
      - service-registry
    networks:
      - microservices-network

  user-service:
    build: ./user-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - PORT=3001
      - MONGO_URI=mongodb://mongodb:27017/user-service
      - SERVICE_REGISTRY=http://service-registry:3002
      - RABBITMQ_URL=amqp://rabbitmq:5672
    volumes:
      - ./user-service:/usr/src/app
      - /usr/src/app/node_modules
    depends_on:
      - mongodb
      - rabbitmq
      - service-registry
    networks:
      - microservices-network

  service-registry:
    build: ./service-registry
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=development
      - PORT=3002
      - MONGO_URI=mongodb://mongodb:27017/service-registry
    volumes:
      - ./service-registry:/usr/src/app
      - /usr/src/app/node_modules
    depends_on:
      - mongodb
    networks:
      - microservices-network

  notification-service:
    build: ./notification-service
    ports:
      - "3003:3003"
    environment:
      - NODE_ENV=development
      - PORT=3003
      - MONGO_URI=mongodb://mongodb:27017/notification-service
      - SERVICE_REGISTRY=http://service-registry:3002
      - RABBITMQ_URL=amqp://rabbitmq:5672
    volumes:
      - ./notification-service:/usr/src/app
      - /usr/src/app/node_modules
    depends_on:
      - mongodb
      - rabbitmq
      - service-registry
    networks:
      - microservices-network

  mongodb:
    image: mongo:4.4
    ports:
      - "27017:27017"
    volumes:
      - mongodb-data:/data/db
    networks:
      - microservices-network

  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"  # AMQP port
      - "15672:15672"  # Management UI
    volumes:
      - rabbitmq-data:/var/lib/rabbitmq
    networks:
      - microservices-network

networks:
  microservices-network:
    driver: bridge

volumes:
  mongodb-data:
  rabbitmq-data:
*/

/**
 * 2. Kubernetes Deployment Examples
 */

// Example: Namespace definition
/*
apiVersion: v1
kind: Namespace
metadata:
  name: microservices
*/

// Example: ConfigMap for environment variables
/*
apiVersion: v1
kind: ConfigMap
metadata:
  name: microservices-config
  namespace: microservices
data:
  NODE_ENV: "production"
  SERVICE_REGISTRY_URL: "http://service-registry:3002"
  RABBITMQ_URL: "amqp://rabbitmq:5672"
*/

// Example: Secret for sensitive data
/*
apiVersion: v1
kind: Secret
metadata:
  name: microservices-secrets
  namespace: microservices
type: Opaque
data:
  # Base64 encoded values
  JWT_SECRET: "eW91cl9qd3Rfc2VjcmV0X2tleQ=="  # your_jwt_secret_key
  MONGO_URI: "bW9uZ29kYjovL3VzZXJuYW1lOnBhc3N3b3JkQG1vbmdvZGI6MjcwMTcvbWljcm9zZXJ2aWNlcz9hdXRoU291cmNlPWFkbWlu"  # mongodb://username:password@mongodb:27017/microservices?authSource=admin
*/

// Example: Deployment for API Gateway
/*
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: microservices
spec:
  replicas: 2
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: your-registry/api-gateway:latest
        ports:
        - containerPort: 3000
        env:
        - name: PORT
          value: "3000"
        - name: NODE_ENV
          valueFrom:
            configMapKeyRef:
              name: microservices-config
              key: NODE_ENV
        - name: SERVICE_REGISTRY
          valueFrom:
            configMapKeyRef:
              name: microservices-config
              key: SERVICE_REGISTRY_URL
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: microservices-secrets
              key: JWT_SECRET
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "200m"
            memory: "256Mi"
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 10
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 15
          periodSeconds: 20
*/

// Example: Service for API Gateway
/*
apiVersion: v1
kind: Service
metadata:
  name: api-gateway
  namespace: microservices
spec:
  selector:
    app: api-gateway
  ports:
  - port: 3000
    targetPort: 3000
  type: ClusterIP
*/

// Example: Deployment for User Service
/*
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
  namespace: microservices
spec:
  replicas: 2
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
        - name: PORT
          value: "3001"
        - name: NODE_ENV
          valueFrom:
            configMapKeyRef:
              name: microservices-config
              key: NODE_ENV
        - name: MONGO_URI
          valueFrom:
            secretKeyRef:
              name: microservices-secrets
              key: MONGO_URI
        - name: SERVICE_REGISTRY
          valueFrom:
            configMapKeyRef:
              name: microservices-config
              key: SERVICE_REGISTRY_URL
        - name: RABBITMQ_URL
          valueFrom:
            configMapKeyRef:
              name: microservices-config
              key: RABBITMQ_URL
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "200m"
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
*/

// Example: Service for User Service
/*
apiVersion: v1
kind: Service
metadata:
  name: user-service
  namespace: microservices
spec:
  selector:
    app: user-service
  ports:
  - port: 3001
    targetPort: 3001
  type: ClusterIP
*/

// Example: Ingress for API Gateway
/*
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: microservices-ingress
  namespace: microservices
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
    kubernetes.io/ingress.class: "nginx"
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
    nginx.ingress.kubernetes.io/ssl-redirect: "true"
spec:
  tls:
  - hosts:
    - api.yourdomain.com
    secretName: api-tls-secret
  rules:
  - host: api.yourdomain.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: api-gateway
            port:
              number: 3000
*/

// Example: HorizontalPodAutoscaler for API Gateway
/*
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
  namespace: microservices
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 2
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
*/

/**
 * 3. CI/CD Pipeline Examples
 */

// Example: GitHub Actions workflow for CI/CD
/*
name: Microservices CI/CD

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:4.4
        ports:
          - 27017:27017
      
      rabbitmq:
        image: rabbitmq:3-management
        ports:
          - 5672:5672
    
    strategy:
      matrix:
        service: [api-gateway, user-service, service-registry, notification-service]
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Use Node.js 16.x
      uses: actions/setup-node@v2
      with:
        node-version: 16.x
        cache: 'npm'
        cache-dependency-path: ${{ matrix.service }}/package-lock.json
    
    - name: Install dependencies
      run: |
        cd ${{ matrix.service }}
        npm ci
    
    - name: Lint
      run: |
        cd ${{ matrix.service }}
        npm run lint
    
    - name: Run tests
      run: |
        cd ${{ matrix.service }}
        npm test
      env:
        NODE_ENV: test
        MONGO_URI: mongodb://localhost:27017/test
        RABBITMQ_URL: amqp://localhost:5672
    
    - name: Build Docker image
      run: |
        cd ${{ matrix.service }}
        docker build -t ${{ github.repository }}/${{ matrix.service }}:${{ github.sha }} .
    
    - name: Login to Docker Hub
      if: github.event_name != 'pull_request'
      uses: docker/login-action@v1
      with:
        username: ${{ secrets.DOCKER_HUB_USERNAME }}
        password: ${{ secrets.DOCKER_HUB_ACCESS_TOKEN }}
    
    - name: Push Docker image
      if: github.event_name != 'pull_request'
      run: |
        docker tag ${{ github.repository }}/${{ matrix.service }}:${{ github.sha }} ${{ github.repository }}/${{ matrix.service }}:latest
        docker push ${{ github.repository }}/${{ matrix.service }}:${{ github.sha }}
        docker push ${{ github.repository }}/${{ matrix.service }}:latest
  
  deploy:
    needs: build-and-test
    if: github.event_name != 'pull_request'
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Install kubectl
      uses: azure/setup-kubectl@v1
      with:
        version: 'v1.21.0'
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v1
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-west-2
    
    - name: Update kubeconfig
      run: aws eks update-kubeconfig --name microservices-cluster --region us-west-2
    
    - name: Deploy to Kubernetes
      run: |
        # Update image tags in deployment files
        for service in api-gateway user-service service-registry notification-service; do
          sed -i "s|image: .*$service:.*|image: ${{ github.repository }}/$service:${{ github.sha }}|g" kubernetes/$service-deployment.yaml
          kubectl apply -f kubernetes/$service-deployment.yaml
        done
        
        # Apply other Kubernetes resources
        kubectl apply -f kubernetes/configmap.yaml
        kubectl apply -f kubernetes/services.yaml
        kubectl apply -f kubernetes/ingress.yaml
    
    - name: Verify deployment
      run: |
        for service in api-gateway user-service service-registry notification-service; do
          kubectl rollout status deployment/$service -n microservices --timeout=180s
        done
*/

/**
 * 4. Monitoring and Observability Examples
 */

// Example: Prometheus configuration for metrics
/*
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'api-gateway'
    metrics_path: '/metrics'
    static_configs:
      - targets: ['api-gateway:3000']
        labels:
          service: 'api-gateway'
  
  - job_name: 'user-service'
    metrics_path: '/metrics'
    static_configs:
      - targets: ['user-service:3001']
        labels:
          service: 'user-service'
  
  - job_name: 'service-registry'
    metrics_path: '/metrics'
    static_configs:
      - targets: ['service-registry:3002']
        labels:
          service: 'service-registry'
  
  - job_name: 'notification-service'
    metrics_path: '/metrics'
    static_configs:
      - targets: ['notification-service:3003']
        labels:
          service: 'notification-service'
  
  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']
*/

// Example: Grafana dashboard configuration (JSON model)
/*
{
  "annotations": {
    "list": [
      {
        "builtIn": 1,
        "datasource": "-- Grafana --",
        "enable": true,
        "hide": true,
        "iconColor": "rgba(0, 211, 255, 1)",
        "name": "Annotations & Alerts",
        "type": "dashboard"
      }
    ]
  },
  "editable": true,
  "gnetId": null,
  "graphTooltip": 0,
  "id": 1,
  "links": [],
  "panels": [
    {
      "aliasColors": {},
      "bars": false,
      "dashLength": 10,
      "dashes": false,
      "datasource": null,
      "fieldConfig": {
        "defaults": {
          "custom": {}
        },
        "overrides": []
      },
      "fill": 1,
      "fillGradient": 0,
      "gridPos": {
        "h": 8,
        "w": 12,
        "x": 0,
        "y": 0
      },
      "hiddenSeries": false,
      "id": 2,
      "legend": {
        "avg": false,
        "current": false,
        "max": false,
        "min": false,
        "show": true,
        "total": false,
        "values": false
      },
      "lines": true,
      "linewidth": 1,
      "nullPointMode": "null",
      "options": {
        "alertThreshold": true
      },
      "percentage": false,
      "pluginVersion": "7.2.0",
      "pointradius": 2,
      "points": false,
      "renderer": "flot",
      "seriesOverrides": [],
      "spaceLength": 10,
      "stack": false,
      "steppedLine": false,
      "targets": [
        {
          "expr": "rate(http_request_duration_seconds_count{service=~\"$service\"}[5m])",
          "interval": "",
          "legendFormat": "{{service}} - {{method}} {{route}}",
          "refId": "A"
        }
      ],
      "thresholds": [],
      "timeFrom": null,
      "timeRegions": [],
      "timeShift": null,
      "title": "Request Rate",
      "tooltip": {
        "shared": true,
        "sort": 0,
        "value_type": "individual"
      },
      "type": "graph",
      "xaxis": {
        "buckets": null,
        "mode": "time",
        "name": null,
        "show": true,
        "values": []
      },
      "yaxes": [
        {
          "format": "short",
          "label": "Requests / sec",
          "logBase": 1,
          "max": null,
          "min": null,
          "show": true
        },
        {
          "format": "short",
          "label": null,
          "logBase": 1,
          "max": null,
          "min": null,
          "show": true
        }
      ],
      "yaxis": {
        "align": false,
        "alignLevel": null
      }
    },
    {
      "aliasColors": {},
      "bars": false,
      "dashLength": 10,
      "dashes": false,
      "datasource": null,
      "fieldConfig": {
        "defaults": {
          "custom": {}
        },
        "overrides": []
      },
      "fill": 1,
      "fillGradient": 0,
      "gridPos": {
        "h": 8,
        "w": 12,
        "x": 12,
        "y": 0
      },
      "hiddenSeries": false,
      "id": 3,
      "legend": {
        "avg": false,
        "current": false,
        "max": false,
        "min": false,
        "show": true,
        "total": false,
        "values": false
      },
      "lines": true,
      "linewidth": 1,
      "nullPointMode": "null",
      "options": {
        "alertThreshold": true
      },
      "percentage": false,
      "pluginVersion": "7.2.0",
      "pointradius": 2,
      "points": false,
      "renderer": "flot",
      "seriesOverrides": [],
      "spaceLength": 10,
      "stack": false,
      "steppedLine": false,
      "targets": [
        {
          "expr": "histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket{service=~\"$service\"}[5m])) by (le, service, route, method))",
          "interval": "",
          "legendFormat": "{{service}} - {{method}} {{route}}",
          "refId": "A"
        }
      ],
      "thresholds": [],
      "timeFrom": null,
      "timeRegions": [],
      "timeShift": null,
      "title": "Request Duration (p95)",
      "tooltip": {
        "shared": true,
        "sort": 0,
        "value_type": "individual"
      },
      "type": "graph",
      "xaxis": {
        "buckets": null,
        "mode": "time",
        "name": null,
        "show": true,
        "values": []
      },
      "yaxes": [
        {
          "format": "s",
          "label": "Duration",
          "logBase": 1,
          "max": null,
          "min": null,
          "show": true
        },
        {
          "format": "short",
          "label": null,
          "logBase": 1,
          "max": null,
          "min": null,
          "show": true
        }
      ],
      "yaxis": {
        "align": false,
        "alignLevel": null
      }
    }
  ],
  "refresh": "10s",
  "schemaVersion": 26,
  "style": "dark",
  "tags": [],
  "templating": {
    "list": [
      {
        "allValue": null,
        "current": {
          "selected": false,
          "text": "All",
          "value": "$__all"
        },
        "datasource": "Prometheus",
        "definition": "label_values(http_request_duration_seconds_count, service)",
        "hide": 0,
        "includeAll": true,
        "label": "Service",
        "multi": true,
        "name": "service",
        "options": [],
        "query": "label_values(http_request_duration_seconds_count, service)",
        "refresh": 1,
        "regex": "",
        "skipUrlSync": false,
        "sort": 0,
        "tagValuesQuery": "",
        "tags": [],
        "tagsQuery": "",
        "type": "query",
        "useTags": false
      }
    ]
  },
  "time": {
    "from": "now-1h",
    "to": "now"
  },
  "timepicker": {},
  "timezone": "",
  "title": "Microservices Dashboard",
  "uid": "microservices",
  "version": 1
}
*/

// Example: Fluentd configuration for log collection
/*
<source>
  @type forward
  port 24224
  bind 0.0.0.0
</source>

<filter **>
  @type parser
  key_name log
  reserve_data true
  <parse>
    @type json
    json_parser json
  </parse>
</filter>

<match **>
  @type elasticsearch
  host elasticsearch
  port 9200
  logstash_format true
  logstash_prefix fluentd
  <buffer>
    @type file
    path /var/log/fluentd-buffers/kubernetes.system.buffer
    flush_mode interval
    retry_type exponential_backoff
    flush_thread_count 2
    flush_interval 5s
    retry_forever
    retry_max_interval 30
    chunk_limit_size 2M
    queue_limit_length 8
    overflow_action block
  </buffer>
</filter>
*/

// Example: OpenTelemetry configuration for distributed tracing
/*
const { NodeTracerProvider } = require('@opentelemetry/sdk-trace-node');
const { SimpleSpanProcessor } = require('@opentelemetry/sdk-trace-base');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');
const { Resource } = require('@opentelemetry/resources');
const { SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions');
const { trace } = require('@opentelemetry/api');
const { registerInstrumentations } = require('@opentelemetry/instrumentation');
const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');
const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
const { MongoDBInstrumentation } = require('@opentelemetry/instrumentation-mongodb');

module.exports = (serviceName) => {
  const provider = new NodeTracerProvider({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
    }),
  });

  const exporter = new JaegerExporter({
    serviceName: serviceName,
    host: process.env.JAEGER_HOST || 'localhost',
    port: process.env.JAEGER_PORT || 6832,
  });

  provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
  provider.register();

  registerInstrumentations({
    instrumentations: [
      new HttpInstrumentation(),
      new ExpressInstrumentation(),
      new MongoDBInstrumentation(),
    ],
  });

  return trace.getTracer(serviceName);
};
*/

/**
 * 5. Service Mesh Examples (Istio)
 */

// Example: Istio VirtualService for API Gateway
/*
apiVersion: networking.istio.io/v1alpha3
kind: VirtualService
metadata:
  name: api-gateway
  namespace: microservices
spec:
  hosts:
  - "api.yourdomain.com"
  gateways:
  - microservices-gateway
  http:
  - match:
    - uri:
        prefix: /
    route:
    - destination:
        host: api-gateway
        port:
          number: 3000
*/

// Example: Istio DestinationRule for circuit breaking
/*
apiVersion: networking.istio.io/v1alpha3
kind: DestinationRule
metadata:
  name: user-service
  namespace: microservices
spec:
  host: user-service
  trafficPolicy:
    connectionPool:
      http:
        http1MaxPendingRequests: 1
        maxRequestsPerConnection: 1
    outlierDetection:
      consecutive5xxErrors: 5
      interval: 30s
      baseEjectionTime: 30s
*/

// Example: Istio Gateway
/*
apiVersion: networking.istio.io/v1alpha3
kind: Gateway
metadata:
  name: microservices-gateway
  namespace: microservices
spec:
  selector:
    istio: ingressgateway
  servers:
  - port:
      number: 80
      name: http
      protocol: HTTP
    hosts:
    - "api.yourdomain.com"
    tls:
      httpsRedirect: true
  - port:
      number: 443
      name: https
      protocol: HTTPS
    hosts:
    - "api.yourdomain.com"
    tls:
      mode: SIMPLE
      credentialName: api-cert
*/

// Example: Istio AuthorizationPolicy
/*
apiVersion: security.istio.io/v1beta1
kind: AuthorizationPolicy
metadata:
  name: api-gateway-policy
  namespace: microservices
spec:
  selector:
    matchLabels:
      app: api-gateway
  rules:
  - from:
    - source:
        namespaces: ["istio-system"]
    to:
    - operation:
        methods: ["GET"]
        paths: ["/health", "/metrics"]
  - from:
    - source:
        principals: ["cluster.local/ns/microservices/sa/api-gateway"]
    to:
    - operation:
        methods: ["GET", "POST", "PUT", "DELETE"]
*/

/**
 * 6. Terraform Infrastructure as Code Examples
 */

// Example: Terraform configuration for AWS EKS cluster
/*
provider "aws" {
  region = "us-west-2"
}

module "vpc" {
  source = "terraform-aws-modules/vpc/aws"
  version = "3.0.0"

  name = "microservices-vpc"
  cidr = "10.0.0.0/16"

  azs             = ["us-west-2a", "us-west-2b", "us-west-2c"]
  private_subnets = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets  = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true

  tags = {
    Environment = "production"
    Project     = "microservices"
  }
}

module "eks" {
  source = "terraform-aws-modules/eks/aws"
  version = "17.1.0"

  cluster_name    = "microservices-cluster"
  cluster_version = "1.21"

  vpc_id  = module.vpc.vpc_id
  subnets = module.vpc.private_subnets

  node_groups = {
    application = {
      desired_capacity = 3
      max_capacity     = 5
      min_capacity     = 2

      instance_types = ["t3.medium"]
      k8s_labels = {
        Environment = "production"
        NodeType    = "application"
      }
    }
    database = {
      desired_capacity = 2
      max_capacity     = 3
      min_capacity     = 2

      instance_types = ["t3.large"]
      k8s_labels = {
        Environment = "production"
        NodeType    = "database"
      }
    }
  }

  manage_aws_auth = true

  tags = {
    Environment = "production"
    Project     = "microservices"
  }
}

resource "aws_security_group_rule" "cluster_ingress_workstation_https" {
  cidr_blocks       = ["0.0.0.0/0"]
  description       = "Allow workstation to communicate with the cluster API Server"
  from_port         = 443
  protocol          = "tcp"
  security_group_id = module.eks.cluster_security_group_id
  to_port           = 443
  type              = "ingress"
}

output "cluster_endpoint" {
  description = "Endpoint for EKS control plane"
  value       = module.eks.cluster_endpoint
}

output "cluster_security_group_id" {
  description = "Security group ID attached to the EKS cluster"
  value       = module.eks.cluster_security_group_id
}

output "kubectl_config" {
  description = "kubectl config as generated by the module"
  value       = module.eks.kubeconfig
}
*/

// Example: Terraform configuration for MongoDB Atlas
/*
provider "mongodbatlas" {
  public_key  = var.mongodb_atlas_public_key
  private_key = var.mongodb_atlas_private_key
}

resource "mongodbatlas_project" "microservices" {
  name   = "microservices"
  org_id = var.mongodb_atlas_org_id
}

resource "mongodbatlas_cluster" "microservices_cluster" {
  project_id = mongodbatlas_project.microservices.id
  name       = "microservices-cluster"

  provider_name               = "AWS"
  provider_region_name        = "US_WEST_2"
  provider_instance_size_name = "M10"
  mongo_db_major_version      = "4.4"

  replication_factor           = 3
  auto_scaling_disk_gb_enabled = true
  mongo_db_major_version       = "4.4"

  // Provider Settings "block"
  provider_disk_iops            = 100
  provider_encrypt_ebs_volume   = true
  provider_volume_type          = "STANDARD"
  provider_backup_enabled       = true
  provider_disk_type_name       = "STANDARD"
}

resource "mongodbatlas_database_user" "microservices_user" {
  username           = "microservices-app"
  password           = var.mongodb_password
  project_id         = mongodbatlas_project.microservices.id
  auth_database_name = "admin"

  roles {
    role_name     = "readWrite"
    database_name = "microservices"
  }

  scopes {
    name = mongodbatlas_cluster.microservices_cluster.name
    type = "CLUSTER"
  }
}

resource "mongodbatlas_project_ip_whitelist" "test" {
  project_id = mongodbatlas_project.microservices.id
  cidr_block = module.vpc.vpc_cidr_block
  comment    = "CIDR block for Microservices VPC"
}

output "connection_string" {
  value = mongodbatlas_cluster.microservices_cluster.connection_strings.0.standard_srv
}
*/

/**
 * 7. Blue-Green Deployment Examples
 */

// Example: Blue deployment
/*
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service-blue
  namespace: microservices
spec:
  replicas: 2
  selector:
    matchLabels:
      app: user-service
      version: blue
  template:
    metadata:
      labels:
        app: user-service
        version: blue
    spec:
      containers:
      - name: user-service
        image: your-registry/user-service:v1.0.0
        ports:
        - containerPort: 3001
        env:
        - name: VERSION
          value: "blue"
        # Other environment variables...
*/

// Example: Green deployment
/*
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service-green
  namespace: microservices
spec:
  replicas: 0  # Initially set to 0
  selector:
    matchLabels:
      app: user-service
      version: green
  template:
    metadata:
      labels:
        app: user-service
        version: green
    spec:
      containers:
      - name: user-service
        image: your-registry/user-service:v1.1.0
        ports:
        - containerPort: 3001
        env:
        - name: VERSION
          value: "green"
        # Other environment variables...
*/

// Example: Service for blue-green switching
/*
apiVersion: v1
kind: Service
metadata:
  name: user-service
  namespace: microservices
spec:
  selector:
    app: user-service
    version: blue  # Initially points to blue
  ports:
  - port: 3001
    targetPort: 3001
  type: ClusterIP
*/

// Example: Blue-Green switch script
/*
#!/bin/bash

# Script to switch between blue and green deployments

NAMESPACE="microservices"
SERVICE="user-service"
CURRENT_VERSION=$(kubectl get service $SERVICE -n $NAMESPACE -o jsonpath='{.spec.selector.version}')

echo "Current version: $CURRENT_VERSION"

if [ "$CURRENT_VERSION" == "blue" ]; then
  NEW_VERSION="green"
  OLD_VERSION="blue"
else
  NEW_VERSION="blue"
  OLD_VERSION="green"
fi

echo "Switching to $NEW_VERSION version..."

# Scale up the new version
kubectl scale deployment $SERVICE-$NEW_VERSION -n $NAMESPACE --replicas=2

# Wait for new version to be ready
kubectl rollout status deployment/$SERVICE-$NEW_VERSION -n $NAMESPACE

# Switch the service to the new version
kubectl patch service $SERVICE -n $NAMESPACE -p '{"spec":{"selector":{"version":"'$NEW_VERSION'"}}'

echo "Service switched to $NEW_VERSION version"

# Wait for connections to drain
sleep 60

# Scale down the old version
kubectl scale deployment $SERVICE-$OLD_VERSION -n $NAMESPACE --replicas=0

echo "Deployment complete: $SERVICE is now running $NEW_VERSION version"
*/