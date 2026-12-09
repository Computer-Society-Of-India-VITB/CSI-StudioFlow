import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpRight, Search, Shield } from 'lucide-react';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRole } from '@/hooks/useAuth';
import { useDashboardAnalytics } from '@/hooks/useQueries';
import { ROLE_LABELS, STATUS_CONFIG, WORKFLOW_STATUSES } from '@/lib/status';
import { formatDateTime, formatRelativeTime, getInitials } from '@/lib/utils';
import type { UserRole, WorkflowStatus } from '@/types';

export function ActivityPage() {
  const { isAdmin } = useRole();
  const { data, isLoading, isError, refetch } = useDashboardAnalytics();

  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<WorkflowStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const items = useMemo(() => {
    const raw = data?.recentActivity ?? [];
    return raw.filter((item) => {
      if (roleFilter !== 'all' && item.actorRole !== roleFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hit =
          item.actorName.toLowerCase().includes(q) ||
          item.action.toLowerCase().includes(q) ||
          item.targetTitle.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [data?.recentActivity, roleFilter, statusFilter, search]);

  if (!isAdmin) {
    return (
      <EmptyState
        icon={<Shield className="h-5 w-5" />}
        title="Admin Access Required"
        description="The studio activity audit log is restricted to CSI StudioFlow administrators."
      />
    );
  }

  if (isLoading) return <PageLoadingState cards={3} />;
  if (isError || !data) return <ErrorState title="Unable to load recent activity" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Recent Activity"
          description="Admin-only audit stream of submissions, review decisions, task transitions, and live publications."
          actions={
            <Badge variant="subtle" className="font-mono text-xs">
              {items.length} event(s)
            </Badge>
          }
        />

        <Card className="p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search actor, action, or asset..."
                className="pl-8"
              />
            </div>

            <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as UserRole | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                  <SelectItem key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as WorkflowStatus | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {WORKFLOW_STATUSES.map((st) => (
                  <SelectItem key={st} value={st}>
                    {STATUS_CONFIG[st].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {items.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-5 w-5" />}
            title="No matching activity entries"
            description="Adjust your role, status, or search filters to view studio history."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setRoleFilter('all');
                  setStatusFilter('all');
                  setSearch('');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <Card className="divide-y overflow-hidden">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/35 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar className="h-9 w-9 shrink-0 mt-0.5">
                    <AvatarFallback seed={item.actorName}>{getInitials(item.actorName)}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1 min-w-0">
                    <p className="text-sm leading-relaxed">
                      <span className="font-semibold text-foreground">{item.actorName}</span>{' '}
                      <span className="text-muted-foreground">{item.action}</span>{' '}
                      <Link
                        to={item.targetLink}
                        className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary hover:decoration-primary"
                      >
                        {item.targetTitle}
                      </Link>
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px] py-0">
                        {ROLE_LABELS[item.actorRole]}
                      </Badge>
                      <span>·</span>
                      <span className="font-mono" title={formatDateTime(item.createdAt)}>
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                  {item.status && <StatusBadge status={item.status} />}
                  <Button variant="ghost" size="sm" asChild>
                    <Link to={item.targetLink}>
                      Open
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </PageTransition>
  );
}
