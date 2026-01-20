# Requirements Document

## Introduction

This document specifies the requirements for adding partial payment tracking functionality to the SmartRent property management system. The feature allows users to record and track partial rent payments when tenants pay less than the full rent amount, automatically calculating the remaining balance and displaying payment status with appropriate visual indicators.

## Glossary

- **Payment_System**: The component responsible for recording and tracking rent payments
- **Payment_Modal**: The popup interface displayed when a user clicks on a payment cell in the property overview sheet
- **Balance_Amount**: The unpaid portion of rent when a partial payment is made (Total Rent - Amount Paid)
- **Final_Amount**: The actual amount paid by the tenant in a partial payment scenario
- **Payment_Cell**: A cell in the property overview sheet that displays payment information for a specific room and month
- **Full_Payment**: A payment where the tenant pays the complete rent amount
- **Partial_Payment**: A payment where the tenant pays less than the complete rent amount

## Requirements

### Requirement 1: Partial Payment Input

**User Story:** As a property manager, I want to record partial payments with a balance field, so that I can track when tenants pay less than the full rent amount.

#### Acceptance Criteria

1. WHEN the Payment_Modal is displayed, THE Payment_System SHALL include a "Balance" text input field alongside the existing payment method buttons
2. WHEN a user enters an amount in the Balance field, THE Payment_System SHALL validate that the amount is a positive number
3. WHEN a user enters an amount in the Balance field, THE Payment_System SHALL validate that the amount is less than or equal to the total rent amount
4. WHEN a user enters an invalid amount (negative, zero, or greater than rent), THE Payment_System SHALL display an error message and prevent submission

### Requirement 2: Automatic Balance Calculation

**User Story:** As a property manager, I want the system to automatically calculate the remaining balance, so that I don't have to manually compute how much the tenant still owes.

#### Acceptance Criteria

1. WHEN a user enters a Balance_Amount in the text field, THE Payment_System SHALL calculate the Final_Amount as (Total Rent - Balance_Amount)
2. WHEN the Balance_Amount changes, THE Payment_System SHALL update the Final_Amount in real-time
3. WHEN the Balance_Amount equals zero or is empty, THE Payment_System SHALL treat the payment as a Full_Payment
4. WHEN the Balance_Amount equals the total rent amount, THE Payment_System SHALL display a Final_Amount of zero

### Requirement 3: Partial Payment Display in Overview Sheet

**User Story:** As a property manager, I want to see partial payment information in the property overview sheet, so that I can quickly identify rooms with outstanding balances.

#### Acceptance Criteria

1. WHEN a Partial_Payment is recorded for a room, THE Payment_Cell SHALL display the Final_Amount in the top line
2. WHEN a Partial_Payment is recorded for a room, THE Payment_Cell SHALL display the Balance_Amount in the bottom line
3. WHEN a Partial_Payment is recorded, THE Payment_Cell SHALL display both amounts in red color to indicate an outstanding balance
4. WHEN a Full_Payment is recorded, THE Payment_Cell SHALL display the total rent amount in green color
5. WHEN a Full_Payment is recorded, THE Payment_Cell SHALL display the payment method (Cash/Online) below the amount

### Requirement 4: Payment Method Selection with Partial Payments

**User Story:** As a property manager, I want to select a payment method when recording partial payments, so that I can track how partial payments were received.

#### Acceptance Criteria

1. WHEN a user enters a Balance_Amount and selects Cash payment, THE Payment_System SHALL record the payment with method "Cash" and store the Balance_Amount
2. WHEN a user enters a Balance_Amount and selects Online payment, THE Payment_System SHALL record the payment with method "Online" and store the Balance_Amount
3. WHEN a Partial_Payment is recorded, THE Payment_System SHALL store both the Final_Amount and Balance_Amount in the payment record
4. WHEN a Partial_Payment is displayed in the Payment_Modal, THE Payment_System SHALL show the existing Balance_Amount in the input field

### Requirement 5: Visual Distinction Between Payment Types

**User Story:** As a property manager, I want clear visual indicators for different payment statuses, so that I can quickly identify which rooms have outstanding balances.

#### Acceptance Criteria

1. WHEN displaying a Full_Payment in a Payment_Cell, THE Payment_System SHALL use green text color for the amount
2. WHEN displaying a Partial_Payment in a Payment_Cell, THE Payment_System SHALL use red text color for both the Final_Amount and Balance_Amount
3. WHEN displaying an unpaid status in a Payment_Cell, THE Payment_System SHALL display "---" in red color
4. WHEN displaying a Partial_Payment, THE Payment_Cell SHALL NOT display the payment method text (to make room for balance information)

### Requirement 6: Data Persistence

**User Story:** As a property manager, I want partial payment information to be saved and retrieved correctly, so that I don't lose track of outstanding balances.

#### Acceptance Criteria

1. WHEN a Partial_Payment is recorded, THE Payment_System SHALL persist the Balance_Amount to the database
2. WHEN a Partial_Payment is recorded, THE Payment_System SHALL persist the Final_Amount to the database
3. WHEN loading payment data, THE Payment_System SHALL retrieve both Balance_Amount and Final_Amount for partial payments
4. WHEN a user clicks on a Payment_Cell with a Partial_Payment, THE Payment_Modal SHALL display the existing Balance_Amount in the input field

### Requirement 7: Payment Update and Clearing

**User Story:** As a property manager, I want to update or clear partial payments, so that I can correct mistakes or record when the balance is paid.

#### Acceptance Criteria

1. WHEN a user clicks "Clear Payment" on a Partial_Payment, THE Payment_System SHALL remove all payment data including the Balance_Amount
2. WHEN a user updates a Partial_Payment with a new Balance_Amount, THE Payment_System SHALL recalculate and store the new Final_Amount
3. WHEN a user updates a Partial_Payment to have zero balance, THE Payment_System SHALL convert it to a Full_Payment
4. WHEN a user updates a Full_Payment to include a Balance_Amount, THE Payment_System SHALL convert it to a Partial_Payment
