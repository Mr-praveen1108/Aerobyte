-- Cargo Service Delivery Management System
-- SQL Schema Reference (MongoDB equivalent documented in comments)
-- Database: cargo_delivery

-- ============================================================
-- USERS TABLE
-- MongoDB Collection: users
-- ============================================================
CREATE TABLE users (
    id              VARCHAR(24) PRIMARY KEY,          -- MongoDB ObjectId
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,          -- bcrypt hashed
    role            ENUM('admin', 'customer', 'driver') NOT NULL DEFAULT 'customer',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================
-- VEHICLES TABLE
-- MongoDB Collection: vehicles
-- ============================================================
CREATE TABLE vehicles (
    id              VARCHAR(24) PRIMARY KEY,
    vehicle_number  VARCHAR(50) NOT NULL UNIQUE,
    vehicle_type    ENUM('truck', 'van', 'pickup', 'trailer', 'container') NOT NULL,
    capacity        DECIMAL(10, 2) NOT NULL,        -- in kg
    status          ENUM('available', 'in_use', 'maintenance', 'inactive') DEFAULT 'available',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_vehicles_status ON vehicles(status);
CREATE INDEX idx_vehicles_number ON vehicles(vehicle_number);

-- ============================================================
-- DRIVERS TABLE
-- MongoDB Collection: drivers
-- ============================================================
CREATE TABLE drivers (
    id              VARCHAR(24) PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    phone           VARCHAR(20) NOT NULL,
    license_number  VARCHAR(50) NOT NULL UNIQUE,
    vehicle_id      VARCHAR(24),                    -- FK -> vehicles.id
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
);

CREATE INDEX idx_drivers_license ON drivers(license_number);
CREATE INDEX idx_drivers_vehicle ON drivers(vehicle_id);

-- ============================================================
-- SHIPMENTS TABLE
-- MongoDB Collection: shipments
-- ============================================================
CREATE TABLE shipments (
    id                  VARCHAR(24) PRIMARY KEY,
    tracking_number     VARCHAR(50) NOT NULL UNIQUE,
    sender_name         VARCHAR(100) NOT NULL,
    sender_phone        VARCHAR(20) NOT NULL,
    receiver_name       VARCHAR(100) NOT NULL,
    receiver_phone      VARCHAR(20) NOT NULL,
    pickup_address      TEXT NOT NULL,
    delivery_address    TEXT NOT NULL,
    cargo_type          VARCHAR(100) NOT NULL,
    weight              DECIMAL(10, 2) NOT NULL,    -- in kg
    price               DECIMAL(10, 2) NOT NULL,
    status              ENUM('pending', 'in_transit', 'delivered', 'cancelled') DEFAULT 'pending',
    created_by          VARCHAR(24),                -- FK -> users.id
    driver_id           VARCHAR(24),                -- FK -> drivers.id
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL
);

CREATE INDEX idx_shipments_tracking ON shipments(tracking_number);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_created_by ON shipments(created_by);
CREATE INDEX idx_shipments_driver ON shipments(driver_id);
CREATE INDEX idx_shipments_created_at ON shipments(created_at);

-- ============================================================
-- DELIVERY UPDATES TABLE
-- MongoDB Collection: deliveryupdates
-- ============================================================
CREATE TABLE delivery_updates (
    id              VARCHAR(24) PRIMARY KEY,
    shipment_id     VARCHAR(24) NOT NULL,           -- FK -> shipments.id
    driver_id       VARCHAR(24),                    -- FK -> drivers.id
    status          ENUM('pending', 'in_transit', 'delivered', 'cancelled') NOT NULL,
    location        VARCHAR(255) NOT NULL,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE CASCADE,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL
);

CREATE INDEX idx_delivery_updates_shipment ON delivery_updates(shipment_id);
CREATE INDEX idx_delivery_updates_status ON delivery_updates(status);

-- ============================================================
-- SAMPLE SEED DATA
-- ============================================================

-- Users (passwords are bcrypt hashed in actual application)
-- admin@cargodelivery.com / admin123
-- customer@cargodelivery.com / customer123
-- driver@cargodelivery.com / driver123

-- INSERT INTO users (id, name, email, password, role) VALUES
-- ('admin001', 'Admin User', 'admin@cargodelivery.com', '$2a$12$...', 'admin'),
-- ('cust001', 'John Customer', 'customer@cargodelivery.com', '$2a$12$...', 'customer'),
-- ('drv001', 'Mike Driver', 'driver@cargodelivery.com', '$2a$12$...', 'driver');

-- INSERT INTO vehicles (id, vehicle_number, vehicle_type, capacity, status) VALUES
-- ('veh001', 'TRK-001', 'truck', 5000.00, 'available'),
-- ('veh002', 'VAN-002', 'van', 1500.00, 'available'),
-- ('veh003', 'PKP-003', 'pickup', 800.00, 'in_use');

-- INSERT INTO drivers (id, name, phone, license_number, vehicle_id) VALUES
-- ('drv001', 'James Anderson', '+1-555-0101', 'DL-10001', 'veh001'),
-- ('drv002', 'Robert Taylor', '+1-555-0102', 'DL-10002', 'veh002');

-- INSERT INTO shipments (id, tracking_number, sender_name, sender_phone, receiver_name, receiver_phone,
--   pickup_address, delivery_address, cargo_type, weight, price, status, created_by, driver_id) VALUES
-- ('shp001', 'CGO1A2B3C', 'Acme Corp', '+1-555-1001', 'Beta Industries', '+1-555-2001',
--   '123 Industrial Ave, New York, NY', '456 Commerce St, Boston, MA', 'Electronics', 250.00, 1500.00, 'delivered', 'cust001', 'drv001');

-- INSERT INTO delivery_updates (id, shipment_id, driver_id, status, location) VALUES
-- ('upd001', 'shp001', 'drv001', 'pending', '123 Industrial Ave, New York, NY'),
-- ('upd002', 'shp001', 'drv001', 'in_transit', 'En route to destination'),
-- ('upd003', 'shp001', 'drv001', 'delivered', '456 Commerce St, Boston, MA');
