import { apiRequest } from '@/lib/apiClient';
import { mockDesignsStore } from './designs';
import type { ApprovalDecisionInput, DesignSubmission, User } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/approvals/:id` endpoint is live.
 */
export const USE_MOCK = false;

export const approvalsService = {
  async submitDecision(
    designId: string,
    input: ApprovalDecisionInput,
    actor?: User | null
  ): Promise<DesignSubmission> {
    if (USE_MOCK) {
      const idx = mockDesignsStore.findIndex((d) => d.id === designId);
      if (idx === -1) throw new Error('Submission not found');

      const nextStatus =
        input.decision === 'approve' ? 'approved' : 'revision_required';

      const now = new Date().toISOString();

      const comments = input.comment?.trim()
        ? [
            ...mockDesignsStore[idx].comments,
            {
              id: `cmt_${Date.now()}`,
              designId,
              authorId: actor?.id ?? 'usr_4',
              authorName: actor?.name ?? 'Ananya Verma',
              authorRole: actor?.role ?? 'reviewer',
              body: input.comment.trim(),
              createdAt: now,
            },
          ]
        : mockDesignsStore[idx].comments;

      mockDesignsStore[idx] = {
        ...mockDesignsStore[idx],
        status: nextStatus,
        comments,
        updatedAt: now,
      };

      return mockDesignsStore[idx];
    }

    return apiRequest<DesignSubmission>(`/api/approvals/${designId}`, {
      method: 'POST',
      body: input,
    });
  },
};