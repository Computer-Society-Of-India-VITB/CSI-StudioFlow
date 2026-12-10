import { apiRequest } from '@/lib/apiClient';
import { MOCK_EVENTS, MOCK_MEDIA_ASSETS } from './mockData';
import type { CreateMediaAssetInput, CreatePublicationInput, MediaAsset, PublicationRecord, User } from '@/types';

/**
 * Toggle to `false` when the Hono backend `/api/publications` and media-ready queries are live.
 */
export const USE_MOCK = false;

const mockMediaStore: MediaAsset[] = [...MOCK_MEDIA_ASSETS];

export const mediaService = {
  async listReadyAssets(): Promise<MediaAsset[]> {
    if (USE_MOCK) {
      return [...mockMediaStore];
    }
    return apiRequest<MediaAsset[]>('/api/designs', {
      query: { readyForMedia: true },
    });
  },

  async createReadyAsset(input: CreateMediaAssetInput): Promise<MediaAsset> {
    if (USE_MOCK) {
      const evt = MOCK_EVENTS.find((e) => e.id === input.eventId);
      const created: MediaAsset = {
        id: `med_${Date.now()}`,
        designId: `des_${Date.now()}`,
        eventId: input.eventId,
        eventTitle: evt?.title ?? 'CSI Event',
        eventDate: evt?.startDate ?? new Date().toISOString(),
        title: input.title,
        format: input.format,
        previewUrl: input.previewUrl || mockMediaStore[0]?.previewUrl || '',
        downloadUrl: input.downloadUrl,
        caption: input.caption,
        platformTags: input.platformTags,
        publishStatus: 'ready',
        publications: [],
      };
      mockMediaStore.unshift(created);
      return created;
    }
    return apiRequest<MediaAsset>('/api/designs', {
      method: 'POST',
      body: { ...input, readyForMedia: true },
    });
  },

  async recordPublication(input: CreatePublicationInput, actor?: User | null): Promise<PublicationRecord> {
    if (USE_MOCK) {
      const idx = mockMediaStore.findIndex((m) => m.id === input.assetId);
      if (idx === -1) throw new Error('Media asset not found');
      const record: PublicationRecord = {
        id: `pub_${Date.now()}`,
        assetId: input.assetId,
        eventId: input.eventId,
        platform: input.platform,
        postUrl: input.postUrl,
        publishedAt: input.publishedAt,
        publishedByName: actor?.name ?? 'Kabir Sharma',
        notes: input.notes,
      };
      mockMediaStore[idx] = {
        ...mockMediaStore[idx],
        publishStatus: 'published',
        publications: [record, ...mockMediaStore[idx].publications],
      };
      return record;
    }

    return apiRequest<PublicationRecord>('/api/publications', {
      method: 'POST',
      body: input,
    });
  },
};
