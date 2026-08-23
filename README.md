# Last Mile Delivery Tracker

[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://jdk.java.net/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4.2-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4-cyan.svg)](https://tailwindcss.com/)

A full-stack, production-deployed last-mile logistics management platform supporting three distinct user roles — Customer (Shipper), Delivery Agent, and Administrator. Built with a Spring Boot 3 REST backend secured by JWT-based RBAC, a PostgreSQL database managed by Flyway migrations, and a Vite + React + TypeScript frontend deployed on Vercel.

---

## 🚀 Live Demo

| Resource         | URL                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Frontend**     | [https://last-mile-ten.vercel.app](https://last-mile-ten.vercel.app)                                                     |
| **Backend API**  | [https://lastmile-backend-d4jh.onrender.com](https://lastmile-backend-d4jh.onrender.com)                                 |
| **Health Check** | [https://lastmile-backend-d4jh.onrender.com/actuator/health](https://lastmile-backend-d4jh.onrender.com/actuator/health) |
| **Source Code**  | [https://github.com/Kavix28/Last_mile](https://github.com/Kavix28/Last_mile)                                             |

> **Note:** The backend is hosted on Render's free tier. The first request after inactivity may take 30–60 seconds while the service cold-starts.

---

## 1. Project Overview

Last Mile Delivery Tracker solves the operational complexity of urban last-mile parcel delivery. It models the complete lifecycle of a shipment — from price quotation and dispatch through to final delivery or failure handling — coordinating between three distinct personas:

- **Customers** create shipments, receive live tariff quotes, track parcel progress, and reschedule failed deliveries.
- **Delivery Agents** manage their daily delivery queue, update parcel status through each lifecycle stage, and report delivery outcomes.
- **Administrators** oversee platform operations via an analytics dashboard, manage order dispatch, configure logistics zones and rate cards, and maintain a complete immutable audit trail.

---

## 2. Key Features

### Customer Portal

- Account registration and JWT-secured login
- Shipment creation with real-time tariff calculation
- Live pricing quote with volumetric weight computation
- Cash-on-Delivery (COD) support
- Order history with full status tracking
- Immutable timeline/audit history per shipment
- Failed delivery rescheduling with date, time window, and customer notes

### Agent Portal

- Assigned delivery queue per agent session
- Availability toggle (AVAILABLE / UNAVAILABLE)
- GPS location telemetry update
- Full delivery lifecycle progression:
  - `ASSIGNED` → `PICKED_UP` → `IN_TRANSIT` → `OUT_FOR_DELIVERY` → `DELIVERED`
- Failed delivery recording with mandatory reason capture
- COD collection tracking

### Admin Portal

- Operational analytics dashboard (total orders, revenue, success rate, agent activity)
- Order management with status filtering and lifecycle inspection
- Manual and auto-assignment of delivery agents
- Order timeline audit viewer
- Logistics zone management (zones, pincodes, city mapping)
- Rate card management with per-kg weight slabs and COD surcharge configuration
- Agent roster management (vehicle type, workload, GPS telemetry)
- Immutable system audit logs (actor, action, resource, timestamp)

---

## 3. User Roles

| Role               | Description                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| **Customer**       | Creates shipments, receives live quotes, tracks orders, reschedules failed deliveries                       |
| **Delivery Agent** | Manages assigned delivery queue, updates shipment status through full lifecycle, records delivery outcomes  |
| **Admin**          | Manages platform configuration, dispatches orders, monitors analytics, and reviews the complete audit trail |

### Evaluation Accounts (Pre-Seeded)

| Role           | Email                    | Password           |
| -------------- | ------------------------ | ------------------ |
| Admin          | `admin@logistics.com`    | `AdminPass123!`    |
| Customer       | `customer@logistics.com` | `CustomerPass123!` |
| Delivery Agent | `agent1@logistics.com`   | `AgentPass123!`    |
| Delivery Agent | `agent2@logistics.com`   | `AgentPass123!`    |

---

## 4. System Architecture

```
┌──────────────────────────────────┐
│         User Browser             │
└─────────────────┬────────────────┘
                  │ HTTPS
                  ▼
┌──────────────────────────────────┐
│  Vercel — React 18 + Vite        │
│  TypeScript · Tailwind CSS       │
│  Axios REST Client               │
└─────────────────┬────────────────┘
                  │ REST/JSON + JWT Bearer Token
                  ▼
┌──────────────────────────────────┐
│  Render — Spring Boot 3.4        │
│  Spring Security · JWT (jjwt)    │
│  Spring Data JPA · Hibernate     │
│  Springdoc OpenAPI (Swagger)     │
│  Spring Boot Actuator            │
└─────────────────┬────────────────┘
                  │ JDBC
                  ▼
┌──────────────────────────────────┐
│  Render PostgreSQL 16            │
│  Flyway Managed Migrations       │
└──────────────────────────────────┘
```

### Backend Service Layer

| Service                    | Responsibility                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------- |
| `PricingEngineService`     | Volumetric weight, chargeable weight, zone-based rate card slab lookup, COD surcharge |
| `ZoneResolverService`      | Pincode-to-zone resolution, INTRA_ZONE / INTER_ZONE movement type detection           |
| `AssignmentEngineService`  | Auto-assignment using Haversine GPS ranking, availability and workload scoring        |
| `OrderStateMachineService` | Valid lifecycle transition enforcement, tracking event creation                       |
| `AuditLogService`          | Immutable audit record creation for every platform action                             |

---

## 5. Technology Stack

### Frontend

| Technology   | Version | Purpose               |
| ------------ | ------- | --------------------- |
| React        | 18.3    | UI framework          |
| TypeScript   | 5.7     | Type-safe frontend    |
| Vite         | 6.0     | Build tooling         |
| Tailwind CSS | 3.4     | Utility-first styling |
| Axios        | 1.7     | HTTP client           |
| Lucide React | 0.469   | Icon library          |

### Backend

| Technology                  | Version | Purpose                        |
| --------------------------- | ------- | ------------------------------ |
| Java                        | 21      | Runtime                        |
| Spring Boot                 | 3.4.2   | Application framework          |
| Spring Security             | 6.x     | Authentication & authorization |
| Spring Data JPA / Hibernate | 6.x     | ORM layer                      |
| jjwt                        | 0.12.6  | JWT token provider             |
| Springdoc OpenAPI           | 2.8.5   | API documentation (Swagger UI) |
| Maven                       | 3.9     | Build tool                     |

### Database & Migrations

| Technology    | Purpose                          |
| ------------- | -------------------------------- |
| PostgreSQL 16 | Primary relational database      |
| Flyway        | Schema versioning and migrations |

### Infrastructure

| Platform                | Purpose                                  |
| ----------------------- | ---------------------------------------- |
| Vercel                  | Frontend hosting (CDN + CI/CD)           |
| Render                  | Backend hosting (Docker container)       |
| Docker / Docker Compose | Containerization and local orchestration |

---

## 6. Database Schema

Managed by a single Flyway migration (`V1__initial_schema.sql`). Core tables:

| Table                 | Description                                               |
| --------------------- | --------------------------------------------------------- |
| `users`               | Authentication and profile for all roles                  |
| `customers`           | Customer-specific profile and preferences                 |
| `delivery_agents`     | Agent profile, workload, GPS coordinates                  |
| `zones`               | Named logistics zones                                     |
| `zone_areas`          | Pincode-to-zone mappings with city/state                  |
| `rate_cards`          | Pricing configuration per customer type and movement type |
| `rate_slabs`          | Per-kg weight bracket pricing per rate card               |
| `packages`            | Physical package dimensions and weight                    |
| `pricing_snapshots`   | Immutable financial record captured at order confirmation |
| `orders`              | Core shipment entity with full lifecycle tracking         |
| `assignments`         | Agent-to-order assignment records                         |
| `delivery_attempts`   | Failed delivery attempt history                           |
| `tracking_events`     | Immutable status transition audit trail                   |
| `reschedule_requests` | Customer rescheduling records                             |
| `audit_logs`          | Platform-wide immutable audit log                         |
| `agent_locations`     | GPS telemetry history per agent                           |

---

## 7. Currency & Indian Localization

All monetary values are formatted in **Indian Rupees (₹)** using the `en-IN` locale with Indian number grouping:

| Example   | Format        |
| --------- | ------------- |
| ₹499      | Small values  |
| ₹1,299    | Thousands     |
| ₹10,000   | Ten thousands |
| ₹1,25,000 | Lakhs         |

The frontend uses a centralized `formatINR()` utility and a `<Currency />` component, ensuring consistent ₹ display across all portals. No USD or $ symbols appear anywhere in the application.

---

## 8. Running Locally

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 20+ / npm
- Docker & Docker Compose (for the full stack option)
- PostgreSQL 16 (if running backend standalone without Docker)

### Option A — Docker Compose (Full Stack)

```bash
git clone https://github.com/Kavix28/Last_mile.git
cd Last_mile

# Copy and configure environment variables
cp .env.example .env
# Edit .env and set POSTGRES_PASSWORD and JWT_SECRET

docker compose up --build
```

This starts:

- `lastmile_postgres` — PostgreSQL 16 on port `5433`
- `lastmile_backend` — Spring Boot on port `8080`

Frontend must be run separately (see Option B below).

### Option B — Backend Standalone

```bash
cd backend
mvn spring-boot:run
```

- API Base: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`

### Option C — Frontend Standalone

```bash
cd frontend
npm install
npm run dev
```

- Application URL: `http://localhost:5173`
- Set `VITE_API_BASE_URL` in a `.env` file pointing to the backend.

---

## 9. Environment Variables

Copy `.env.example` to `.env` and fill in your values. **Never commit `.env` to version control.**

```env
# Database
SPRING_DATASOURCE_HOST=localhost
SPRING_DATASOURCE_PORT=5433
SPRING_DATASOURCE_DATABASE=lastmiledb
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=<your-database-password>
SPRING_DATASOURCE_DRIVER=org.postgresql.Driver

# PostgreSQL container (Docker Compose)
POSTGRES_DB=lastmiledb
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<your-database-password>

# JWT
JWT_SECRET=<generate-a-secure-256-bit-hex-secret>

# CORS & Frontend
CORS_ALLOWED_ORIGINS=http://localhost:5173
VITE_API_BASE_URL=http://localhost:8080/api
```

---

## 10. Production Deployment

### Frontend — Vercel

The `frontend/` directory is deployed to Vercel. Set the following environment variable in the Vercel project settings:

```
VITE_API_BASE_URL=https://lastmile-backend-d4jh.onrender.com/api
```

### Backend — Render

The backend is deployed as a Docker container on Render, configured via `render.yaml`. Render automatically injects the linked PostgreSQL database credentials. The following must be set manually in Render's environment settings:

```
CORS_ALLOWED_ORIGINS=https://last-mile-ten.vercel.app
```

`JWT_SECRET` is auto-generated by Render (`generateValue: true` in `render.yaml`).

Flyway runs automatically on startup (`SPRING_FLYWAY_ENABLED=true`), applying `V1__initial_schema.sql` and seeding initial data.

---

## 11. API Documentation

**Base URL (Production):** `https://lastmile-backend-d4jh.onrender.com/api`

| Endpoint Group   | Path Prefix       |
| ---------------- | ----------------- |
| Authentication   | `/api/auth`       |
| Orders           | `/api/orders`     |
| Pricing / Quotes | `/api/pricing`    |
| Agents           | `/api/agents`     |
| Zones            | `/api/zones`      |
| Rate Cards       | `/api/rate-cards` |
| Admin            | `/api/admin`      |

**Swagger UI (local):** `http://localhost:8080/swagger-ui.html`

All protected endpoints require a `Bearer <JWT>` token in the `Authorization` header. Tokens are issued on successful login via `POST /api/auth/login`.

---

## 12. Health Check

```
GET https://lastmile-backend-d4jh.onrender.com/actuator/health
```

Expected response:

```json
{ "status": "UP", "groups": ["liveness", "readiness"] }
```

Verified UP during QA testing on 2026-08-24.

---

## 13. Automated Tests

Run the full test suite:

```bash
cd backend
mvn clean test
```

| Test Class                  | Coverage Area                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `PricingEngineTest`         | Volumetric formula, chargeable weight, B2C/B2B rate slabs, COD surcharges          |
| `AssignmentEngineTest`      | Candidate agent filtering, Haversine GPS distance ranking, workload scoring        |
| `ConcurrentAssignmentTest`  | Thread-safe atomic workload update under concurrent assignment                     |
| `OrderStateMachineTest`     | Valid lifecycle transitions, invalid transition rejection, tracking event creation |
| `SecurityAuthorizationTest` | Role-based endpoint access control                                                 |
| `EndToEndScenarioTest`      | Full 30-step end-to-end scenario: registration → dispatch → delivery               |

---

## 14. Key Algorithms

### Pricing Engine

```
volumetricWeight  = (L × W × H) / 5000
chargeableWeight  = max(actualWeight, volumetricWeight)
baseCharge        = baseRate + (chargeableWeight × ratePerKg) + flatExtraFee
codSurcharge      = max(codMinSurcharge, codAmount × codSurchargePercentage / 100)
totalCharge       = baseCharge + codSurcharge
```

### Auto-Assignment (Haversine Penalty Score)

```
penalty = (50 if homeZone ≠ pickupZone else 0)
        + (distanceKm × 10)
        + (currentWorkload × 15)
```

The agent with the lowest penalty score is selected and workload is updated atomically.

### Failed Delivery Workflow

`FAILED` status requires a mandatory failure reason → records a `DeliveryAttempt` → increments attempt counter → notifies customer → allows rescheduling → transitions to `RESCHEDULED` → re-triggers `AssignmentEngine` for agent reassignment.

---

## 15. Project Structure

```
Last_mile/
├── backend/
│   ├── src/main/java/com/logistics/tracker/
│   │   ├── config/          # Security, OpenAPI, data initializer, exception handling
│   │   ├── controller/      # Auth, Pricing, Order, Agent, Zone, RateCard, Admin
│   │   ├── domain/
│   │   │   ├── entity/      # 16 JPA entities
│   │   │   ├── enums/       # UserRole, OrderStatus, AgentStatus, MovementType, etc.
│   │   │   └── repository/  # 16 Spring Data JPA repositories
│   │   ├── dto/             # Request/response DTOs per domain
│   │   ├── security/        # JwtTokenProvider, JwtAuthenticationFilter
│   │   └── service/         # PricingEngine, ZoneResolver, AssignmentEngine, StateMachine
│   ├── src/main/resources/
│   │   └── db/migration/    # V1__initial_schema.sql (Flyway)
│   ├── src/test/            # 6 test classes
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/             # Typed Axios client modules per domain
│   │   ├── components/      # Navbar, StatusBadge, TimelineView, LiveQuoteWidget, RescheduleModal
│   │   ├── context/         # AuthContext (JWT storage, persona switching)
│   │   ├── utils/           # formatINR() — Indian Rupee formatting utility
│   │   └── views/           # CustomerPortal, AgentPortal, AdminPortal, LoginView, RegisterView
│   └── package.json
├── Dockerfile               # Multi-stage Java 21 + Alpine image
├── docker-compose.yml       # PostgreSQL 16 + backend orchestration
├── render.yaml              # Render deployment configuration
├── .env.example             # Environment variable template
└── README.md
```

---

## 16. Security

- **JWT Bearer Tokens** — issued on login, validated on every protected request
- **Spring Security RBAC** — `CUSTOMER`, `DELIVERY_AGENT`, and `ADMIN` roles enforced at the controller method level
- **CORS** — explicit origin allowlist via `CORS_ALLOWED_ORIGINS` environment variable (no wildcard in production)
- **Secrets management** — all credentials sourced from environment variables; no secrets committed to source control
- **Docker security** — container runs as a non-root user (`appuser`)
- **Actuator** — Spring Boot Actuator health endpoint exposed; sensitive management endpoints are not exposed publicly

---

## 17. Responsive Design

The frontend is built with a mobile-first Tailwind CSS layout:

- **Desktop (≥1024px):** Full tab navigation, multi-column form layout, wide data tables
- **Tablet (768px–1023px):** Compressed navigation, single-column cards, horizontally scrollable tables
- **Mobile (< 768px):** Bottom navigation bar, stacked form fields, card-based delivery queue

---

## 18. Future Improvements

The following are not currently implemented and are noted as possible future enhancements:

- Real-time push notifications via WebSocket
- Advanced route optimization for multi-stop delivery batching
- Live GPS map tracking panel in the admin dashboard
- Delivery SLA breach alerting
- Production monitoring and APM instrumentation

---

## 🔗 Live Links

|                  |                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Frontend**     | [https://last-mile-ten.vercel.app](https://last-mile-ten.vercel.app)                                                     |
| **Backend**      | [https://lastmile-backend-d4jh.onrender.com](https://lastmile-backend-d4jh.onrender.com)                                 |
| **Health Check** | [https://lastmile-backend-d4jh.onrender.com/actuator/health](https://lastmile-backend-d4jh.onrender.com/actuator/health) |
| **GitHub**       | [https://github.com/Kavix28/Last_mile](https://github.com/Kavix28/Last_mile)                                             |
