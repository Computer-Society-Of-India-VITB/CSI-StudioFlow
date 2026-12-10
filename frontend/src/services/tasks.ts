import { apiRequest } from '@/lib/apiClient';
import { MOCK_EVENTS, MOCK_TASKS, MOCK_USERS } from './mockData';
import type { CreateTaskInput, DesignTask, UpdateTaskInput, WorkflowStatus } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/tasks` endpoints are live.
 */
export const USE_MOCK = false;

export interface TaskFilters {
  status?: WorkflowStatus | 'all';
  eventId?: string;
  assigneeId?: string;
}

const mockTasksStore: DesignTask[] = [...MOCK_TASKS];

export const tasksService = {
  async list(filters?: TaskFilters): Promise<DesignTask[]> {
    if (USE_MOCK) {
      return mockTasksStore.filter((task) => {
        if (filters?.status && filters.status !== 'all' && task.status !== filters.status) return false;
        if (filters?.eventId && task.eventId !== filters.eventId) return false;
        if (filters?.assigneeId && task.assigneeId !== filters.assigneeId) return false;
        return true;
      });
    }
    return apiRequest<DesignTask[]>('/api/tasks', {
      query: {
        status: filters?.status !== 'all' ? filters?.status : undefined,
        eventId: filters?.eventId,
        assigneeId: filters?.assigneeId,
      },
    });
  },

  async create(input: CreateTaskInput): Promise<DesignTask> {
    if (USE_MOCK) {
      const event = MOCK_EVENTS.find((e) => e.id === input.eventId);
      const assignee = MOCK_USERS.find((u) => u.id === input.assigneeId);
      const created: DesignTask = {
        id: `tsk_${Date.now()}`,
        eventId: input.eventId,
        eventTitle: event?.title ?? 'CSI Event',
        title: input.title,
        description: input.description,
        requiredFormats: input.requiredFormats,
        status: 'draft',
        priority: input.priority,
        deadline: input.deadline,
        assigneeId: input.assigneeId,
        assigneeName: assignee?.name ?? 'Unassigned',
        versionsCount: 0,
        commentsCount: 0,
        updatedAt: new Date().toISOString(),
      };
      mockTasksStore.unshift(created);
      return created;
    }
    return apiRequest<DesignTask>('/api/tasks', {
      method: 'POST',
      body: input,
    });
  },

  async update(id: string, input: UpdateTaskInput): Promise<DesignTask> {
    if (USE_MOCK) {
      const idx = mockTasksStore.findIndex((t) => t.id === id);
      if (idx === -1) throw new Error('Task not found');
      const assignee = input.assigneeId ? MOCK_USERS.find((u) => u.id === input.assigneeId) : undefined;
      mockTasksStore[idx] = {
        ...mockTasksStore[idx],
        ...input,
        assigneeName: assignee?.name ?? mockTasksStore[idx].assigneeName,
        updatedAt: new Date().toISOString(),
      };
      return mockTasksStore[idx];
    }
    return apiRequest<DesignTask>(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: input,
    });
  },
};
