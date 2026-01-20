# Implementation Plan: Partial Payment Tracking

## Overview

This implementation plan breaks down the partial payment tracking feature into discrete, incremental tasks. Each task builds on previous work, starting with data model updates, then UI components, API integration, and finally testing. The approach ensures that core functionality is validated early through code and tests.

## Tasks

- [x] 1. Update data models to support partial payments
  - Add `balanceAmount` and `paidAmount` fields to `PaymentRecord` interface in `types.ts`
  - Add same fields to backend schema in `backend/src/models/schemas.ts`
  - Update validation function to validate new fields (positive numbers)
  - _Requirements: 6.1, 6.2_

- [ ]* 1.1 Write property test for payment data model
  - **Property 9: Payment Data Persistence Round-Trip**
  - **Validates: Requirements 4.1, 4.2, 4.3, 6.1, 6.2, 6.3**

- [ ] 2. Implement balance calculation logic
  - [x] 2.1 Create utility functions for balance calculations
    - Implement `calculateFinalAmount(rentAmount, balanceAmount)` function
    - Implement `validateBalanceInput(input, rentAmount)` function with error messages
    - Place in new file `utils/paymentCalculations.ts`
    - _Requirements: 2.1, 1.2, 1.3, 1.4_

  - [ ]* 2.2 Write property tests for calculation logic
    - **Property 1: Balance Calculation Correctness**
    - **Validates: Requirements 2.1**

  - [ ]* 2.3 Write property tests for validation logic
    - **Property 3: Positive Number Validation**
    - **Property 4: Balance Limit Validation**
    - **Property 5: Error Display for Invalid Input**
    - **Validates: Requirements 1.2, 1.3, 1.4**

- [ ] 3. Update Payment Modal UI component
  - [x] 3.1 Add balance input field to payment modal
    - Add state for `balanceInput`, `calculatedFinal`, and `validationError`
    - Add text input field for balance amount with label
    - Add real-time calculation display showing rent, balance, and final amount
    - Wire up onChange handler to update state and trigger validation
    - _Requirements: 1.1, 2.2_

  - [ ]* 3.2 Write property test for real-time updates
    - **Property 2: Real-time Calculation Updates**
    - **Validates: Requirements 2.2**

  - [x] 3.3 Implement validation and error display
    - Call `validateBalanceInput` on every input change
    - Display validation errors below input field in red
    - Disable payment buttons when validation errors exist
    - Clear errors when input becomes valid
    - _Requirements: 1.2, 1.3, 1.4_

  - [x] 3.4 Update payment submission handlers
    - Modify `handlePaymentUpdate` to include balance and paid amounts
    - Calculate `paidAmount` from balance before submission
    - Handle empty/zero balance as full payment
    - Pass `rentAmount` to modal state for calculations
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 3.5 Add support for loading existing partial payments
    - Pre-populate balance input when editing existing partial payment
    - Extract balance from existing payment record
    - Display existing calculation in modal
    - _Requirements: 4.4, 6.4_

  - [ ]* 3.6 Write property test for existing balance loading
    - **Property 10: Existing Balance Loading**
    - **Validates: Requirements 4.4, 6.4**

- [ ] 4. Checkpoint - Ensure modal functionality works
  - Test balance input, validation, and calculation manually
  - Verify error messages display correctly
  - Ensure payment buttons are disabled during validation errors
  - Ask the user if questions arise

- [ ] 5. Update Payment Cell display logic
  - [x] 5.1 Modify cell rendering function
    - Add logic to detect partial payments (balanceAmount > 0)
    - Render partial payments with two lines: paid amount (top) and balance (bottom)
    - Apply red color class to both amounts for partial payments
    - Render full payments with green color and method below
    - Keep unpaid cells as "---" in red
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 5.4_

  - [ ]* 5.2 Write property tests for cell display
    - **Property 6: Partial Payment Cell Display**
    - **Property 7: Full Payment Cell Display**
    - **Property 8: Payment Method Concealment for Partial Payments**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5, 5.4**

  - [ ]* 5.3 Write unit test for unpaid cell display
    - Test that unpaid cells show "---" in red color
    - **Validates: Requirements 5.3**

- [ ] 6. Update API client and backend
  - [x] 6.1 Update frontend API client
    - Modify `PaymentUpdateDto` interface to include `balanceAmount` and `paidAmount`
    - Update `updatePayment` method to send new fields
    - Located in `services/api.ts`
    - _Requirements: 6.1, 6.2_

  - [x] 6.2 Update backend validation
    - Add validation for `balanceAmount` (must be number >= 0)
    - Add validation for `paidAmount` (must be number >= 0)
    - Update `validatePayment` function in `backend/src/models/schemas.ts`
    - _Requirements: 6.1, 6.2_

  - [ ] 6.3 Test API integration
    - Verify partial payment data is saved to MongoDB
    - Verify partial payment data is retrieved correctly
    - Test with Postman or similar tool
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 7. Implement payment update and clear functionality
  - [x] 7.1 Update clear payment handler
    - Ensure `handlePaymentClear` removes all payment fields including balance
    - Verify unpaid status is set correctly
    - _Requirements: 7.1_

  - [ ]* 7.2 Write property test for clear payment
    - **Property 11: Clear Payment Removes All Data**
    - **Validates: Requirements 7.1**

  - [x] 7.3 Implement payment update with recalculation
    - When updating existing partial payment, recalculate final amount
    - Store both new balance and new paid amount
    - _Requirements: 7.2_

  - [ ]* 7.4 Write property test for update recalculation
    - **Property 12: Balance Update Recalculation**
    - **Validates: Requirements 7.2**

  - [x] 7.5 Implement payment type conversion
    - Convert full payment to partial when balance is added
    - Convert partial payment to full when balance becomes zero
    - _Requirements: 7.4_

  - [ ]* 7.6 Write property test for payment type conversion
    - **Property 13: Payment Type Conversion**
    - **Validates: Requirements 7.4**

- [ ] 8. Add edge case handling
  - [ ]* 8.1 Write unit tests for edge cases
    - Test zero balance (should be full payment)
    - Test balance equals rent (paid amount = 0)
    - Test empty balance input (should be full payment)
    - _Requirements: 2.3, 2.4_

  - [ ] 8.2 Add user warnings for unusual cases
    - Display warning when balance equals rent amount
    - Confirm with user before submitting zero paid amount
    - _Requirements: 2.4_

- [ ] 9. Checkpoint - End-to-end testing
  - Test complete flow: add partial payment → verify cell display → edit payment → clear payment
  - Test with different rent amounts and balance values
  - Verify data persists after page refresh
  - Test on mobile and desktop viewports
  - Ensure all tests pass, ask the user if questions arise

- [ ] 10. Polish and error handling
  - [ ] 10.1 Add error handling for API failures
    - Display toast notifications for network errors
    - Show specific validation errors from backend
    - Provide retry options for failed requests
    - _Requirements: All_

  - [ ] 10.2 Improve UX with loading states
    - Show loading indicator during API calls
    - Disable inputs during submission
    - Provide visual feedback for successful updates
    - _Requirements: All_

  - [ ]* 10.3 Write integration tests
    - Test complete user flows from requirements
    - Test concurrent updates and edge cases
    - Test error scenarios and recovery
    - _Requirements: All_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties (minimum 100 iterations each)
- Unit tests validate specific examples and edge cases
- Use fast-check library for property-based testing in TypeScript
- All property tests must include comment tag: `// Feature: partial-payment-tracking, Property {N}: {description}`
