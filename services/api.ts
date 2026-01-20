import { House, Room, PaymentRecord } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api';

interface CreateHouseDto {
  name: string;
  totalRoomsAllowed: number;
}

interface CreateRoomDto {
  name: string;
  rentAmount: number;
  tenantPhone: string;
  startDate: string;
  notes?: string;
}

interface PaymentUpdateDto {
  monthKey: string;
  status: string;
  method?: string;
  paymentDate?: string;
  balanceAmount?: number;  // Amount still owed
  paidAmount?: number;      // Amount actually paid
}

class ApiClient {
  private getUserId(): string | null {
    return localStorage.getItem('smartrent_user_id');
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const userId = this.getUserId();
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(userId && { 'x-user-id': userId }),
          ...options?.headers,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      // Handle 204 No Content
      if (response.status === 204) {
        return undefined as T;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Network error occurred');
    }
  }

  // Houses
  async getHouses(): Promise<House[]> {
    return this.request<House[]>('/houses');
  }

  async createHouse(data: CreateHouseDto): Promise<House> {
    return this.request<House>('/houses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateHouse(id: string, data: CreateHouseDto): Promise<House> {
    return this.request<House>(`/houses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteHouse(id: string): Promise<void> {
    return this.request<void>(`/houses/${id}`, {
      method: 'DELETE',
    });
  }

  // Rooms
  async addRoom(houseId: string, data: CreateRoomDto): Promise<House> {
    return this.request<House>(`/houses/${houseId}/rooms`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRoom(houseId: string, roomId: string, data: CreateRoomDto): Promise<House> {
    return this.request<House>(`/houses/${houseId}/rooms/${roomId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updatePayment(houseId: string, roomId: string, data: PaymentUpdateDto): Promise<House> {
    return this.request<House>(`/houses/${houseId}/rooms/${roomId}/payment`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateRoomNotes(houseId: string, roomId: string, notes: string): Promise<House> {
    return this.request<House>(`/houses/${houseId}/rooms/${roomId}/notes`, {
      method: 'PUT',
      body: JSON.stringify({ notes }),
    });
  }

  async deleteRoom(houseId: string, roomId: string): Promise<void> {
    return this.request<void>(`/houses/${houseId}/rooms/${roomId}`, {
      method: 'DELETE',
    });
  }

  // Migration
  async migrateData(houses: House[]): Promise<{ success: boolean; count: number }> {
    // For migration, we'll create each house individually
    let count = 0;
    for (const house of houses) {
      try {
        await this.createHouse({
          name: house.name,
          totalRoomsAllowed: house.totalRoomsAllowed,
        });
        count++;
      } catch (error) {
        console.error('Failed to migrate house:', house.name, error);
      }
    }
    return { success: count > 0, count };
  }
}

export const apiClient = new ApiClient();
