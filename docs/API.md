# Cargo Delivery Management System — API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### POST /api/auth/register

Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer"
}
```

**Roles:** `customer`, `driver` (admin cannot self-register)

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "customer" },
    "token": "eyJhbG..."
  }
}
```

### POST /api/auth/login

**Body:**
```json
{
  "email": "admin@cargodelivery.com",
  "password": "admin123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "Admin User", "email": "...", "role": "admin" },
    "token": "eyJhbG..."
  }
}
```

### GET /api/auth/me

Get current authenticated user. **Requires auth.**

---

## Shipment Endpoints

All shipment routes require authentication.

### GET /api/shipments

List shipments with pagination, search, and filter.

**Query Parameters:**
| Param  | Type   | Description                          |
|--------|--------|--------------------------------------|
| page   | number | Page number (default: 1)           |
| limit  | number | Items per page (default: 10)       |
| search | string | Search tracking #, names, cargo type |
| status | string | Filter by status                     |

**Response:**
```json
{
  "success": true,
  "data": [ { "id": "...", "tracking_number": "CGO...", "status": "pending", ... } ],
  "pagination": { "page": 1, "limit": 10, "total": 7, "pages": 1 }
}
```

### GET /api/shipments/:id

Get shipment details with delivery updates.

### POST /api/shipments

Create a new shipment. Tracking number is auto-generated.

**Body:**
```json
{
  "sender_name": "Acme Corp",
  "sender_phone": "+1-555-1001",
  "receiver_name": "Beta Industries",
  "receiver_phone": "+1-555-2001",
  "pickup_address": "123 Industrial Ave, New York, NY",
  "delivery_address": "456 Commerce St, Boston, MA",
  "cargo_type": "Electronics",
  "weight": 250,
  "price": 1500
}
```

### PUT /api/shipments/:id

Update shipment. **Requires admin or driver role.**

**Body:**
```json
{
  "status": "in_transit",
  "location": "En route to destination"
}
```

### DELETE /api/shipments/:id

Delete shipment. **Requires admin role.**

---

## Tracking Endpoints

### GET /api/tracking/:trackingNumber

Track a shipment by tracking number. **Public — no auth required.**

**Response:**
```json
{
  "success": true,
  "data": {
    "shipment": { "tracking_number": "CGO...", "status": "in_transit", ... },
    "updates": [ { "status": "pending", "location": "...", "updated_at": "..." } ]
  }
}
```

---

## Driver Endpoints

All driver routes require **admin** role.

### GET /api/drivers
### POST /api/drivers
### PUT /api/drivers/:id
### DELETE /api/drivers/:id

**Create/Update Body:**
```json
{
  "name": "James Anderson",
  "phone": "+1-555-0101",
  "license_number": "DL-10001",
  "vehicle_id": "vehicle_object_id_or_null"
}
```

---

## Vehicle Endpoints

All vehicle routes require **admin** role.

### GET /api/vehicles
### POST /api/vehicles
### PUT /api/vehicles/:id
### DELETE /api/vehicles/:id

**Create/Update Body:**
```json
{
  "vehicle_number": "TRK-001",
  "vehicle_type": "truck",
  "capacity": 5000,
  "status": "available"
}
```

**Vehicle Types:** `truck`, `van`, `pickup`, `trailer`, `container`

**Statuses:** `available`, `in_use`, `maintenance`, `inactive`

---

## Report Endpoints

### GET /api/reports/dashboard

Dashboard analytics. **Requires admin role.**

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalShipments": 7,
      "delivered": 2,
      "inTransit": 2,
      "pending": 2,
      "cancelled": 1,
      "totalRevenue": 15480,
      "deliveredRevenue": 2250
    },
    "statusBreakdown": [ { "status": "pending", "count": 2 } ],
    "monthlyRevenue": [ { "month": "2024-06", "revenue": 15480, "shipments": 7 } ]
  }
}
```

---

## Error Responses

```json
{
  "success": false,
  "message": "Error description",
  "errors": [ { "field": "email", "message": "Valid email is required" } ]
}
```

**Status Codes:** 400 (Validation), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Server Error)

---

## Health Check

### GET /api/health

```json
{ "success": true, "message": "Cargo Delivery API is running" }
```
