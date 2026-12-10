import { apiRequest } from '@/lib/apiClient';
import { MOCK_DESIGNS, MOCK_TASKS } from './mockData';
import type {
  AddDesignVersionInput,
  DesignSubmission,
  DesignVersion,
  RegisterDesignInput,
  ReviewComment,
  User,
} from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/designs` and `/api/comments` endpoints are live.
 */
export const USE_MOCK = false;

export const mockDesignsStore: DesignSubmission[] = [...MOCK_DESIGNS];

export const designsService = {
  async list(eventId?: string): Promise<DesignSubmission[]> {
    if (USE_MOCK) {
      return eventId ? mockDesignsStore.filter((d) => d.eventId === eventId) : [...mockDesignsStore];
    }
    return apiRequest<DesignSubmission[]>('/api/designs', {
      query: { eventId },
    });
  },

  async register(input: RegisterDesignInput, actor?: User | null): Promise<DesignSubmission> {
    if (USE_MOCK) {
      const task = MOCK_TASKS.find((t) => t.id === input.taskId);
      const designId = `des_${Date.now()}`;
      const now = new Date().toISOString();
      const preview =
        input.previewUrl ||
        mockDesignsStore[0]?.previewUrl ||
        '';
      const version: DesignVersion = {
        id: `ver_${Date.now()}`,
        designId,
        versionNumber: 1,
        fileName: input.fileName,
        fileUrl: '#',
        previewUrl: preview,
        driveFileId: input.driveFileId,
        notes: input.notes,
        uploadedById: actor?.id ?? 'usr_2',
        uploadedByName: actor?.name ?? 'Diya Nair',
        createdAt: now,
      };
      const created: DesignSubmission = {
        id: designId,
        taskId: input.taskId,
        taskTitle: task?.title ?? input.title,
        eventId: task?.eventId ?? 'evt_1',
        eventTitle: task?.eventTitle ?? 'CSI Event',
        title: input.title,
        format: input.format,
        status: 'ready_for_review',
        currentVersion: 1,
        previewUrl: preview,
        submittedById: actor?.id ?? 'usr_2',
        submittedByName: actor?.name ?? 'Diya Nair',
        caption: input.caption,
        platformTags: input.platformTags,
        versions: [version],
        comments: [],
        updatedAt: now,
      };
      mockDesignsStore.unshift(created);
      return created;
    }
    return apiRequest<DesignSubmission>('/api/designs', {
      method: 'POST',
      body: input,
    });
  },

  async getVersions(designId: string): Promise<DesignVersion[]> {
    if (USE_MOCK) {
      const design = mockDesignsStore.find((d) => d.id === designId);
      return design?.versions ?? [];
    }
    return apiRequest<DesignVersion[]>(`/api/designs/${designId}/versions`);
  },

  async addVersion(designId: string, input: AddDesignVersionInput, actor?: User | null): Promise<DesignVersion> {
    if (USE_MOCK) {
      const idx = mockDesignsStore.findIndex((d) => d.id === designId);
      if (idx === -1) throw new Error('Design not found');
      const design = mockDesignsStore[idx];
      const nextNum = design.currentVersion + 1;
      const version: DesignVersion = {
        id: `ver_${Date.now()}`,
        designId,
        versionNumber: nextNum,
        fileName: input.fileName,
        fileUrl: '#',
        previewUrl: input.previewUrl ?? design.previewUrl,
        driveFileId: input.driveFileId,
        notes: input.notes,
        uploadedById: actor?.id ?? 'usr_2',
        uploadedByName: actor?.name ?? 'Diya Nair',
        createdAt: new Date().toISOString(),
      };
      mockDesignsStore[idx] = {
        ...design,
        currentVersion: nextNum,
        status: 'ready_for_review',
        versions: [...design.versions, version],
        updatedAt: version.createdAt,
      };
      return version;
    }
    return apiRequest<DesignVersion>(`/api/designs/${designId}/versions`, {
      method: 'POST',
      body: input,
    });
  },

  async addComment(designId: string, body: string, actor?: User | null): Promise<ReviewComment> {
    if (USE_MOCK) {
      const idx = mockDesignsStore.findIndex((d) => d.id === designId);
      if (idx === -1) throw new Error('Design not found');
      const comment: ReviewComment = {
        id: `cmt_${Date.now()}`,
        designId,
        authorId: actor?.id ?? 'usr_4',
        authorName: actor?.name ?? 'Ananya Verma',
        authorRole: actor?.role ?? 'reviewer',
        body,
        createdAt: new Date().toISOString(),
      };
      mockDesignsStore[idx] = {
        ...mockDesignsStore[idx],
        comments: [...mockDesignsStore[idx].comments, comment],
        updatedAt: comment.createdAt,
      };
      return comment;
    }
    return apiRequest<ReviewComment>('/api/comments', {
      method: 'POST',
      body: { designId, body },
    });
  },
};
