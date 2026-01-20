# Design Document: Partial Payment Tracking

## Overview

This design extends the SmartRent payment system to support partial payments, where tenants pay less than the full rent amount. The system will track both the amount paid (final amount) and the remaining balance, automatically calculating the difference and displaying payment status with appropriate visual indicators.

The implementation involves:
- Extending the data model to store balance information
- Updating the payment modal UI to include a balance input field
- Implementing real-time balance calculation
- Modifying the payment cell display logic to show partial payment information
- Updating API endpoints to handle partial payment data

## Architecture

### Component Structure

```
┌─────────────────────────────────────────────────────────┐
│                    DashboardView                        │
│  ┌───────────────────────────────────────────────────┐  │
│  │         Property Overview Sheet                   │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  Payment Cells (with partial payment info)  │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
│                                                         │
│  ┌───────────────────────────────────────────────────┐  │
│  │         Payment Modal (Popup)                     │  │
│  │  ┌─────────────────────────────────────────────┐  │  │
│  │  │  Balance Input Field (new)                  │  │  │
│  │  │  Real-time Calculation Display              │  │  │
│  │  │  Payment Method Buttons                     │  │  │
│  │  └─────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    API Client                           │
│  - updatePayment(houseId, roomId, paymentData)         │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                Backend API Routes                       │
│  PUT /api/houses/:houseId/rooms/:roomId/payment        │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│                MongoDB Database                         │
│  houses collection → rooms → payments                   │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User Input**: User clicks payment cell → Modal opens
2. **Balance Entry**: User enters balance amount → System calculates final amount
3. **Payment Method Selection**: User selects Cash/Online → System records payment
4. **API Call**: Frontend sends payment data with balance to backend
5. **Database Update**: Backend validates and stores payment record
6. **UI Update**: Frontend refreshes to show partial payment in cell

## Components and Interfaces

### 1. Data Model Extensions

#### PaymentRecord Interface (types.ts)

```typescript
export interface PaymentRecord {
  status: PaymentStatus;
  method?: PaymentMethod;
  paymentDate?: string;
  balanceAmount?: number;      // NEW: Amount still owed
  paidAmount?: number;          // NEW: Amount actually paid
}
```

**Fields**:
- `balanceAmount`: The remaining unpaid portion of rent
- `paidAmount`: The actual amount paid by tenant (Total Rent - Balance)

#### Backend Schema (backend/src/models/schemas.ts)

```typescript
export interface PaymentRecord {
  status: PaymentStatus;
  method?: PaymentMethod;
  paymentDate?: string;
  balanceAmount?: number;      // NEW
  paidAmount?: number;          // NEW
}
```

### 2. Payment Modal Component

#### State Management

```typescript
interface PaymentPopupState {
  houseId: string;
  roomId: string;
  monthKey: string;
  roomName: string;
  rentAmount: number;          // NEW: Total rent for calculation
  isPaid: boolean;
  existingBalance?: number;    // NEW: For editing existing partial payments
}

// Local state in modal
const [balanceInput, setBalanceInput] = useState<string>('');
const [calculatedFinal, setCalculatedFinal] = useState<number>(0);
const [validationError, setValidationError] = useState<string>('');
```

#### Balance Calculation Logic

```typescript
function calculateFinalAmount(rentAmount: number, balanceAmount: number): number {
  return rentAmount - balanceAmount;
}

function validateBalanceInput(input: string, rentAmount: number): {
  valid: boolean;
  error?: string;
  value?: number;
} {
  // Empty input = full payment
  if (input.trim() === '') {
    return { valid: true, value: 0 };
  }
  
  const numValue = parseFloat(input);
  
  // Check if valid number
  if (isNaN(numValue)) {
    return { valid: false, error: 'Please enter a valid number' };
  }
  
  // Check if negative
  if (numValue < 0) {
    return { valid: false, error: 'Balance cannot be negative' };
  }
  
  // Check if exceeds rent
  if (numValue > rentAmount) {
    return { valid: false, error: `Balance cannot exceed rent amount (₹${rentAmount})` };
  }
  
  return { valid: true, value: numValue };
}
```

#### UI Layout

```typescript
// Payment Modal Structure
<Modal>
  <Header>
    <RoomName>{roomName}</RoomName>
    <MonthKey>{monthKey}</MonthKey>
    <RentAmount>Total Rent: ₹{rentAmount}</RentAmount>
  </Header>
  
  {!isPaid ? (
    <>
      {/* Balance Input Section */}
      <BalanceInputSection>
        <Label>Balance Amount (if partial payment)</Label>
        <Input
          type="number"
          value={balanceInput}
          onChange={handleBalanceChange}
          placeholder="Enter balance amount (optional)"
        />
        {validationError && <ErrorText>{validationError}</ErrorText>}
        
        {/* Real-time Calculation Display */}
        {balanceInput && !validationError && (
          <CalculationDisplay>
            <div>Total Rent: ₹{rentAmount}</div>
            <div>Balance: ₹{balanceInput}</div>
            <div className="final-amount">Amount Paid: ₹{calculatedFinal}</div>
          </CalculationDisplay>
        )}
      </BalanceInputSection>
      
      {/* Payment Method Buttons */}
      <PaymentMethodSection>
        <Button onClick={() => handlePayment('CASH')}>
          CASH PAYMENT
        </Button>
        <Button onClick={() => handlePayment('ONLINE')}>
          ONLINE PAYMENT
        </Button>
      </PaymentMethodSection>
    </>
  ) : (
    <ClearPaymentSection>
      {/* Existing clear payment UI */}
    </ClearPaymentSection>
  )}
</Modal>
```

### 3. Payment Cell Display Component

#### Display Logic

```typescript
function renderPaymentCell(
  room: Room,
  monthKey: string,
  onClick: () => void
): JSX.Element {
  const payment = room.payments[monthKey];
  const isPaid = payment?.status === PaymentStatus.PAID;
  
  if (!isPaid) {
    // Unpaid - show red dashes
    return (
      <Cell onClick={onClick}>
        <span className="text-red-300">---</span>
      </Cell>
    );
  }
  
  // Check if partial payment
  const hasBalance = payment.balanceAmount && payment.balanceAmount > 0;
  
  if (hasBalance) {
    // Partial payment - show paid amount and balance in red
    return (
      <Cell onClick={onClick}>
        <div className="flex flex-col items-center">
          <span className="text-red-600 font-black">
            {payment.paidAmount}
          </span>
          <span className="text-red-600 text-xs">
            Balance: {payment.balanceAmount}
          </span>
        </div>
      </Cell>
    );
  } else {
    // Full payment - show total in green with method
    return (
      <Cell onClick={onClick}>
        <div className="flex flex-col items-center">
          <span className="text-green-700 font-black">
            {room.rentAmount}
          </span>
          <span className="text-slate-400 text-xs uppercase">
            {payment.method}
          </span>
        </div>
      </Cell>
    );
  }
}
```

### 4. API Integration

#### Frontend API Client Update (services/api.ts)

```typescript
interface PaymentUpdateDto {
  monthKey: string;
  status: string;
  method?: string;
  paymentDate?: string;
  balanceAmount?: number;    // NEW
  paidAmount?: number;       // NEW
}

async updatePayment(
  houseId: string,
  roomId: string,
  data: PaymentUpdateDto
): Promise<House> {
  return this.request<House>(
    `/houses/${houseId}/rooms/${roomId}/payment`,
    {
      method: 'PUT',
      body: JSON.stringify(data),
    }
  );
}
```

#### Backend Validation Update (backend/src/models/schemas.ts)

```typescript
export function validatePayment(data: any): {
  valid: boolean;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];

  if (!data.status || !Object.values(PaymentStatus).includes(data.status)) {
    errors.push({
      field: 'status',
      message: 'Status must be either "Paid" or "Unpaid"'
    });
  }

  if (data.method !== undefined && !Object.values(PaymentMethod).includes(data.method)) {
    errors.push({
      field: 'method',
      message: 'Method must be either "Cash" or "Online"'
    });
  }

  // NEW: Validate balance amount
  if (data.balanceAmount !== undefined) {
    if (typeof data.balanceAmount !== 'number') {
      errors.push({
        field: 'balanceAmount',
        message: 'Balance amount must be a number'
      });
    } else if (data.balanceAmount < 0) {
      errors.push({
        field: 'balanceAmount',
        message: 'Balance amount cannot be negative'
      });
    }
  }

  // NEW: Validate paid amount
  if (data.paidAmount !== undefined) {
    if (typeof data.paidAmount !== 'number') {
      errors.push({
        field: 'paidAmount',
        message: 'Paid amount must be a number'
      });
    } else if (data.paidAmount < 0) {
      errors.push({
        field: 'paidAmount',
        message: 'Paid amount cannot be negative'
      });
    }
  }

  if (data.paymentDate !== undefined) {
    if (typeof data.paymentDate !== 'string') {
      errors.push({
        field: 'paymentDate',
        message: 'Payment date must be a string'
      });
    } else {
      const date = new Date(data.paymentDate);
      if (isNaN(date.getTime())) {
        errors.push({
          field: 'paymentDate',
          message: 'Payment date must be a valid date string'
        });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
```

## Data Models

### Payment Record Structure

```typescript
// Full Payment Example
{
  status: PaymentStatus.PAID,
  method: PaymentMethod.CASH,
  paymentDate: "2025-08-15T10:30:00Z",
  balanceAmount: 0,           // No balance
  paidAmount: 4500            // Full rent paid
}

// Partial Payment Example
{
  status: PaymentStatus.PAID,
  method: PaymentMethod.ONLINE,
  paymentDate: "2025-08-15T10:30:00Z",
  balanceAmount: 2000,        // Still owes 2000
  paidAmount: 2500            // Paid 2500 out of 4500
}

// Unpaid Example
{
  status: PaymentStatus.UNPAID
  // No other fields
}
```

### Database Schema (MongoDB)

```javascript
{
  _id: ObjectId("..."),
  name: "Building A",
  totalRoomsAllowed: 20,
  userId: "user123",
  rooms: [
    {
      id: "room-uuid-1",
      name: "11",
      rentAmount: 4500,
      tenantPhone: "+91...",
      startDate: "2025-01-01",
      payments: {
        "2025-08": {
          status: "Paid",
          method: "Online",
          paymentDate: "2025-08-15T10:30:00Z",
          balanceAmount: 2000,    // NEW
          paidAmount: 2500        // NEW
        }
      }
    }
  ],
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Balance Calculation Correctness
*For any* valid rent amount and balance amount (where balance <= rent), the calculated final amount SHALL equal (rent amount - balance amount).
**Validates: Requirements 2.1**

### Property 2: Real-time Calculation Updates
*For any* change to the balance input field, the displayed final amount SHALL update immediately to reflect the new calculation.
**Validates: Requirements 2.2**

### Property 3: Positive Number Validation
*For any* input to the balance field, the validation SHALL accept only positive numbers (>= 0) and reject negative numbers, non-numeric values, and invalid strings.
**Validates: Requirements 1.2**

### Property 4: Balance Limit Validation
*For any* balance amount input and rent amount, the validation SHALL accept amounts less than or equal to the rent amount and reject amounts greater than the rent amount.
**Validates: Requirements 1.3**

### Property 5: Error Display for Invalid Input
*For any* invalid balance input (negative, non-numeric, or exceeding rent), the system SHALL display an appropriate error message and prevent payment submission.
**Validates: Requirements 1.4**

### Property 6: Partial Payment Cell Display
*For any* partial payment record, the payment cell SHALL display the paid amount (final amount) in the top line and the balance amount in the bottom line, both in red color.
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 7: Full Payment Cell Display
*For any* full payment record (balance = 0 or undefined), the payment cell SHALL display the total rent amount in green color with the payment method below it.
**Validates: Requirements 3.4, 3.5**

### Property 8: Payment Method Concealment for Partial Payments
*For any* partial payment record (balance > 0), the payment cell SHALL NOT display the payment method text.
**Validates: Requirements 5.4**

### Property 9: Payment Data Persistence Round-Trip
*For any* partial payment with balance amount, paid amount, and payment method, storing the payment to the database and then retrieving it SHALL return a payment record with identical balance amount, paid amount, and payment method values.
**Validates: Requirements 4.1, 4.2, 4.3, 6.1, 6.2, 6.3**

### Property 10: Existing Balance Loading
*For any* existing partial payment, clicking on the payment cell SHALL open the modal with the balance amount pre-populated in the input field.
**Validates: Requirements 4.4, 6.4**

### Property 11: Clear Payment Removes All Data
*For any* partial payment record, executing the clear payment action SHALL remove all payment data including status, method, balance amount, and paid amount.
**Validates: Requirements 7.1**

### Property 12: Balance Update Recalculation
*For any* existing partial payment, updating the balance amount SHALL trigger recalculation of the final amount and persist both new values to the database.
**Validates: Requirements 7.2**

### Property 13: Payment Type Conversion
*For any* full payment, adding a non-zero balance amount SHALL convert it to a partial payment; and for any partial payment, setting the balance to zero SHALL convert it to a full payment.
**Validates: Requirements 7.4**



## Error Handling

### Input Validation Errors

**Balance Amount Validation**:
- **Negative values**: Display "Balance cannot be negative"
- **Non-numeric input**: Display "Please enter a valid number"
- **Exceeds rent**: Display "Balance cannot exceed rent amount (₹{rentAmount})"
- **Invalid format**: Display "Please enter a valid number"

**Error Display Strategy**:
- Show validation errors inline below the balance input field
- Use red text color for error messages
- Disable payment method buttons when validation errors exist
- Clear errors when user corrects the input

### API Error Handling

**Network Errors**:
- Display toast notification: "Failed to update payment. Please check your connection."
- Keep modal open to allow retry
- Log error details to console for debugging

**Validation Errors from Backend**:
- Display specific field errors returned from API
- Format: "Field: {fieldName}, Error: {errorMessage}"
- Prevent modal from closing until errors are resolved

**Database Errors**:
- Display generic error: "Failed to save payment. Please try again."
- Log full error details to console
- Provide retry option

### Edge Cases

**Zero Balance**:
- Treat as full payment
- Do not store balanceAmount or paidAmount fields
- Display as green cell with payment method

**Balance Equals Rent**:
- Calculate paidAmount as 0
- Display warning: "Paid amount will be ₹0. Are you sure?"
- Allow submission but highlight unusual case

**Empty Balance Input**:
- Treat as full payment (same as zero balance)
- Store payment without balance fields

**Concurrent Updates**:
- Use optimistic UI updates
- If API returns different data, refresh from server
- Show notification if data changed during update

## Testing Strategy

### Dual Testing Approach

This feature requires both **unit tests** and **property-based tests** to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs
- Both are complementary and necessary for comprehensive coverage

### Unit Testing

**Focus Areas**:
- Specific examples demonstrating correct behavior
- Edge cases (zero balance, balance equals rent, empty input)
- Error conditions (negative balance, exceeds rent, invalid input)
- Integration between components (modal → API → database)

**Example Unit Tests**:
```typescript
describe('Partial Payment Modal', () => {
  it('should display balance input field when modal opens', () => {
    // Test Requirement 1.1
  });
  
  it('should show error for negative balance', () => {
    // Test edge case
  });
  
  it('should treat empty balance as full payment', () => {
    // Test edge case from 2.3
  });
  
  it('should display warning when balance equals rent', () => {
    // Test edge case from 2.4
  });
  
  it('should display unpaid cell as "---" in red', () => {
    // Test Requirement 5.3
  });
});
```

### Property-Based Testing

**Testing Library**: Use **fast-check** for TypeScript/JavaScript property-based testing

**Configuration**:
- Minimum 100 iterations per property test
- Each test must reference its design document property
- Tag format: `// Feature: partial-payment-tracking, Property {number}: {property_text}`

**Property Test Implementation**:

```typescript
import fc from 'fast-check';

describe('Partial Payment Properties', () => {
  it('Property 1: Balance calculation correctness', () => {
    // Feature: partial-payment-tracking, Property 1: Balance Calculation Correctness
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 50000 }), // rent amount
        fc.integer({ min: 0, max: 50000 }),    // balance amount
        (rentAmount, balanceAmount) => {
          fc.pre(balanceAmount <= rentAmount); // Precondition
          
          const finalAmount = calculateFinalAmount(rentAmount, balanceAmount);
          
          expect(finalAmount).toBe(rentAmount - balanceAmount);
        }
      ),
      { numRuns: 100 }
    );
  });
  
  it('Property 3: Positive number validation', () => {
    // Feature: partial-payment-tracking, Property 3: Positive Number Validation
    fc.assert(
      fc.property(
        fc.oneof(
          fc.integer({ min: 0, max: 100000 }),  // Valid positive
          fc.integer({ max: -1 }),               // Invalid negative
          fc.constant('abc'),                    // Invalid string
          fc.constant(null),                     // Invalid null
        ),
        (input) => {
          const result = validateBalanceInput(String(input), 5000);
          
          if (typeof input === 'number' && input >= 0) {
            expect(result.valid).toBe(true);
          } else {
            expect(result.valid).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
  
  it('Property 9: Payment data persistence round-trip', () => {
    // Feature: partial-payment-tracking, Property 9: Payment Data Persistence Round-Trip
    fc.assert(
      fc.property(
        fc.integer({ min: 1000, max: 50000 }),  // rent
        fc.integer({ min: 1, max: 50000 }),     // balance
        fc.constantFrom('Cash', 'Online'),       // method
        async (rentAmount, balanceAmount, method) => {
          fc.pre(balanceAmount < rentAmount);
          
          const paidAmount = rentAmount - balanceAmount;
          const paymentData = {
            status: 'Paid',
            method,
            balanceAmount,
            paidAmount,
            monthKey: '2025-08'
          };
          
          // Save to database
          const saved = await apiClient.updatePayment(
            houseId,
            roomId,
            paymentData
          );
          
          // Retrieve from database
          const retrieved = await apiClient.getHouses();
          const payment = findPayment(retrieved, houseId, roomId, '2025-08');
          
          // Verify round-trip
          expect(payment.balanceAmount).toBe(balanceAmount);
          expect(payment.paidAmount).toBe(paidAmount);
          expect(payment.method).toBe(method);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

**Smart Generators**:
- Generate rent amounts in realistic range (1000-50000)
- Generate balance amounts constrained by rent amount
- Generate payment methods from valid enum values
- Use preconditions to filter invalid combinations

### Integration Testing

**Test Scenarios**:
1. Complete flow: Open modal → Enter balance → Select method → Verify cell display
2. Edit existing partial payment → Update balance → Verify recalculation
3. Convert full payment to partial → Verify data structure change
4. Convert partial payment to full → Verify data structure change
5. Clear partial payment → Verify all data removed

### Manual Testing Checklist

- [ ] Open payment modal and verify balance input field is visible
- [ ] Enter various balance amounts and verify real-time calculation
- [ ] Enter invalid inputs (negative, exceeds rent) and verify error messages
- [ ] Submit partial payment with Cash method and verify cell display (red text)
- [ ] Submit partial payment with Online method and verify cell display (red text)
- [ ] Submit full payment and verify cell display (green text with method)
- [ ] Click on partial payment cell and verify balance loads in modal
- [ ] Update partial payment balance and verify recalculation
- [ ] Clear partial payment and verify cell shows unpaid status
- [ ] Test on different screen sizes (mobile, tablet, desktop)
- [ ] Test with different rent amounts (small, medium, large)
- [ ] Verify data persists after page refresh

### Test Coverage Goals

- **Unit Test Coverage**: 80%+ of component logic
- **Property Test Coverage**: All 13 correctness properties implemented
- **Integration Test Coverage**: All user flows from requirements
- **Edge Case Coverage**: All edge cases from prework analysis

### Continuous Testing

- Run unit tests on every code change
- Run property tests before committing
- Run integration tests before deploying
- Monitor test execution time (property tests may be slower due to 100+ iterations)
