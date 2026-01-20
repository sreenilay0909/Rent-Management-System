# Design Document: MongoDB Integration

## Overview

This design document outlines the architecture and implementation approach for integrating MongoDB into the SmartRent application. The solution involves creating a Node.js/Express backend API that interfaces with MongoDB, updating the React frontend to communicate with this API, and providing a seamless migration path for existing localStorage data.

The architecture follows a three-tier pattern: Frontend (React) → Backend API (Express) → Database (MongoDB). This separation enables scalability, security, and multi-device data synchronization.

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (React)                        │
│  - UI Components (existing)                                 │
│  - API Client Service (new)                                 │
│  - State Management (updated)                               │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP/REST
                     │
┌────────────────────▼────────────────────────────────────────┐
│                Backend API (Express/Node.js)                │
│  - REST Endpoints                                           │
│  - Request Validation                                       │
│  - Business Logic                                           │
│  - MongoDB Client                                           │
└────────────────────┬────────────────────────────────────────┘
                     │ MongoDB Driver
                     │
┌────────────────────▼────────────────────────────────────────┐
│                   MongoDB Database                          │
│  - houses collection                                        │
│  - Indexes                                                  │
└─────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Backend:**
- Node.js (runtime)
- Express.js (web framework)
- MongoDB Node.js Driver (database client)
- dotenv (environment configuration)
- cors (cross-origin resource sharing)

**Frontend Updates:**
- Axios or Fetch API (HTTP client)
- React hooks for async state management

## Components and Interfaces

### Backend API Structure

```
backend/
├── src/
│   ├── server.ts          # Express app setup and startup
│   ├── db.ts              # MongoDB connection management
│   ├── routes/
│   │   └── houses.ts      # House and room endpoints
│   ├── models/
│   │   └── schemas.ts     # Data validation schemas
│   └── middleware/
│       ├── errorHandler.ts
│       └── validator.ts
├── .env                   # Environment variables
├── package.json
└── tsconfig.json
```

### API Endpoints

**Houses:**
- `GET /api/houses` - Retrieve all houses
- `POST /api/houses` - Create a new house
- `GET /api/houses/:id` - Get a specific house
- `PUT /api/houses/:id` - Update a house
- `DELETE /api/houses/:id` - Delete a house

**Rooms:**
- `POST /api/houses/:houseId/rooms` - Add a room to a house
- `PUT /api/houses/:houseId/rooms/:roomId` - Update a room
- `PUT /api/houses/:houseId/rooms/:roomId/payment` - Update payment status
- `PUT /api/houses/:houseId/rooms/:roomId/notes` - Update room notes
- `DELETE /api/houses/:houseId/rooms/:roomId` - Delete a room

**Migration:**
- `POST /api/migrate` - Migrate localStorage data to MongoDB

### Request/Response Formats

**Create House Request:**
```typescript
POST /api/houses
{
  "name": "Sunset Apartments",
  "totalRoomsAllowed": 10
}
```

**Create House Response:**
```typescript
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Sunset Apartments",
  "totalRoomsAllowed": 10,
  "rooms": [],
  "createdAt": "2026-01-15T10:30:00Z",
  "updatedAt": "2026-01-15T10:30:00Z"
}
```

**Add Room Request:**
```typescript
POST /api/houses/:houseId/rooms
{
  "name": "Room 101",
  "rentAmount": 1200,
  "tenantPhone": "+1234567890",
  "startDate": "2026-01-01",
  "notes": "Corner room with balcony"
}
```

**Update Payment Request:**
```typescript
PUT /api/houses/:houseId/rooms/:roomId/payment
{
  "monthKey": "2026-01",
  "status": "Paid",
  "method": "Online",
  "paymentDate": "2026-01-05"
}
```

**Error Response:**
```typescript
{
  "error": "Validation failed",
  "details": [
    {
      "field": "rentAmount",
      "message": "Must be a positive number"
    }
  ]
}
```

## Data Models

### MongoDB Schema

**House Document:**
```typescript
{
  _id: ObjectId,
  name: string,
  totalRoomsAllowed: number,
  rooms: [
    {
      id: string,              // UUID for client-side compatibility
      name: string,
      rentAmount: number,
      tenantPhone: string,
      startDate: string,       // ISO date string
      notes?: string,
      payments: {
        "2026-01": {
          status: "Paid" | "Unpaid",
          method?: "Cash" | "Online",
          paymentDate?: string
        },
        // ... more months
      }
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- `{ name: 1 }` - For searching houses by name
- `{ "rooms.tenantPhone": 1 }` - For searching by tenant phone
- `{ createdAt: -1 }` - For sorting by creation date

### Frontend API Client

```typescript
// services/api.ts
interface ApiClient {
  // Houses
  getHouses(): Promise<House[]>
  createHouse(data: CreateHouseDto): Promise<House>
  updateHouse(id: string, data: UpdateHouseDto): Promise<House>
  deleteHouse(id: string): Promise<void>
  
  // Rooms
  addRoom(houseId: string, data: CreateRoomDto): Promise<House>
  updateRoom(houseId: string, roomId: string, data: UpdateRoomDto): Promise<House>
  updatePayment(houseId: string, roomId: string, data: PaymentUpdateDto): Promise<House>
  updateRoomNotes(houseId: string, roomId: string, notes: string): Promise<House>
  
  // Migration
  migrateData(houses: House[]): Promise<{ success: boolean, count: number }>
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: House creation persistence
*For any* valid house data, when created via the API, the house should be retrievable from the database with all fields intact.
**Validates: Requirements 2.1**

### Property 2: House retrieval completeness
*For any* set of houses in the database, the GET /api/houses endpoint should return all houses without omission.
**Validates: Requirements 2.2**

### Property 3: House update consistency
*For any* house and any valid update data, after updating via the API, retrieving the house should reflect all the changes.
**Validates: Requirements 2.3**

### Property 4: House deletion completeness
*For any* house in the database, after deletion via the API, the house should no longer be retrievable.
**Validates: Requirements 2.4**

### Property 5: Invalid house rejection
*For any* invalid house data (missing required fields, negative totalRoomsAllowed, etc.), the API should reject it with a 400 status code.
**Validates: Requirements 2.5**

### Property 6: Room addition persistence
*For any* house and any valid room data, adding a room via the API should increase the house's rooms array length by one and the room should be retrievable.
**Validates: Requirements 3.1**

### Property 7: Room update consistency
*For any* room and any valid update data, after updating via the API, retrieving the house should show the room with updated fields.
**Validates: Requirements 3.2**

### Property 8: Payment update consistency
*For any* room and any valid payment data, after updating payment status via the API, the room's payments object should contain the new payment record under the correct month key.
**Validates: Requirements 3.3**

### Property 9: Room notes update consistency
*For any* room and any notes string, after updating notes via the API, retrieving the house should show the room with the updated notes.
**Validates: Requirements 3.4**

### Property 10: Room limit enforcement
*For any* house at maximum capacity (rooms.length === totalRoomsAllowed), attempting to add another room should be rejected with an appropriate error.
**Validates: Requirements 3.5**

### Property 11: Frontend API delegation
*For any* data operation (create, read, update, delete), the frontend should make a corresponding API call rather than accessing localStorage.
**Validates: Requirements 4.2**

### Property 12: Frontend error resilience
*For any* network error or API failure, the frontend should handle it gracefully without crashing and should display an error message.
**Validates: Requirements 4.5**

### Property 13: House schema completeness
*For any* house created in the database, the document should contain all required fields: _id, name, totalRoomsAllowed, rooms, createdAt, updatedAt.
**Validates: Requirements 6.1**

### Property 14: Room schema completeness
*For any* room added to a house, the room object should contain all required fields: id, name, rentAmount, tenantPhone, startDate, payments (and optionally notes).
**Validates: Requirements 6.2**

### Property 15: Payment schema correctness
*For any* payment record, the month key should match YYYY-MM format and the value should contain status, and optionally method and paymentDate.
**Validates: Requirements 6.3**

### Property 16: Schema validation enforcement
*For any* document that violates the schema (wrong types, missing required fields), the database insertion should be rejected.
**Validates: Requirements 6.5**

### Property 17: Invalid data rejection with 400
*For any* API request with invalid data, the response should have a 400 status code and include validation error details.
**Validates: Requirements 8.1**

### Property 18: Not found responses with 404
*For any* API request for a non-existent resource (invalid house ID or room ID), the response should have a 404 status code.
**Validates: Requirements 8.2**

### Property 19: Frontend error message display
*For any* API error response, the frontend should extract the error information and display a user-friendly message to the user.
**Validates: Requirements 8.5**

## Error Handling

### Backend Error Handling

**Validation Errors (400):**
- Missing required fields
- Invalid data types
- Business rule violations (e.g., room limit exceeded)
- Response includes detailed field-level errors

**Not Found Errors (404):**
- House ID doesn't exist
- Room ID doesn't exist within a house
- Clear error message indicating what wasn't found

**Server Errors (500):**
- Database connection failures
- Unexpected exceptions
- Generic user-facing message
- Detailed logging for debugging

**Error Response Format:**
```typescript
{
  error: string,           // User-friendly message
  details?: Array<{        // Optional validation details
    field: string,
    message: string
  }>,
  code?: string           // Optional error code for client handling
}
```

### Frontend Error Handling

**Network Errors:**
- Display "Unable to connect to server" message
- Retry mechanism for critical operations
- Fallback to cached data if available

**API Errors:**
- Parse error response and display specific message
- Show validation errors next to form fields
- Toast notifications for non-critical errors
- Modal dialogs for critical errors

**Loading States:**
- Skeleton loaders for initial data fetch
- Spinner overlays for mutations
- Disable buttons during pending operations
- Optimistic UI updates where appropriate

## Testing Strategy

### Unit Tests

Unit tests will verify specific examples, edge cases, and error conditions:

**Backend Unit Tests:**
- Validation logic for house and room data
- Error handler middleware behavior
- Database connection retry logic
- Specific edge cases (empty arrays, boundary values)

**Frontend Unit Tests:**
- API client methods
- Error message formatting
- Migration detection logic
- Specific UI error states

### Property-Based Tests

Property-based tests will verify universal properties across all inputs using a PBT library (fast-check for TypeScript). Each test will run a minimum of 100 iterations with randomized inputs.

**Backend Property Tests:**
- Property 1-10, 13-18: API and database operations
- Generate random valid/invalid house and room data
- Verify CRUD operations maintain consistency
- Verify validation rejects all invalid inputs
- Verify error codes are correct for all error types

**Frontend Property Tests:**
- Property 11-12, 19: Frontend behavior
- Generate random API responses (success and error)
- Verify all operations call API endpoints
- Verify error handling never crashes the app
- Verify error messages are displayed for all error types

**Test Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: **Feature: mongodb-integration, Property {number}: {property_text}**
- Use in-memory MongoDB for backend tests (mongodb-memory-server)
- Mock API responses for frontend tests

### Integration Tests

- End-to-end flows: create house → add room → update payment
- Migration flow: localStorage → API → MongoDB
- Error recovery: API failure → retry → success
- Multi-user scenarios: concurrent updates

### Test Environment

**Backend:**
- Use mongodb-memory-server for isolated test database
- Reset database between tests
- Mock environment variables

**Frontend:**
- Mock API client for unit tests
- Use MSW (Mock Service Worker) for integration tests
- Test against real backend in E2E tests
