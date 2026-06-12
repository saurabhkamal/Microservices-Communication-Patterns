# Microservices Communication Patterns

A hands-on Node.js project demonstrating three major microservices communication patterns: **REST API**, **Apache Kafka (Event-Driven)**, and **gRPC**. Built as a simplified e-commerce checkout system with five independent services.

---

## What This Project Demonstrates

| Pattern | Used Between | Style |
|---|---|---|
| REST API | User → Order → Product | Synchronous request-response |
| Kafka | Order → Notification, Inventory | Asynchronous event-driven |
| gRPC | Order ↔ Product (prepared) | Binary RPC with Protobuf |

---

## Architecture Overview

```
                         ┌─────────────────┐
                         │   User Service   │  :3000
                         │  POST /checkout  │
                         └────────┬────────┘
                                  │ REST
                                  ▼
                         ┌─────────────────┐
                         │  Order Service   │  :3002
                         │  Creates orders  │
                         └──┬──────────┬───┘
                            │ REST     │ Kafka publish
                            ▼          ▼
                  ┌──────────────┐  ┌──────────────────────┐
                  │Product Service│  │   order-events topic  │
                  │    :3001      │  └──────────┬───────────┘
                  └──────────────┘             │
                                    ┌──────────┴──────────┐
                                    ▼                     ▼
                          ┌──────────────────┐  ┌──────────────────┐
                          │Notification Svc  │  │ Inventory Service │
                          │  Sends emails    │  │  Updates stock    │
                          └──────────────────┘  └──────────────────┘
```

---

## Services

### User Service — Port 3000
Entry point for the checkout flow. Validates the user and delegates order creation to the Order Service via REST.

- `POST /api/checkout` — accepts `userId`, `productId`, `quantity`

### Order Service — Port 3002
Core orchestrator. Creates orders by calling the Product Service (REST), persists them in memory, and publishes an `order.created` event to Kafka.

- `POST /api/orders` — creates a new order
- `GET /api/orders/:orderId` — fetches order by ID

### Product Service — Port 3001
Manages product catalog and stock levels.

- `GET /api/products/:id` — get product details
- `GET /api/stock/:id` — check current stock
- `POST /api/deduct-stock` — deduct stock when an order is placed

### Notification Service (Kafka Consumer)
Listens on the `order-events` Kafka topic and simulates sending a confirmation email whenever a new order is created.

### Inventory Service (Kafka Consumer)
Listens on the `order-events` Kafka topic and updates its local inventory whenever a new order is created, keeping stock counts in sync independently of the Product Service.

---

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **HTTP Client:** Axios
- **Message Broker:** Apache Kafka + Zookeeper (via Docker)
- **Kafka Client:** kafkajs
- **RPC:** gRPC with Protocol Buffers (`@grpc/grpc-js`, `@grpc/proto-loader`)

---

## Project Structure

```
mircoservices/
├── user-service/          # REST entry point (port 3000)
├── order-service/         # Order orchestrator (port 3002)
│   ├── server.js
│   ├── kafka-producer.js  # Publishes order events
│   ├── kafka-test.js      # Test Kafka publishing
│   ├── grpc-client.js     # gRPC client (prepared)
│   └── grpc-test.js       # Test gRPC communication
├── product-service/       # Product catalog (port 3001)
├── notification-service/  # Kafka consumer — email alerts
├── inventory-service/     # Kafka consumer — stock tracking
├── shared-proto/
│   └── product.proto      # Protobuf definition for gRPC
├── docker-compose.yml     # Kafka + Zookeeper setup
└── rest-test.sh           # End-to-end REST test script
```

---

## Getting Started

### Prerequisites
- Node.js installed
- Docker Desktop installed and running

### 1. Install dependencies

Run in the project root and in each service folder:

```bash
npm install
cd user-service && npm install
cd ../order-service && npm install
cd ../product-service && npm install
cd ../notification-service && npm install
cd ../inventory-service && npm install
```

### 2. Start Kafka and Zookeeper

```bash
docker-compose up -d
```

### 3. Start all services (separate terminals)

```bash
# Terminal 1
cd user-service && node server.js

# Terminal 2
cd order-service && node server.js

# Terminal 3
cd product-service && node server.js

# Terminal 4
cd notification-service && node server.js

# Terminal 5
cd inventory-service && node server.js
```

### 4. Test REST flow

```bash
bash rest-test.sh
```

Or manually:

```bash
curl -X POST http://localhost:3000/api/checkout \
  -H "Content-Type: application/json" \
  -d '{"userId": "1", "productId": "1", "quantity": 2}'
```

### 5. Test Kafka events

```bash
cd order-service && node kafka-test.js
```

---

## How the Checkout Flow Works

1. Client calls `POST /api/checkout` on the **User Service**
2. User Service finds the user and calls **Order Service** via REST
3. Order Service calls **Product Service** to get product details and deduct stock
4. Order Service saves the order and publishes an `order.created` event to Kafka
5. **Notification Service** picks up the event and logs a simulated email
6. **Inventory Service** picks up the event and updates its stock independently

---

## gRPC (Prepared)

A Protocol Buffer definition exists at `shared-proto/product.proto` with three RPC methods: `GetProduct`, `CheckStock`, and `DeductStock`. The Order Service has a gRPC client ready in `grpc-client.js`. The Product Service gRPC server implementation is the next step to activate this communication channel.
