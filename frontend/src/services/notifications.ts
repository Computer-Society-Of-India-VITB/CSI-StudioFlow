import { apiRequest } from '@/lib/apiClient';
import { MOCK_NOTIFICATIONS } from './mockData';
import type { StudioNotification } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/notifications` endpoint is live.
 */
export const USE_MOCK = false;

const mockNotificationsStore: StudioNotification[] = [...MOCK_NOTIFICATIONS];

export const notificationsService = {
  async list(): Promise<StudioNotification[]> {
    if (USE_MOCK) {
      return [...mockNotificationsStore];
    }
    return apiRequest<StudioNotification[]>('/api/notifications');
  },

  async markAsRead(id: string): Promise<void> {
    if (USE_MOCK) {
      const idx = mockNotificationsStore.findIndex((n) => n.id === id);
      if (idx !== -1) {
        mockNotificationsStore[idx] = { ...mockNotificationsStore[idx], read: true };
      }
      return;
    }
    await apiRequest<void>(`/api/notifications/${id}`, {
      method: 'PATCH',
      body: { read: true },
    });
  },

  async markAllAsRead(): Promise<void> {
    if (USE_MOCK) {
      for (let i = 0; i < mockNotificationsStore.length; i++) {
        mockNotificationsStore[i] = { ...mockNotificationsStore[i], read: true };
      }
      return;
    }
    await apiRequest<void>('/api/notifications/read-all', { method: 'POST' });
  },
};
