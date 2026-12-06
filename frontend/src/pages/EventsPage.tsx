import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, Filter, Plus, Search, Users } from 'lucide-react';
import { EventFormModal } from '@/components/calendar/EventFormModal';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { PageTransition, StaggerItem } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { ProgressBar } from '@/components/shared/ProgressBar';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useRole } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useQueries';
import { CATEGORY_LABELS, STATUS_CONFIG, WORKFLOW_STATUSES } from '@/lib/status';
import { formatShortDate } from '@/lib/utils';
import type { EventCategory, WorkflowStatus } from '@/types';

export function EventsPage() {
  const { canManageEvents } = useRole();
  const [searchParams, setSearchParams] = useSearchParams();

  const [status, setStatus] = useState<WorkflowStatus | 'all'>('all');
  const [category, setCategory] = useState<EventCategory | 'all'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1' && canManageEvents) {
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, canManageEvents]);

  const { data: events = [], isLoading, isError, refetch } = useEvents({
    status,
    category,
    from: fromDate || undefined,
    to: toDate ? `${toDate}T23:59:59Z` : undefined,
    search: search.trim() || undefined,
  });

  const resetFilters = () => {
    setStatus('all');
    setCategory('all');
    setFromDate('');
    setToDate('');
    setSearch('');
  };

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Events"
          description="Manage CSI chapter events, content deadlines, and deliverable readiness."
          actions={
            canManageEvents && (
              <Button onClick={() => setModalOpen(true)}>
                <Plus className="h-4 w-4" />
                Create Event
              </Button>
            )
          }
        />

        {/* Filter Bar */}
        <Card className="p-4">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
            <div className="relative lg:col-span-2">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title, description, or venue..."
                className="pl-8"
              />
            </div>

            <Select value={status} onValueChange={(v) => setStatus(v as WorkflowStatus | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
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

            <Select value={category} onValueChange={(v) => setCategory(v as EventCategory | 'all')}>
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {(Object.keys(CATEGORY_LABELS) as EventCategory[]).map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                aria-label="Start date from"
                className="text-xs"
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                aria-label="Start date to"
                className="text-xs"
              />
            </div>
          </div>
        </Card>

        {/* Events List */}
        {isLoading ? (
          <PageLoadingState cards={3} />
        ) : isError ? (
          <ErrorState title="Could not load events" onRetry={() => refetch()} />
        ) : events.length === 0 ? (
          <EmptyState
            icon={<Filter className="h-5 w-5" />}
            title="No matching events"
            description="Try adjusting your status, category, or date range filters."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear Filters
              </Button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {events.map((evt, idx) => (
              <StaggerItem key={evt.id} index={idx}>
                <Link to={`/events/${evt.id}`} className="block h-full group">
                  <Card className="flex h-full flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md">
                    <CardHeader className="space-y-2 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <CategoryBadge category={evt.category} />
                        <StatusBadge status={evt.status} compact />
                      </div>
                      <div>
                        <CardTitle className="group-hover:text-primary transition-colors">{evt.title}</CardTitle>
                        <CardDescription className="mt-1 line-clamp-1">{evt.description}</CardDescription>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-3.5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Readiness</span>
                          <span className="font-mono font-semibold">{evt.progressPercent}%</span>
                        </div>
                        <ProgressBar value={evt.progressPercent} />
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 font-mono">
                          <Calendar className="h-3.5 w-3.5 text-primary shrink-0" />
                          {formatShortDate(evt.startDate)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 truncate">
                          <Users className="h-3.5 w-3.5 shrink-0" />
                          {evt.assignedMembers.length}
                          {evt.venue ? ` · ${evt.venue}` : ''}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </div>
        )}

        <EventFormModal open={modalOpen} onOpenChange={setModalOpen} />
      </div>
    </PageTransition>
  );
}
