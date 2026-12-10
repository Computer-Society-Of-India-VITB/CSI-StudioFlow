import { apiRequest } from '@/lib/apiClient';
import { MOCK_EVENTS, MOCK_USERS } from './mockData';
import type { CreateEventInput, EventCategory, StudioEvent, UpdateEventInput, WorkflowStatus } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/events` endpoints are live.
 */
export const USE_MOCK = false;

export interface EventFilters {
  status?: WorkflowStatus | 'all';
  category?: EventCategory | 'all';
  from?: string;
  to?: string;
  search?: string;
}

const mockEventsStore: StudioEvent[] = [...MOCK_EVENTS];

export const eventsService = {
  async list(filters?: EventFilters): Promise<StudioEvent[]> {
    if (USE_MOCK) {
      return mockEventsStore.filter((evt) => {
        if (filters?.status && filters.status !== 'all' && evt.status !== filters.status) return false;
        if (filters?.category && filters.category !== 'all' && evt.category !== filters.category) return false;
        if (filters?.from && evt.startDate < filters.from) return false;
        if (filters?.to && evt.startDate > filters.to) return false;
        if (filters?.search) {
          const q = filters.search.toLowerCase();
          const hit =
            evt.title.toLowerCase().includes(q) ||
            evt.description.toLowerCase().includes(q) ||
            (evt.venue?.toLowerCase().includes(q) ?? false);
          if (!hit) return false;
        }
        return true;
      });
    }
    return apiRequest<StudioEvent[]>('/api/events', {
      query: {
        status: filters?.status !== 'all' ? filters?.status : undefined,
        category: filters?.category !== 'all' ? filters?.category : undefined,
        from: filters?.from,
        to: filters?.to,
        search: filters?.search,
      },
    });
  },

  async getById(id: string): Promise<StudioEvent> {
    if (USE_MOCK) {
      const found = mockEventsStore.find((evt) => evt.id === id);
      if (!found) throw new Error('Event not found');
      return found;
    }
    return apiRequest<StudioEvent>(`/api/events/${id}`);
  },

  async create(input: CreateEventInput): Promise<StudioEvent> {
    if (USE_MOCK) {
      const members = MOCK_USERS.filter((u) => input.assignedMemberIds.includes(u.id)).map((u) => ({
        id: u.id,
        name: u.name,
        avatarUrl: u.avatarUrl,
        role: u.role,
      }));
      const created: StudioEvent = {
        id: `evt_${Date.now()}`,
        ...input,
        status: 'draft',
        assignedMembers: members,
        progressPercent: 0,
        readinessChecklist: input.designRequirements.map((req, idx) => ({
          id: `chk_${Date.now()}_${idx}`,
          label: req,
          status: 'draft',
        })),
        isReadyForMedia: false,
        relatedFilesCount: 0,
        updatedAt: new Date().toISOString(),
      };
      mockEventsStore.unshift(created);
      return created;
    }
    return apiRequest<StudioEvent>('/api/events', {
      method: 'POST',
      body: input,
    });
  },

  async update(id: string, input: UpdateEventInput): Promise<StudioEvent> {
    if (USE_MOCK) {
      const idx = mockEventsStore.findIndex((evt) => evt.id === id);
      if (idx === -1) throw new Error('Event not found');
      const existing = mockEventsStore[idx];
      const members = input.assignedMemberIds
        ? MOCK_USERS.filter((u) => input.assignedMemberIds?.includes(u.id)).map((u) => ({
            id: u.id,
            name: u.name,
            avatarUrl: u.avatarUrl,
            role: u.role,
          }))
        : existing.assignedMembers;
      const updated: StudioEvent = {
        ...existing,
        ...input,
        assignedMembers: members,
        updatedAt: new Date().toISOString(),
      };
      mockEventsStore[idx] = updated;
      return updated;
    }
    return apiRequest<StudioEvent>(`/api/events/${id}`, {
      method: 'PATCH',
      body: input,
    });
  },
};
