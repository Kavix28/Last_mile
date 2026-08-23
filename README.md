# Production-Quality Last-Mile Delivery Tracker Platform

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://jdk.java.net/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.2-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-cyan.svg)](https://tailwindcss.com/)

An enterprise-grade, production-quality Last-Mile Logistics Management Platform supporting Shippers (Customer), Delivery Agents (Courier), and Administrators.

Built with a **Spring Boot 3 REST Backend**, **Spring Security JWT RBAC**, **Relational Database**, and a **Vite + React + TypeScript + Tailwind CSS** frontend.

---

## 1. Project Overview

LastMile OS resolves complex last-mile delivery operations including:

- **Dynamic Pricing Engine**: Calculates volumetric vs actual weight, chargeable weight, zone movement type (`INTRA_ZONE` vs `INTER_ZONE`), B2B/B2C rate card slabs, and Cash-On-Delivery (COD) surcharges.
- **Financial Immutability**: Order confirmation creates a permanent, immutable `PricingSnapshot` preventing historical order price drift when rate cards are modified later.
- **Zone Engine (`ZoneResolver`)**: Abstraction layer resolving pincodes to logistics zones without hardcoded city names.
- **Intelligent Auto-Assignment (`AssignmentEngine`)**: Candidate agent selection based on real-time availability, workload threshold, zone compatibility, and Haversine GPS distance ranking.
- **State Machine Order Tracking**: Strict lifecycle enforcement (`CREATED` -> `CONFIRMED` -> `ASSIGNED` -> `PICKED_UP` -> `IN_TRANSIT` -> `OUT_FOR_DELIVERY` -> `DELIVERED`).
- **Immutable Audit Events**: Every valid status transition creates an immutable `TrackingEvent` record.
- **Failed Delivery & Rescheduling**: Mandatory failure reasons, customer reschedule windows (`requestedDate`, `requestedTimeWindow`, `customerNote`), attempt counter tracking, and automatic agent reassignment.
- **Role-Based Security**: RBAC enforced via Spring Security & JWT Bearer tokens for `CUSTOMER`, `DELIVERY_AGENT`, and `ADMIN`.

---

## 2. Architecture

```mermaid
graph TD
    Client[React 18 + TS Frontend] -->|REST / JSON + JWT| API[Spring Boot 3.4 REST APIs /api/v1/*]

    subgraph Backend Core Services
        API --> Security[Spring Security + JWT Engine]
        API --> Pricing[PricingEngineService]
        API --> Zone[ZoneResolverService]
        API --> Assign[AssignmentEngineService]
        API --> State[OrderStateMachineService]
        API --> Failed[FailedDeliveryService]
        API --> Audit[AuditLogService]
        API --> Notif[NotificationService Adapter]
    end

    Pricing --> DB[(PostgreSQL / H2 Database)]
    Zone --> DB
    Assign --> DB
    State --> DB
    Security --> DB
```

---

## 3. Tech Stack

- **Backend**: Java 21 / 23, Spring Boot 3.4.2, Spring Data JPA, Spring Security, JWT (jjwt 0.12.6), Springdoc OpenAPI 2.8.5 (Swagger UI).
- **Frontend**: Vite 6, React 18, TypeScript 5 border-slate, Tailwind CSS 3.4, Lucide React Icons, Axios.
- **Database**: PostgreSQL 16 (H2 in-memory for instant standalone execution).
- **Testing**: JUnit 5, Spring Boot Test, Mockito.
- **Containerization**: Docker & Docker Compose.

---

## 4. Folder Structure

```
├── backend/
│   ├── src/main/java/com/logistics/tracker/
│   │   ├── config/             # SecurityConfig, OpenApiConfig, DataInitializer, GlobalExceptionHandler
│   │   ├── controller/         # AuthController, PricingController, OrderController, AgentController, ZoneController, RateCardController, AdminController
│   │   ├── domain/
│   │   │   ├── entity/         # User, Customer, DeliveryAgent, Zone, ZoneArea, RateCard, RateSlab, Order, PackageItem, PricingSnapshot, Assignment, DeliveryAttempt, TrackingEvent, AgentLocation, RescheduleRequest, Notification, AuditLog
│   │   │   ├── enums/          # UserRole, CustomerType, AgentStatus, OrderStatus, MovementType, PaymentStatus, AssignmentStatus
│   │   │   └── repository/     # 16 Spring Data JPA Repositories
│   │   ├── dto/                # Auth, Pricing, Order, Agent, Zone, RateCard, Admin DTOs
│   │   ├── security/           # JwtTokenProvider, JwtAuthenticationFilter, CustomUserDetailsService
│   │   └── service/            # PricingEngine, ZoneResolver, AssignmentEngine, OrderStateMachine, FailedDelivery, Notification
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/                # apiClient, authClient, pricingClient, orderClient, agentClient, zoneClient, rateCardClient, adminClient
│   │   ├── components/         # Navbar, StatusBadge, TimelineView, RescheduleModal, LiveQuoteWidget
│   │   ├── context/            # AuthContext (JWT & Persona management)
│   │   ├── views/              # CustomerPortal, AgentPortal, AdminPortal, LoginView, RegisterView
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── README.md
```

---

## 5. Sample Development Accounts

Pre-seeded out-of-the-box for instant 1-click evaluation:

| Role               | Email                    | Password           | Details                                                   |
| :----------------- | :----------------------- | :----------------- | :-------------------------------------------------------- |
| **ADMIN**          | `admin@logistics.com`    | `AdminPass123!`    | System Administrator (Full Console Access)                |
| **CUSTOMER**       | `customer@logistics.com` | `CustomerPass123!` | Alice Customer (B2C Shipper, Pincode 110001)              |
| **DELIVERY AGENT** | `agent1@logistics.com`   | `AgentPass123!`    | Bob Speedster (Scooter, Zone North, GPS 28.6304, 77.2177) |
| **DELIVERY AGENT** | `agent2@logistics.com`   | `AgentPass123!`    | Charlie Runner (Van, Zone South, GPS 28.5494, 77.2001)    |

---

## 6. Environment Variables (`.env.example`)

```env
# Database Configuration
SPRING_DATASOURCE_HOST=localhost
SPRING_DATASOURCE_PORT=5433
SPRING_DATASOURCE_DATABASE=lastmiledb
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres
SPRING_DATASOURCE_DRIVER=org.postgresql.Driver

# JWT Security
JWT_SECRET=CHANGE_ME

# Frontend & CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

---

## 7. Running Locally

### Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

_API Base URL_: `http://localhost:8080/api/v1`
_Swagger UI Docs_: `http://localhost:8080/swagger-ui.html`
_H2 Console_: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:lastmiledb`)

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

_Application UI_: `http://localhost:3000`

---

## 8. Running Automated Tests

```bash
cd backend
mvn clean test
```

Executes:

- `PricingEngineTest`: Volumetric formula `(L x W x H)/5000`, `MAX(actual, volumetric)`, B2C vs B2B rate cards, COD surcharges.
- `ZoneResolverTest`: Pincode to zone resolution & `INTRA_ZONE` / `INTER_ZONE` detection.
- `AssignmentEngineTest`: Candidate agent filtering, Haversine distance, workload ranking.
- `OrderStateMachineTest`: Valid lifecycle transitions, invalid transition rejection, tracking event creation.
- `EndToEndScenarioTest`: Full 30-step end-to-end user scenario.

---

## 9. Key Algorithms & Workflows

### Pricing Algorithm

$$\text{volumetricWeight} = \frac{\text{length}_{\text{cm}} \times \text{width}_{\text{cm}} \times \text{height}_{\text{cm}}}{5000}$$
$$\text{chargeableWeight} = \max(\text{actualWeight}, \text{volumetricWeight})$$
$$\text{baseCharge} = \text{baseRate} + (\text{chargeableWeight} \times \text{ratePerKg}) + \text{flatExtraFee}$$
$$\text{codSurcharge} = \max\left(\text{codMinSurcharge}, \frac{\text{codAmount} \times \text{codSurchargePercentage}}{100}\right) \quad (\text{if COD})$$

### Zone Detection Algorithm (`ZoneResolver`)

Lookup pickup pincode $\rightarrow$ `pickupZoneCode`. Lookup drop pincode $\rightarrow$ `dropZoneCode`.
If `pickupZoneCode == dropZoneCode` $\rightarrow$ `INTRA_ZONE`, else $\rightarrow$ `INTER_ZONE`.

### Auto-Assignment Algorithm (`AssignmentEngine`)

Calculates candidate suitability penalty score using Haversine GPS formula:
$$\text{Penalty} = (50 \text{ if } \text{homeZone} \neq \text{pickupZone} \text{ else } 0) + (\text{distance}_{\text{km}} \times 10) + (\text{currentWorkload} \times 15)$$
Selects candidate agent with minimum penalty score and updates workload atomically.

### Failed Delivery Workflow

Selecting `FAILED` requires a mandatory reason, records a `DeliveryAttempt`, updates attempt counter, sends customer notification, transitions status to `FAILED`, allows customer rescheduling (`requestedDate`, `requestedTimeWindow`, `customerNote`), transitions to `RESCHEDULED`, and re-triggers `AssignmentEngine` for agent reassignment while preserving attempt history.
