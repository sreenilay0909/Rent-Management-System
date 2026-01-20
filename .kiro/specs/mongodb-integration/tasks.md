# Implementation Plan: MongoDB Integration

## Overview

This implementation plan breaks down the MongoDB integration into discrete, incremental steps. The approach follows a backend-first strategy: set up the database and API layer, then update the frontend to consume the API, and finally implement data migration. Each step builds on previous work and includes validation through tests.

## Tasks

- [x] 1. Set up backend project structure and dependencies
  - Create `backend/` directory with TypeScript configuration
  - Initialize package.json with Express, MongoDB driver, cors, dotenv
  - Set up tsconfig.json for Node.js/Express
  - Create directory structure: src/, src/routes/, src/models/, src/middleware/
  - _Requirements: 1.1, 1.4_

- [x] 2. Implement MongoDB connection management
  - [x] 2.1 Create database connection module (src/db.ts)
    - Implement connection function using MongoDB driver
    - Add connection retry logic with exponential backoff
    - Read connection URI and database name from environment variables
    - Export database instance for use in routes
    - _Requirements: 1.2, 1.3, 1.4, 7.1, 7.2, 7.3_

  - [ ]* 2.2 Write unit tests for connection retry logic
    - Test successful connection
    - Test connection failure and retry behavior
    - Test missing environment variables
    - _Requirements: 1.3, 7.3_

- [x] 3. Create data validation schemas and middleware
  - [x] 3.1 Implement validation schemas (src/models/schemas.ts)
    - Define house validation schema (name, totalRoomsAllowed)
    - Define room validation schema (name, rentAmount, tenantPhone, startDate, notes)
    - Define payment validation schema (status, method, paymentDate)
    - Export validation functions
    - _Requirements: 2.5, 6.1, 6.2, 6.3, 6.5_

  - [ ]* 3.2 Write property test for validation schemas
    - **Property 5: Invalid house rejection**
    - **Validates: Requirements 2.5**

  - [ ]* 3.3 Write property test for schema validation enforcement
    - **Property 16: Schema validation enforcement**
    - **Validates: Requirements 6.5**

- [x] 4. Implement house CRUD endpoints
  - [x] 4.1 Create houses router (src/routes/houses.ts)
    - Implement GET /api/houses (retrieve all houses)
    - Implement POST /api/houses (create house)
    - Implement GET /api/houses/:id (get single house)
    - Implement PUT /api/houses/:id (update house)
    - Implement DELETE /api/houses/:id (delete house)
    - Add request validation middleware
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ]* 4.2 Write property test for house creation persistence
    - **Property 1: House creation persistence**
    - **Validates: Requirements 2.1**

  - [ ]* 4.3 Write property test for house retrieval completeness
    - **Property 2: House retrieval completeness**
    - **Validates: Requirements 2.2**

  - [ ]* 4.4 Write property test for house update consistency
    - **Property 3: House update consistency**
    - **Validates: Requirements 2.3**

  - [ ]* 4.5 Write property test for house deletion completeness
    - **Property 4: House deletion completeness**
    - **Validates: Requirements 2.4**

  - [ ]* 4.6 Write property test for house schema completeness
    - **Property 13: House schema completeness**
    - **Validates: Requirements 6.1**

- [x] 5. Implement room management endpoints
  - [x] 5.1 Add room endpoints to houses router
    - Implement POST /api/houses/:houseId/rooms (add room)
    - Implement PUT /api/houses/:houseId/rooms/:roomId (update room)
    - Implement PUT /api/houses/:houseId/rooms/:roomId/payment (update payment)
    - Implement PUT /api/houses/:houseId/rooms/:roomId/notes (update notes)
    - Implement DELETE /api/houses/:houseId/rooms/:roomId (delete room)
    - Add room limit validation
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 5.2 Write property test for room addition persistence
    - **Property 6: Room addition persistence**
    - **Validates: Requirements 3.1**

  - [ ]* 5.3 Write property test for room update consistency
    - **Property 7: Room update consistency**
    - **Validates: Requirements 3.2**

  - [ ]* 5.4 Write property test for payment update consistency
    - **Property 8: Payment update consistency**
    - **Validates: Requirements 3.3**

  - [ ]* 5.5 Write property test for room notes update consistency
    - **Property 9: Room notes update consistency**
    - **Validates: Requirements 3.4**

  - [ ]* 5.6 Write property test for room limit enforcement
    - **Property 10: Room limit enforcement**
    - **Validates: Requirements 3.5**

  - [ ]* 5.7 Write property test for room schema completeness
    - **Property 14: Room schema completeness**
    - **Validates: Requirements 6.2**

  - [ ]* 5.8 Write property test for payment schema correctness
    - **Property 15: Payment schema correctness**
    - **Validates: Requirements 6.3**

- [x] 6. Implement error handling middleware
  - [x] 6.1 Create error handler middleware (src/middleware/errorHandler.ts)
    - Handle validation errors (400 responses)
    - Handle not found errors (404 responses)
    - Handle database errors (500 responses)
    - Format error responses consistently
    - Add detailed logging for debugging
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [ ]* 6.2 Write property test for invalid data rejection
    - **Property 17: Invalid data rejection with 400**
    - **Validates: Requirements 8.1**

  - [ ]* 6.3 Write property test for not found responses
    - **Property 18: Not found responses with 404**
    - **Validates: Requirements 8.2**

  - [ ]* 6.4 Write unit tests for error logging
    - Test that errors are logged with details
    - Test that sensitive information is not exposed to clients
    - _Requirements: 8.4_

- [x] 7. Set up Express server and configure CORS
  - [x] 7.1 Create server entry point (src/server.ts)
    - Initialize Express app
    - Configure CORS middleware
    - Mount houses router at /api/houses
    - Add error handling middleware
    - Start server on configured port
    - Connect to MongoDB on startup
    - _Requirements: 1.1, 1.2, 1.5_

  - [ ]* 7.2 Write integration tests for API endpoints
    - Test complete house CRUD flow
    - Test complete room management flow
    - Test error responses
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 3.3, 3.4_

- [x] 8. Create database indexes
  - Create index on house name field
  - Create index on rooms.tenantPhone field
  - Create index on createdAt field
  - _Requirements: 6.4_

- [ ] 9. Checkpoint - Ensure backend tests pass
  - Run all backend tests
  - Verify API endpoints work with manual testing
  - Ask the user if questions arise

- [x] 10. Create frontend API client service
  - [x] 10.1 Implement API client (src/services/api.ts)
    - Create axios/fetch wrapper with base URL from environment
    - Implement getHouses() method
    - Implement createHouse() method
    - Implement updateHouse() method
    - Implement deleteHouse() method
    - Implement addRoom() method
    - Implement updateRoom() method
    - Implement updatePayment() method
    - Implement updateRoomNotes() method
    - Add error handling and response parsing
    - _Requirements: 4.1, 4.2, 7.5_

  - [ ]* 10.2 Write property test for frontend API delegation
    - **Property 11: Frontend API delegation**
    - **Validates: Requirements 4.2**

  - [ ]* 10.3 Write unit tests for API client methods
    - Test successful responses
    - Test error responses
    - Test network errors
    - _Requirements: 4.2, 4.3_

- [x] 11. Update App.tsx to use API instead of localStorage
  - [x] 11.1 Replace localStorage logic with API calls
    - Remove localStorage.getItem on mount
    - Replace with API call to fetch houses
    - Update addHouse to call API
    - Update addRoom to call API
    - Update updatePaymentStatus to call API
    - Update updateRoomNote to call API
    - Add loading states for async operations
    - Add error handling and user feedback
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

  - [ ]* 11.2 Write property test for frontend error resilience
    - **Property 12: Frontend error resilience**
    - **Validates: Requirements 4.5**

  - [ ]* 11.3 Write property test for error message display
    - **Property 19: Frontend error message display**
    - **Validates: Requirements 8.5**

  - [ ]* 11.4 Write unit tests for loading states
    - Test loading indicators appear during API calls
    - Test loading indicators disappear after completion
    - _Requirements: 4.4_

- [x] 12. Implement data migration functionality
  - [x] 12.1 Create migration endpoint in backend
    - Implement POST /api/migrate endpoint
    - Accept array of houses from request body
    - Validate and insert houses into database
    - Return success status and count
    - _Requirements: 5.2_

  - [x] 12.2 Add migration logic to frontend
    - Detect localStorage data on app load
    - Check if MongoDB is empty via API
    - Show migration prompt to user
    - Send localStorage data to migration endpoint
    - Clear localStorage on successful migration
    - Handle migration errors gracefully
    - Prevent duplicate migrations
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [ ]* 12.3 Write unit tests for migration flow
    - Test migration detection logic
    - Test successful migration
    - Test migration failure handling
    - Test duplicate migration prevention
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 13. Add environment configuration files
  - Create backend/.env.example with MONGODB_URI, MONGODB_DB_NAME, PORT
  - Create .env.local with VITE_API_URL
  - Update .gitignore to exclude .env files
  - Document environment variables in README
  - _Requirements: 1.4, 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 14. Update package.json scripts
  - Add backend dev script (ts-node-dev or tsx)
  - Add backend build script
  - Add backend test script
  - Update frontend dev script to run both frontend and backend
  - _Requirements: 1.1_

- [ ] 15. Final checkpoint - End-to-end testing
  - Start backend server
  - Start frontend dev server
  - Test complete user flow: create house → add rooms → update payments
  - Test migration flow with sample localStorage data
  - Test error scenarios
  - Ensure all tests pass
  - Ask the user if questions arise

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Backend tasks (1-9) should be completed before frontend tasks (10-12)
- Property tests use fast-check library with minimum 100 iterations
- Integration tests use mongodb-memory-server for isolated testing
- Frontend tests mock API responses using MSW or similar
