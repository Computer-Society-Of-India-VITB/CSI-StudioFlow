import { apiRequest } from '@/lib/apiClient';
import { MOCK_USERS } from './mockData';
import type { User, UserRole } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/users` endpoints are live.
 */
export const USE_MOCK = false;

const mockUsersStore: User[] = [...MOCK_USERS];

export const usersService = {
  async list(): Promise<User[]> {
    if (USE_MOCK) {
      return [...mockUsersStore];
    }
    return apiRequest<User[]>('/api/users');
  },

  async updateRole(userId: string, role: UserRole): Promise<User> {
    if (USE_MOCK) {
      const idx = mockUsersStore.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('User not found');
      mockUsersStore[idx] = { ...mockUsersStore[idx], role };
      return mockUsersStore[idx];
    }
    return apiRequest<User>(`/api/users/${userId}`, {
      method: 'PATCH',
      body: { role },
    });
  },

  async toggleActive(userId: string, active: boolean): Promise<User> {
    if (USE_MOCK) {
      const idx = mockUsersStore.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('User not found');
      mockUsersStore[idx] = { ...mockUsersStore[idx], active };
      return mockUsersStore[idx];
    }
    return apiRequest<User>(`/api/users/${userId}`, {
      method: 'PATCH',
      body: { active },
    });
  },
};
