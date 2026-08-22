-- Last-Mile Logistics Tracker Platform - Flyway V1 Initial Schema Migration

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL
);

-- 2. Customers
CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(100),
    customer_type VARCHAR(20) NOT NULL,
    default_address VARCHAR(255),
    pincode VARCHAR(10)
);

-- 3. Delivery Agents
CREATE TABLE IF NOT EXISTS delivery_agents (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    vehicle_type VARCHAR(50),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    max_capacity INT NOT NULL DEFAULT 10,
    current_workload INT NOT NULL DEFAULT 0,
    home_zone_code VARCHAR(20),
    current_latitude DOUBLE PRECISION,
    current_longitude DOUBLE PRECISION,
    last_location_update TIMESTAMP WITHOUT TIME ZONE
);

-- 4. Zones
CREATE TABLE IF NOT EXISTS zones (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255),
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 5. Zone Areas (Pincodes mapping)
CREATE TABLE IF NOT EXISTS zone_areas (
    id BIGSERIAL PRIMARY KEY,
    zone_id BIGINT NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
    pincode VARCHAR(10) NOT NULL,
    area_name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_zone_pincode UNIQUE (zone_id, pincode)
);

-- 6. Rate Cards
CREATE TABLE IF NOT EXISTS rate_cards (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    customer_type VARCHAR(20) NOT NULL,
    movement_type VARCHAR(20) NOT NULL,
    base_rate NUMERIC(10,2) NOT NULL,
    min_weight_kg NUMERIC(10,2) NOT NULL,
    cod_surcharge_percentage NUMERIC(5,2) NOT NULL,
    cod_min_surcharge NUMERIC(10,2) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 7. Rate Slabs
CREATE TABLE IF NOT EXISTS rate_slabs (
    id BIGSERIAL PRIMARY KEY,
    rate_card_id BIGINT NOT NULL REFERENCES rate_cards(id) ON DELETE CASCADE,
    min_weight_kg NUMERIC(10,2) NOT NULL,
    max_weight_kg NUMERIC(10,2) NOT NULL,
    rate_per_kg NUMERIC(10,2) NOT NULL,
    flat_extra_fee NUMERIC(10,2) NOT NULL
);

-- 8. Packages
CREATE TABLE IF NOT EXISTS packages (
    id BIGSERIAL PRIMARY KEY,
    length_cm DOUBLE PRECISION NOT NULL,
    width_cm DOUBLE PRECISION NOT NULL,
    height_cm DOUBLE PRECISION NOT NULL,
    actual_weight_kg NUMERIC(10,2) NOT NULL,
    volumetric_weight_kg NUMERIC(10,2) NOT NULL,
    chargeable_weight_kg NUMERIC(10,2) NOT NULL,
    declared_value NUMERIC(10,2),
    description VARCHAR(255),
    item_category VARCHAR(50)
);

-- 9. Pricing Snapshots
CREATE TABLE IF NOT EXISTS pricing_snapshots (
    id BIGSERIAL PRIMARY KEY,
    quote_id VARCHAR(64),
    rate_card_code VARCHAR(50) NOT NULL,
    rate_card_name VARCHAR(100) NOT NULL,
    pickup_zone_code VARCHAR(20) NOT NULL,
    drop_zone_code VARCHAR(20) NOT NULL,
    movement_type VARCHAR(20) NOT NULL,
    actual_weight_kg NUMERIC(10,2) NOT NULL,
    volumetric_weight_kg NUMERIC(10,2) NOT NULL,
    chargeable_weight_kg NUMERIC(10,2) NOT NULL,
    base_charge NUMERIC(10,2) NOT NULL,
    cod_surcharge NUMERIC(10,2) NOT NULL,
    total_charge NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    captured_at TIMESTAMP WITHOUT TIME ZONE NOT NULL
);

-- 10. Orders
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    tracking_number VARCHAR(100) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL REFERENCES customers(id),
    sender_name VARCHAR(100) NOT NULL,
    sender_phone VARCHAR(20) NOT NULL,
    sender_address VARCHAR(255) NOT NULL,
    sender_pincode VARCHAR(10) NOT NULL,
    pickup_zone_code VARCHAR(20) NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20) NOT NULL,
    recipient_address VARCHAR(255) NOT NULL,
    recipient_pincode VARCHAR(10) NOT NULL,
    drop_zone_code VARCHAR(20) NOT NULL,
    is_cod BOOLEAN NOT NULL DEFAULT FALSE,
    cod_amount NUMERIC(10,2),
    package_id BIGINT REFERENCES packages(id) ON DELETE CASCADE,
    pricing_snapshot_id BIGINT REFERENCES pricing_snapshots(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'CREATED',
    payment_status VARCHAR(20) NOT NULL DEFAULT 'PREPAID',
    assigned_agent_id BIGINT REFERENCES delivery_agents(id),
    current_attempt_count INT NOT NULL DEFAULT 0,
    version BIGINT,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL
);

-- 11. Assignments
CREATE TABLE IF NOT EXISTS assignments (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id),
    agent_id BIGINT NOT NULL REFERENCES delivery_agents(id),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    assigned_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITHOUT TIME ZONE,
    distance_km DOUBLE PRECISION,
    reason VARCHAR(255)
);

-- 12. Delivery Attempts
CREATE TABLE IF NOT EXISTS delivery_attempts (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES orders(id),
    attempt_number INT NOT NULL,
    agent_id BIGINT REFERENCES delivery_agents(id),
    status VARCHAR(20) NOT NULL,
    failure_reason VARCHAR(255),
    attempted_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    rescheduled_date DATE,
    time_window VARCHAR(50)
);

-- 13. Tracking Events (Immutable Timeline)
CREATE TABLE IF NOT EXISTS tracking_events (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    previous_status VARCHAR(20),
    new_status VARCHAR(20) NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_role VARCHAR(20) NOT NULL,
    timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    reason VARCHAR(255),
    metadata TEXT
);

-- 14. Agent Locations
CREATE TABLE IF NOT EXISTS agent_locations (
    id BIGSERIAL PRIMARY KEY,
    agent_id BIGINT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed DOUBLE PRECISION,
    heading DOUBLE PRECISION,
    timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL
);

-- 15. Reschedule Requests
CREATE TABLE IF NOT EXISTS reschedule_requests (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL,
    delivery_attempt_id BIGINT,
    requested_date DATE NOT NULL,
    requested_time_window VARCHAR(50) NOT NULL,
    customer_note VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL
);

-- 16. Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGSERIAL PRIMARY KEY,
    recipient_email VARCHAR(100),
    recipient_phone VARCHAR(20),
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    channel VARCHAR(20) NOT NULL,
    sent_at TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SENT'
);

-- 17. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT,
    actor_role VARCHAR(20),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    details TEXT,
    timestamp TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    ip_address VARCHAR(50)
);

-- Indexes for Query Optimization
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_zone_areas_pincode ON zone_areas(pincode);
CREATE INDEX IF NOT EXISTS idx_orders_tracking ON orders(tracking_number);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_agent ON orders(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_tracking_order_id ON tracking_events(order_id);
CREATE INDEX IF NOT EXISTS idx_tracking_timestamp ON tracking_events(timestamp);
CREATE INDEX IF NOT EXISTS idx_attempts_order ON delivery_attempts(order_id);
CREATE INDEX IF NOT EXISTS idx_agent_loc_agent_id ON agent_locations(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_loc_timestamp ON agent_locations(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_logs(timestamp);
