export type UserRole = 'admin' | 'design_team' | 'media_team' | 'reviewer';

export type WorkflowStatus =
  | 'draft'
  | 'in_progress'
  | 'ready_for_review'
  | 'revision_required'
  | 'approved'
  | 'published';

export type EventCategory =
  | 'workshop'
  | 'hackathon'
  | 'seminar'
  | 'announcement'
  | 'campaign'
  | 'entertainment'
  | 'community';

export type PlatformTag = 'instagram' | 'linkedin' | 'x' | 'youtube' | 'discord' | 'website';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  title?: string;
  active: boolean;
  joinedAt: string;
}

export interface EventChecklistItem {
  id: string;
  label: string;
  status: WorkflowStatus;
  taskId?: string;
}

export interface StudioEvent {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  status: WorkflowStatus;
  startDate: string; // ISO string
  endDate: string; // ISO string
  contentDeadline: string; // ISO string
  venue?: string;
  assignedMemberIds: string[];
  assignedMembers: Pick<User, 'id' | 'name' | 'avatarUrl' | 'role'>[];
  designRequirements: string[];
  progressPercent: number; // Backend-provided
  readinessChecklist: EventChecklistItem[]; // Backend-provided
  isReadyForMedia: boolean; // Backend-provided
  relatedFilesCount: number;
  updatedAt: string;
}

export interface CreateEventInput {
  title: string;
  description: string;
  category: EventCategory;
  startDate: string;
  endDate: string;
  contentDeadline: string;
  venue?: string;
  designRequirements: string[];
  assignedMemberIds: string[];
}

export type UpdateEventInput = Partial<CreateEventInput> & {
  status?: WorkflowStatus;
};

export interface DesignTask {
  id: string;
  eventId: string;
  eventTitle: string;
  title: string;
  description: string;
  requiredFormats: string[];
  status: WorkflowStatus;
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  assigneeId: string;
  assigneeName: string;
  assigneeAvatarUrl?: string;
  latestDesignId?: string;
  versionsCount: number;
  commentsCount: number;
  updatedAt: string;
}

export interface CreateTaskInput {
  eventId: string;
  title: string;
  description: string;
  requiredFormats: string[];
  priority: 'low' | 'medium' | 'high';
  deadline: string;
  assigneeId: string;
}

export interface UpdateTaskInput {
  status?: WorkflowStatus;
  assigneeId?: string;
  priority?: 'low' | 'medium' | 'high';
  deadline?: string;
  title?: string;
  description?: string;
}

export interface DesignVersion {
  id: string;
  designId: string;
  versionNumber: number;
  fileName: string;
  fileUrl: string;
  previewUrl: string;
  driveFileId?: string;
  notes: string;
  uploadedById: string;
  uploadedByName: string;
  createdAt: string;
}

export interface ReviewComment {
  id: string;
  designId: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorAvatarUrl?: string;
  body: string;
  createdAt: string;
}

export interface DesignSubmission {
  id: string;
  taskId: string;
  taskTitle: string;
  eventId: string;
  eventTitle: string;
  title: string;
  format: string;
  status: WorkflowStatus;
  currentVersion: number;
  previewUrl: string;
  driveFileUrl?: string;
  submittedById: string;
  submittedByName: string;
  caption?: string;
  platformTags: PlatformTag[];
  versions: DesignVersion[];
  comments: ReviewComment[];
  updatedAt: string;
}

export interface RegisterDesignInput {
  taskId: string;
  title: string;
  format: string;
  fileName: string;
  previewUrl?: string;
  driveFileId?: string;
  notes: string;
  caption?: string;
  platformTags: PlatformTag[];
}

export interface AddDesignVersionInput {
  fileName: string;
  previewUrl?: string;
  driveFileId?: string;
  notes: string;
}

export interface ApprovalDecisionInput {
  decision: 'approve' | 'request_changes';
  comment?: string;
}

export interface MediaAsset {
  id: string;
  designId: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  title: string;
  format: string;
  previewUrl: string;
  downloadUrl: string;
  caption: string;
  platformTags: PlatformTag[];
  publishStatus: 'ready' | 'published';
  publications: PublicationRecord[];
}

export interface CreateMediaAssetInput {
  eventId: string;
  title: string;
  format: string;
  downloadUrl: string;
  previewUrl?: string;
  caption: string;
  platformTags: PlatformTag[];
}

export interface PublicationRecord {
  id: string;
  assetId: string;
  eventId: string;
  platform: PlatformTag;
  postUrl: string;
  publishedAt: string;
  publishedByName: string;
  notes?: string;
}

export interface CreatePublicationInput {
  assetId: string;
  eventId: string;
  platform: PlatformTag;
  postUrl: string;
  publishedAt: string;
  notes?: string;
}

export type NotificationType =
  | 'task_assigned'
  | 'deadline_approaching'
  | 'submitted_for_review'
  | 'revision_requested'
  | 'approved'
  | 'ready_for_media'
  | 'published';

export interface StudioNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  linkTo?: string;
  actorName?: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetTitle: string;
  targetLink: string;
  status?: WorkflowStatus;
  createdAt: string;
}

export interface DashboardAnalytics {
  totalEvents: number;
  pendingDesigns: number;
  pendingApprovals: number;
  readyForMedia: number;
  upcomingDeadlinesCount: number;
  publishedThisMonth: number;
  upcomingDeadlines: {
    id: string;
    title: string;
    eventTitle: string;
    deadline: string;
    status: WorkflowStatus;
    linkTo: string;
  }[];
  recentActivity: ActivityItem[];
}
