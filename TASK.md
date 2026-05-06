# Coding Challenge: Pawn Loan Service

## Context

You are working on a pawn shop system consisting of several microservices.  
The **Customer Service** is already implemented and publishes events via Kafka.  
Your task is to implement the **Pawn Loan Service**.

## Timeframe

Approx. 90 minutes

## Requirements

- Docker and Docker Compose installed
- Node.js 20+ for local development

## Setup

```bash
# Start the infrastructure
docker-compose up -d zookeeper kafka

# Wait 30 seconds, then start the Customer Service
docker-compose up -d customer-service

# Develop the Pawn Loan Service locally
cd pawn-loan-service
npm install
npm run dev
```

# Your Task

Implement the Pawn Loan Service with the following requirements:

## 1. Kafka Consumer (Event-Driven)

The service must react to events from the Customer Service:

- `CUSTOMER_CREATED`: Store the customer data, especially `creditScore`
- `CUSTOMER_UPDATED`: Update stored customer data
- `CUSTOMER_DELETED`: Mark/delete customer data

## 2. REST API Endpoints

| Method | Endpoint                | Description                                              |
| :----- | :---------------------- | :------------------------------------------------------- |
| POST   | `/api/loans`            | Create a new pawn loan                                   |
| GET    | `/api/loans/:id`        | Retrieve a single loan                                   |
| GET    | `/api/loans`            | List all loans, optionally filtered by `?customerId=xxx` |
| POST   | `/api/loans/:id/redeem` | Redeem a loan, meaning the pawned item is bought back    |

## 3. Business Logic

See `contracts/events.ts` for the business rules:

- **Loan amount:** 60% of the estimated item value
- **Interest rate:** Depends on the customer’s credit score
- **Term:** 30 days
- **Validation:** Only known customers may take out loans

## 4. Event Publishing

Events must be published when the loan status changes:

- `PAWN_LOAN_CREATED`
- `PAWN_LOAN_REDEEMED`
- `PAWN_LOAN_DEFAULTED` (bonus)

The event schemas are defined in `contracts/events.ts`.

## 5. Request/Response Schemas

**POST `/api/loans`** — Request:

```json
{
  "customerId": "uuid",
  "itemDescription": "18-karat gold necklace",
  "estimatedValue": 500
}
```

**POST `/api/loans`** — Response:

```json
{
  "id": "uuid",
  "customerId": "uuid",
  "itemDescription": "18-karat gold necklace",
  "estimatedValue": 500,
  "loanAmount": 300,
  "interestRate": 0.1,
  "dueDate": "2024-02-15T10:30:00Z",
  "status": "ACTIVE",
  "createdAt": "2024-01-16T10:30:00Z"
}
```

**POST `/api/loans/:id/redeem`** — Response:

```json
{
  "id": "uuid",
  "status": "REDEEMED",
  "totalPaid": 330,
  "redeemedAt": "2024-02-10T14:00:00Z"
}
```

## Evaluation Criteria

### Must-Have

- [ ] Kafka consumer works and stores customer data
- [ ] REST endpoints are implemented and validate input
- [ ] Business logic, especially loan calculation, is correct
- [ ] Events are published correctly and comply with the contract
- [ ] Code is type-safe using TypeScript strict mode

### Nice-to-Have

- [ ] Clean project structure with separate services, models, and routes
- [ ] Error handling and meaningful error messages
- [ ] Idempotency in event processing
- [ ] Unit tests for business logic
- [ ] Logging

### Bonus

- [ ] Automatic default detection when the due date has passed
- [ ] Pagination for the list endpoint
- [ ] OpenAPI/Swagger documentation

## Test Scenario

```bash
# 1. Create customer
curl -X POST http://localhost:3001/api/customers \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Max","lastName":"Mustermann","email":"max@test.de","creditScore":750}'

# 2. Wait 2 seconds for event processing

# 3. Create pawn loan
curl -X POST http://localhost:3002/api/loans \
  -H "Content-Type: application/json" \
  -d '{"customerId":"<ID_FROM_ABOVE>","itemDescription":"Gold ring","estimatedValue":1000}'

# 4. Redeem loan
curl -X POST http://localhost:3002/api/loans/<LOAN_ID>/redeem
```
