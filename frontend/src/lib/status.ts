import {
  CheckCircle2,
  Clapperboard,
  Eye,
  FileEdit,
  Megaphone,
  Paintbrush,
  Presentation,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  Users,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { EventCategory, PlatformTag, UserRole, WorkflowStatus } from '@/types';

export interface StatusConfig {
  value: WorkflowStatus;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  badgeClass: string;
  dotClass: string;
  calendarClass: string;
}

export const WORKFLOW_STATUSES: WorkflowStatus[] = [
  'draft',
  'in_progress',
  'ready_for_review',
  'revision_required',
  'approved',
  'published',
];

export const STATUS_CONFIG: Record<WorkflowStatus, StatusConfig> = {
  draft: {
    value: 'draft',
    label: 'Draft',
    shortLabel: 'Draft',
    icon: FileEdit,
    badgeClass: 'bg-status-draft-bg text-status-draft border-status-draft/25',
    dotClass: 'bg-status-draft',
    calendarClass: 'bg-status-draft-bg text-status-draft border-l-2 border-l-status-draft',
  },
  in_progress: {
    value: 'in_progress',
    label: 'In Progress',
    shortLabel: 'In Progress',
    icon: Paintbrush,
    badgeClass: 'bg-status-progress-bg text-status-progress border-status-progress/25',
    dotClass: 'bg-status-progress',
    calendarClass: 'bg-status-progress-bg text-status-progress border-l-2 border-l-status-progress',
  },
  ready_for_review: {
    value: 'ready_for_review',
    label: 'Ready for Review',
    shortLabel: 'In Review',
    icon: Eye,
    badgeClass: 'bg-status-review-bg text-status-review border-status-review/30',
    dotClass: 'bg-status-review',
    calendarClass: 'bg-status-review-bg text-status-review border-l-2 border-l-status-review',
  },
  revision_required: {
    value: 'revision_required',
    label: 'Revision Required',
    shortLabel: 'Revision',
    icon: RotateCcw,
    badgeClass: 'bg-status-revision-bg text-status-revision border-status-revision/30',
    dotClass: 'bg-status-revision',
    calendarClass: 'bg-status-revision-bg text-status-revision border-l-2 border-l-status-revision',
  },
  approved: {
    value: 'approved',
    label: 'Approved',
    shortLabel: 'Approved',
    icon: CheckCircle2,
    badgeClass: 'bg-status-approved-bg text-status-approved border-status-approved/30',
    dotClass: 'bg-status-approved',
    calendarClass: 'bg-status-approved-bg text-status-approved border-l-2 border-l-status-approved',
  },
  published: {
    value: 'published',
    label: 'Published',
    shortLabel: 'Published',
    icon: Send,
    badgeClass: 'bg-status-published-bg text-status-published border-status-published/30',
    dotClass: 'bg-status-published',
    calendarClass: 'bg-status-published-bg text-status-published border-l-2 border-l-status-published',
  },
};

export interface CategoryConfig {
  value: EventCategory;
  label: string;
  icon: LucideIcon;
  badgeClass: string;
}

export const CATEGORY_CONFIG: Record<EventCategory, CategoryConfig> = {
  workshop: {
    value: 'workshop',
    label: 'Workshop',
    icon: Wrench,
    badgeClass: 'border-sky-500/30 bg-sky-500/12 text-sky-700 dark:bg-sky-500/18 dark:text-sky-300',
  },
  hackathon: {
    value: 'hackathon',
    label: 'Hackathon',
    icon: Terminal,
    badgeClass: 'border-violet-500/30 bg-violet-500/12 text-violet-700 dark:bg-violet-500/18 dark:text-violet-300',
  },
  seminar: {
    value: 'seminar',
    label: 'Seminar',
    icon: Presentation,
    badgeClass: 'border-indigo-500/30 bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/18 dark:text-indigo-300',
  },
  announcement: {
    value: 'announcement',
    label: 'Announcement',
    icon: Megaphone,
    badgeClass: 'border-amber-500/30 bg-amber-500/12 text-amber-800 dark:bg-amber-500/18 dark:text-amber-300',
  },
  campaign: {
    value: 'campaign',
    label: 'Campaign',
    icon: Sparkles,
    badgeClass: 'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:bg-rose-500/18 dark:text-rose-300',
  },
  entertainment: {
    value: 'entertainment',
    label: 'Entertainment',
    icon: Clapperboard,
    badgeClass: 'border-fuchsia-500/30 bg-fuchsia-500/12 text-fuchsia-700 dark:bg-fuchsia-500/18 dark:text-fuchsia-300',
  },
  community: {
    value: 'community',
    label: 'Community',
    icon: Users,
    badgeClass: 'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300',
  },
};

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Admin',
  design_team: 'Design Team',
  media_team: 'Media Team',
  reviewer: 'Management / Reviewer',
};

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  workshop: 'Workshop',
  hackathon: 'Hackathon',
  seminar: 'Seminar',
  announcement: 'Announcement',
  campaign: 'Campaign',
  entertainment: 'Entertainment',
  community: 'Community',
};

export const PLATFORM_LABELS: Record<PlatformTag, string> = {
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  x: 'X (Twitter)',
  youtube: 'YouTube',
  discord: 'Discord',
  website: 'Website',
};
