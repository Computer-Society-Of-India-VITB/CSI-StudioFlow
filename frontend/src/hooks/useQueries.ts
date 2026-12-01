import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { analyticsService } from '@/services/analytics';
import { approvalsService } from '@/services/approvals';
import { designsService } from '@/services/designs';
import { eventsService, type EventFilters } from '@/services/events';
import { mediaService } from '@/services/media';
import { notificationsService } from '@/services/notifications';
import { tasksService, type TaskFilters } from '@/services/tasks';
import { usersService } from '@/services/users';
import { useAuth } from './useAuth';
import type {
  AddDesignVersionInput,
  ApprovalDecisionInput,
  CreateEventInput,
  CreateMediaAssetInput,
  CreatePublicationInput,
  CreateTaskInput,
  RegisterDesignInput,
  UpdateEventInput,
  UpdateTaskInput,
  UserRole,
} from '@/types';

export const queryKeys = {
  analytics: ['analytics'] as const,
  events: (filters?: EventFilters) => ['events', filters ?? {}] as const,
  event: (id: string) => ['events', 'detail', id] as const,
  tasks: (filters?: TaskFilters) => ['tasks', filters ?? {}] as const,
  designs: (eventId?: string) => ['designs', eventId ?? 'all'] as const,
  media: ['media'] as const,
  notifications: ['notifications'] as const,
  users: ['users'] as const,
};

export function useDashboardAnalytics() {
  return useQuery({
    queryKey: queryKeys.analytics,
    queryFn: () => analyticsService.getDashboard(),
  });
}

export function useEvents(filters?: EventFilters) {
  return useQuery({
    queryKey: queryKeys.events(filters),
    queryFn: () => eventsService.list(filters),
  });
}

export function useEvent(id: string) {
  return useQuery({
    queryKey: queryKeys.event(id),
    queryFn: () => eventsService.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEventInput) => eventsService.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useUpdateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateEventInput }) => eventsService.update(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: queryKeys.event(vars.id) });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useTasks(filters?: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.tasks(filters),
    queryFn: () => tasksService.list(filters),
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksService.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => tasksService.update(id, input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useDesigns(eventId?: string) {
  return useQuery({
    queryKey: queryKeys.designs(eventId),
    queryFn: () => designsService.list(eventId),
  });
}

export function useRegisterDesign() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (input: RegisterDesignInput) => designsService.register(input, user),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['designs'] });
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useAddDesignVersion() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: ({ designId, input }: { designId: string; input: AddDesignVersionInput }) =>
      designsService.addVersion(designId, input, user),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['designs'] });
      qc.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useAddComment() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: ({ designId, body }: { designId: string; body: string }) =>
      designsService.addComment(designId, body, user),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['designs'] });
    },
  });
}

export function useApprovalDecision() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: ({ designId, input }: { designId: string; input: ApprovalDecisionInput }) =>
      approvalsService.submitDecision(designId, input, user),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['designs'] });
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: queryKeys.media });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useMediaAssets() {
  return useQuery({
    queryKey: queryKeys.media,
    queryFn: () => mediaService.listReadyAssets(),
  });
}

export function useCreateMediaAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMediaAssetInput) => mediaService.createReadyAsset(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.media });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useRecordPublication() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return useMutation({
    mutationFn: (input: CreatePublicationInput) => mediaService.recordPublication(input, user),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.media });
      qc.invalidateQueries({ queryKey: ['events'] });
      qc.invalidateQueries({ queryKey: queryKeys.analytics });
    },
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: () => notificationsService.list(),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: () => usersService.list(),
  });
}

export function useUpdateUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) => usersService.updateRole(userId, role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}

export function useToggleUserActive() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, active }: { userId: string; active: boolean }) => usersService.toggleActive(userId, active),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
}
