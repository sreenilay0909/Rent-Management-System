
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
  payments: Record<string, PaymentRecord>; // Key is "YYYY-MM"
}

export interface House {
  id: string;
  name: string;
  totalRoomsAllowed: number;
  rooms: Room[];
}

export interface DashboardStats {
  totalHouses: number;
  totalRooms: number;
  totalPaid: number;
  totalUnpaid: number;
}
