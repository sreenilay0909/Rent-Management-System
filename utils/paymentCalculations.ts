/**
 * Calculate the final amount paid by subtracting balance from total rent
 * @param rentAmount - Total rent amount for the room
 * @param balanceAmount - Amount still owed (remaining balance)
 * @returns The actual amount paid by tenant
 */
export function calculateFinalAmount(rentAmount: number, balanceAmount: number): number {
  return rentAmount - balanceAmount;
}

/**
 * Validation result for balance input
 */
export interface ValidationResult {
  valid: boolean;
  error?: string;
  value?: number;
}

/**
 * Validate balance input from user
 * @param input - User input string from balance field
 * @param rentAmount - Total rent amount for validation
 * @returns Validation result with error message if invalid
 */
export function validateBalanceInput(input: string, rentAmount: number): ValidationResult {
  // Empty input = full payment (no balance)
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
