export enum PaymentStatus {
  PAID = 'Paid',
  UNPAID = 'Unpaid'
}

export enum PaymentMethod {
  CASH = 'Cash',
  ONLINE = 'Online'
}

export interface PaymentRecord {
  status: PaymentStatus;
  method?: PaymentMethod;
  paymentDate?: string;
  balanceAmount?: number;  // Amount still owed (remaining balance)
  paidAmount?: number;      // Amount actually paid by tenant
}

export interface Room {
  id: string;
  name: string;
  rentAmount: number;
  tenantPhone: string;
  startDate: string;
  notes?: string;
  payments: Record<string, PaymentRecord>;
}

export interface House {
  _id?: string;
  name: string;
  totalRoomsAllowed: number;
  rooms: Room[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ValidationError {
  field: string;
  message: string;
}

export function validateHouse(data: any): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push({ field: 'name', message: 'Name is required and must be a non-empty string' });
  }

  if (typeof data.totalRoomsAllowed !== 'number' || data.totalRoomsAllowed <= 0 || !Number.isInteger(data.totalRoomsAllowed)) {
    errors.push({ field: 'totalRoomsAllowed', message: 'Total rooms allowed must be a positive integer' });
  }

  return { valid: errors.length === 0, errors };
}

export function validateRoom(data: any): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
    errors.push({ field: 'name', message: 'Name is required and must be a non-empty string' });
  }

  if (typeof data.rentAmount !== 'number' || data.rentAmount <= 0) {
    errors.push({ field: 'rentAmount', message: 'Rent amount must be a positive number' });
  }

  if (!data.tenantPhone || typeof data.tenantPhone !== 'string' || data.tenantPhone.trim() === '') {
    errors.push({ field: 'tenantPhone', message: 'Tenant phone is required and must be a non-empty string' });
  }

  if (!data.startDate || typeof data.startDate !== 'string') {
    errors.push({ field: 'startDate', message: 'Start date is required and must be a string' });
  } else {
    // Validate date format
    const date = new Date(data.startDate);
    if (isNaN(date.getTime())) {
      errors.push({ field: 'startDate', message: 'Start date must be a valid date string' });
    }
  }

  if (data.notes !== undefined && typeof data.notes !== 'string') {
    errors.push({ field: 'notes', message: 'Notes must be a string' });
  }

  return { valid: errors.length === 0, errors };
}

export function validatePayment(data: any): { valid: boolean; errors: ValidationError[] } {
  const errors: ValidationError[] = [];

  if (!data.status || !Object.values(PaymentStatus).includes(data.status)) {
    errors.push({ field: 'status', message: 'Status must be either "Paid" or "Unpaid"' });
  }

  if (data.method !== undefined && !Object.values(PaymentMethod).includes(data.method)) {
    errors.push({ field: 'method', message: 'Method must be either "Cash" or "Online"' });
  }

  if (data.paymentDate !== undefined) {
    if (typeof data.paymentDate !== 'string') {
      errors.push({ field: 'paymentDate', message: 'Payment date must be a string' });
    } else {
      const date = new Date(data.paymentDate);
      if (isNaN(date.getTime())) {
        errors.push({ field: 'paymentDate', message: 'Payment date must be a valid date string' });
      }
    }
  }

  // Validate balance amount
  if (data.balanceAmount !== undefined) {
    if (typeof data.balanceAmount !== 'number') {
      errors.push({ field: 'balanceAmount', message: 'Balance amount must be a number' });
    } else if (data.balanceAmount < 0) {
      errors.push({ field: 'balanceAmount', message: 'Balance amount cannot be negative' });
    }
  }

  // Validate paid amount
  if (data.paidAmount !== undefined) {
    if (typeof data.paidAmount !== 'number') {
      errors.push({ field: 'paidAmount', message: 'Paid amount must be a number' });
    } else if (data.paidAmount < 0) {
      errors.push({ field: 'paidAmount', message: 'Paid amount cannot be negative' });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateMonthKey(monthKey: string): boolean {
  // Validate YYYY-MM format
  const regex = /^\d{4}-\d{2}$/;
  if (!regex.test(monthKey)) {
    return false;
  }

  const [year, month] = monthKey.split('-').map(Number);
  return year >= 1900 && year <= 2100 && month >= 1 && month <= 12;
}
