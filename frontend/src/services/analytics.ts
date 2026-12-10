import { apiRequest } from '@/lib/apiClient';
import { MOCK_ANALYTICS } from './mockData';
import type { DashboardAnalytics } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/analytics` endpoint is live.
 */
export const USE_MOCK = false;

export const analyticsService = {
  async getDashboard(): Promise<DashboardAnalytics> {
    if (USE_MOCK) {
      return MOCK_ANALYTICS;
    }
    return apiRequest<DashboardAnalytics>('/api/analytics');
  },
};
