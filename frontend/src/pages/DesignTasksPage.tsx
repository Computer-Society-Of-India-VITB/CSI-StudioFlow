import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Columns3,
  Inbox,
  List,
  MessageSquare,
  Plus,
  Upload,
} from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { DesignUploadDialog } from '@/components/designs/DesignUploadDialog';
import { TaskFormModal } from '@/components/designs/TaskFormModal';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth, useRole } from '@/hooks/useAuth';
import { useEvents, useTasks, useUpdateTask } from '@/hooks/useQueries';
import { STATUS_CONFIG, WORKFLOW_STATUSES } from '@/lib/status';
import { cn, formatShortDate } from '@/lib/utils';
import type { DesignTask, WorkflowStatus } from '@/types';

const PRIORITY_STYLES: Record<DesignTask['priority'], string> = {
  high: 'border-status-revision/30 bg-status-revision-bg text-status-revision',
  medium: 'border-status-review/30 bg-status-review-bg text-status-review',
  low: 'border-border bg-muted text-muted-foreground',
};

export function DesignTasksPage() {
  const { user } = useAuth();
  const { canManageTasks, canUploadDesigns, isDesignTeam } = useRole();
  const { data: tasks = [], isLoading, isError, refetch } = useTasks();
  const { data: events = [] } = useEvents();
  const updateTask = useUpdateTask();

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const [statusFilter, setStatusFilter] = useState<WorkflowStatus | 'all'>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [mineOnly, setMineOnly] = useState<boolean>(isDesignTeam);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [uploadTask, setUploadTask] = useState<DesignTask | null>(null);

  const filteredTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (eventFilter !== 'all' && t.eventId !== eventFilter) return false;
        if (mineOnly && user?.id && t.assigneeId !== user.id) return false;
        return true;
      }),
    [tasks, statusFilter, eventFilter, mineOnly, user?.id]
  );

  const handleStatusChange = async (task: DesignTask, nextStatus: WorkflowStatus) => {
    if (task.status === nextStatus) return;
    try {
      await updateTask.mutateAsync({ id: task.id, input: { status: nextStatus } });
      toast.success(`Moved "${task.title}" to ${STATUS_CONFIG[nextStatus].label}`);
    } catch {
      toast.error('Could not update task status');
    }
  };

  if (isLoading) return <PageLoadingState cards={4} />;
  if (isError) return <ErrorState title="Could not load design tasks" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Design Tasks"
          description="Track creative briefs, required formats, deadlines, and revision cycles across all 6 workflow states."
          actions={
            <>
              <div className="inline-flex rounded-md border bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('board')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-all',
                    viewMode === 'board' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  Board
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium transition-all',
                    viewMode === 'list' ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
              {canManageTasks && (
                <Button onClick={() => setTaskModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Assign Task
                </Button>
              )}
            </>
          }
        />

        {/* Filter Controls */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={mineOnly ? 'default' : 'outline'}
              onClick={() => setMineOnly((v) => !v)}
            >
              Assigned to Me
            </Button>
            <Select value={eventFilter} onValueChange={setEventFilter}>
              <SelectTrigger className="h-8 w-56 text-xs">
                <SelectValue placeholder="All Events" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="text-xs">All Events</SelectItem>
                {events.map((evt) => (
                  <SelectItem key={evt.id} value={evt.id} className="text-xs">
                    {evt.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status Filter Pills (color + icon) */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
          >
            All ({tasks.length})
          </Button>
          {WORKFLOW_STATUSES.map((st) => {
            const cfg = STATUS_CONFIG[st];
            const Icon = cfg.icon;
            const count = tasks.filter((t) => t.status === st).length;
            const active = statusFilter === st;
            return (
              <Button
                key={st}
                size="sm"
                variant={active ? 'default' : 'outline'}
                onClick={() => setStatusFilter(active ? 'all' : st)}
                className="gap-1.5"
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cfg.shortLabel}</span>
                <span className="font-mono text-[11px] opacity-80">({count})</span>
              </Button>
            );
          })}
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No tasks in this state"
            description="Select another status filter or create a new design task."
            action={
              statusFilter !== 'all' ? (
                <Button variant="outline" size="sm" onClick={() => setStatusFilter('all')}>
                  Show All Tasks
                </Button>
              ) : undefined
            }
          />
        ) : viewMode === 'board' ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {WORKFLOW_STATUSES.filter((st) => statusFilter === 'all' || statusFilter === st).map((st) => {
              const cfg = STATUS_CONFIG[st];
              const Icon = cfg.icon;
              const colTasks = filteredTasks.filter((t) => t.status === st);

              return (
                <div key={st} className="w-80 shrink-0 flex flex-col gap-3 rounded-lg border bg-muted/35 p-3">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={cn('flex h-6 w-6 items-center justify-center rounded-md border', cfg.badgeClass)}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="font-display text-sm font-semibold">{cfg.label}</span>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{colTasks.length}</span>
                  </div>

                  <div className="space-y-3 flex-1">
                    {colTasks.length === 0 ? (
                      <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border/80 bg-card/40 p-6 text-center">
                        <Inbox className="h-5 w-5 text-muted-foreground" />
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium text-foreground">No {cfg.shortLabel} tasks</p>
                          <p className="text-[11px] text-muted-foreground">Items moved here appear automatically.</p>
                        </div>
                        {canManageTasks && st === 'draft' && (
                          <Button size="sm" variant="outline" className="mt-1 h-7 text-xs" onClick={() => setTaskModalOpen(true)}>
                            <Plus className="h-3 w-3" />
                            New Task
                          </Button>
                        )}
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          canUpload={canUploadDesigns}
                          canChangeStatus={canUploadDesigns || canManageTasks}
                          onStatusChange={handleStatusChange}
                          onUpload={() => setUploadTask(task)}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskListRow
                key={task.id}
                task={task}
                canUpload={canUploadDesigns}
                canChangeStatus={canUploadDesigns || canManageTasks}
                onStatusChange={handleStatusChange}
                onUpload={() => setUploadTask(task)}
              />
            ))}
          </div>
        )}

        <TaskFormModal open={taskModalOpen} onOpenChange={setTaskModalOpen} />
        <DesignUploadDialog open={Boolean(uploadTask)} onOpenChange={(v) => !v && setUploadTask(null)} task={uploadTask} />
      </div>
    </PageTransition>
  );
}

function TaskCard({
  task,
  canUpload,
  canChangeStatus,
  onStatusChange,
  onUpload,
}: {
  task: DesignTask;
  canUpload: boolean;
  canChangeStatus: boolean;
  onStatusChange: (task: DesignTask, status: WorkflowStatus) => void;
  onUpload: () => void;
}) {
  return (
    <motion.div layout transition={{ duration: 0.2 }}>
      <Card className="p-3.5 space-y-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/events/${task.eventId}`} className="text-[11px] font-medium text-muted-foreground hover:text-primary hover:underline truncate">
            {task.eventTitle}
          </Link>
          <Badge variant="outline" className={cn('text-[10px] capitalize shrink-0', PRIORITY_STYLES[task.priority])}>
            {task.priority}
          </Badge>
        </div>

        <div className="space-y-1">
          <h3 className="font-display text-sm font-semibold leading-snug">{task.title}</h3>
          <p className="text-xs text-muted-foreground line-clamp-1">{task.description}</p>
        </div>

        <div className="flex flex-wrap gap-1">
          {task.requiredFormats.map((fmt) => (
            <span key={fmt} className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {fmt}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t">
          <span className="truncate pr-2">{task.assigneeName}</span>
          <span className="inline-flex items-center gap-1 font-mono shrink-0">
            <Clock className="h-3 w-3" />
            {formatShortDate(task.deadline)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {canChangeStatus ? (
            <Select value={task.status} onValueChange={(v) => onStatusChange(task, v as WorkflowStatus)}>
              <SelectTrigger className="h-7 text-xs flex-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKFLOW_STATUSES.map((st) => (
                  <SelectItem key={st} value={st} className="text-xs">
                    {STATUS_CONFIG[st].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <StatusBadge status={task.status} compact />
          )}

          {canUpload && (
            <Button size="sm" variant="outline" className="h-7 px-2 text-xs shrink-0" onClick={onUpload}>
              <Upload className="h-3 w-3" />
              {task.versionsCount > 0 ? `v${task.versionsCount + 1}` : 'Upload'}
            </Button>
          )}
        </div>

        {(task.versionsCount > 0 || task.commentsCount > 0) && (
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="font-mono">{task.versionsCount} version(s)</span>
            <Link to="/approvals" className="inline-flex items-center gap-1 hover:text-primary">
              <MessageSquare className="h-3 w-3" />
              {task.commentsCount} feedback
            </Link>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

function TaskListRow({
  task,
  canUpload,
  canChangeStatus,
  onStatusChange,
  onUpload,
}: {
  task: DesignTask;
  canUpload: boolean;
  canChangeStatus: boolean;
  onStatusChange: (task: DesignTask, status: WorkflowStatus) => void;
  onUpload: () => void;
}) {
  return (
    <Card className="p-4 transition-colors hover:border-primary/40">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={task.status} />
            <Badge variant="outline" className={cn('text-[10px] capitalize', PRIORITY_STYLES[task.priority])}>
              {task.priority}
            </Badge>
            <Link to={`/events/${task.eventId}`} className="text-xs font-medium text-primary hover:underline">
              {task.eventTitle}
            </Link>
          </div>
          <h3 className="font-display text-base font-semibold">{task.title}</h3>
          <p className="text-sm text-muted-foreground">{task.description}</p>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground pt-1">
            <span>Assignee: <strong className="font-medium text-foreground">{task.assigneeName}</strong></span>
            <span>·</span>
            <span className="font-mono">Due {formatShortDate(task.deadline)}</span>
            <span>·</span>
            <span className="font-mono">{task.requiredFormats.join(' / ')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canChangeStatus && (
            <Select value={task.status} onValueChange={(v) => onStatusChange(task, v as WorkflowStatus)}>
              <SelectTrigger className="w-44 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKFLOW_STATUSES.map((st) => (
                  <SelectItem key={st} value={st} className="text-xs">
                    {STATUS_CONFIG[st].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {canUpload && (
            <Button size="sm" variant="outline" onClick={onUpload}>
              <Upload className="h-3.5 w-3.5" />
              {task.versionsCount > 0 ? `Upload v${task.versionsCount + 1}` : 'Submit Design'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
