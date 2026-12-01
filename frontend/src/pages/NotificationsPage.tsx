import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  Eye,
  Palette,
  RotateCcw,
  Send,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { toast } from 'sonner';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from '@/hooks/useQueries';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { NotificationType } from '@/types';

const NOTIFICATION_META: Record<NotificationType, { icon: LucideIcon; label: string; tone: string }> = {
  task_assigned: { icon: Palette, label: 'Task Assigned', tone: 'bg-status-progress-bg text-status-progress' },
  deadline_approaching: { icon: Clock, label: 'Deadline', tone: 'bg-status-review-bg text-status-review' },
  submitted_for_review: { icon: Eye, label: 'In Review', tone: 'bg-status-review-bg text-status-review' },
  revision_requested: { icon: RotateCcw, label: 'Revision', tone: 'bg-status-revision-bg text-status-revision' },
  approved: { icon: CheckCircle2, label: 'Approved', tone: 'bg-status-approved-bg text-status-approved' },
  ready_for_media: { icon: ShieldCheck, label: 'Ready for Media', tone: 'bg-primary-subtle text-primary' },
  published: { icon: Send, label: 'Published', tone: 'bg-status-published-bg text-status-published' },
};

export function NotificationsPage() {
  const { data: notifications = [], isLoading, isError, refetch } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const reducedMotion = useReducedMotion();

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);
  const visible = useMemo(
    () => (filter === 'unread' ? notifications.filter((n) => !n.read) : notifications),
    [notifications, filter]
  );

  const handleMarkAll = async () => {
    try {
      await markAllRead.mutateAsync();
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to update notifications');
    }
  };

  if (isLoading) return <PageLoadingState cards={3} />;
  if (isError) return <ErrorState title="Unable to load notifications" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Notifications"
          description="Updates on task assignments, review decisions, media readiness, and deadlines."
          actions={
            unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={handleMarkAll} disabled={markAllRead.isPending}>
                <CheckCheck className="h-4 w-4" />
                Mark all read ({unreadCount})
              </Button>
            )
          }
        />

        <div className="flex gap-2">
          <Button size="sm" variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>
            All ({notifications.length})
          </Button>
          <Button size="sm" variant={filter === 'unread' ? 'default' : 'outline'} onClick={() => setFilter('unread')}>
            Unread ({unreadCount})
          </Button>
        </div>

        {visible.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-5 w-5" />}
            title={filter === 'unread' ? 'You are all caught up' : 'No notifications yet'}
            description={
              filter === 'unread'
                ? 'All studio notifications have been read.'
                : 'Notifications from tasks, reviews, and media publishing will show here.'
            }
            action={
              filter === 'unread' ? (
                <Button variant="outline" size="sm" onClick={() => setFilter('all')}>
                  Show all notifications
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-2.5">
            {visible.map((item, idx) => {
              const meta = NOTIFICATION_META[item.type];
              const Icon = meta.icon;
              return (
                <motion.div
                  key={item.id}
                  initial={reducedMotion ? false : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: reducedMotion ? 0 : idx * 0.03 }}
                >
                  <Card
                    className={cn(
                      'flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center sm:justify-between',
                      !item.read && 'border-l-2 border-l-primary bg-muted/40'
                    )}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', meta.tone)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-semibold">{item.title}</span>
                          <Badge variant="outline" className="text-[10px]">
                            {meta.label}
                          </Badge>
                          {!item.read && <span className="h-2 w-2 rounded-full bg-primary" aria-label="Unread" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{item.message}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{formatRelativeTime(item.createdAt)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      {item.linkTo && (
                        <Button variant="outline" size="sm" asChild>
                          <Link to={item.linkTo}>Open</Link>
                        </Button>
                      )}
                      {!item.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markRead.mutate(item.id)}
                          disabled={markRead.isPending}
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
