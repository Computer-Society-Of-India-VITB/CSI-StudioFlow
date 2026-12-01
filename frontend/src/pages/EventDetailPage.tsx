import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Pencil,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { EventFormModal } from '@/components/calendar/EventFormModal';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { ProgressBar } from '@/components/shared/ProgressBar';
import { ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRole } from '@/hooks/useAuth';
import { useDesigns, useEvent, useTasks } from '@/hooks/useQueries';
import { ROLE_LABELS } from '@/lib/status';
import { formatDateTime, formatShortDate, getInitials } from '@/lib/utils';

export function EventDetailPage() {
  const { id = '' } = useParams();
  const { canManageEvents } = useRole();
  const [editOpen, setEditOpen] = useState(false);

  const { data: event, isLoading, isError, refetch } = useEvent(id);
  const { data: tasks = [] } = useTasks({ eventId: id });
  const { data: designs = [] } = useDesigns(id);

  if (isLoading) return <PageLoadingState cards={3} />;
  if (isError || !event) return <ErrorState title="Event not found" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/events">
              <ArrowLeft className="h-4 w-4" />
              Back to Events
            </Link>
          </Button>
          {canManageEvents && (
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              Edit Event
            </Button>
          )}
        </div>

        {/* Hero Summary */}
        <Card>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryBadge category={event.category} />
              <StatusBadge status={event.status} />
              {event.isReadyForMedia ? (
                <Badge className="gap-1 border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Cleared for Media Handoff
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1 text-muted-foreground">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Not Ready for Media
                </Badge>
              )}
            </div>
            <CardTitle className="text-2xl">{event.title}</CardTitle>
            <CardDescription className="text-sm max-w-3xl">{event.description}</CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="space-y-1">
              <span className="text-muted-foreground">Event Window</span>
              <p className="flex items-center gap-1.5 font-medium">
                <Calendar className="h-3.5 w-3.5 text-primary" />
                {formatDateTime(event.startDate)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-muted-foreground">Content Deadline</span>
              <p className="flex items-center gap-1.5 font-mono font-medium">
                <Clock className="h-3.5 w-3.5 text-primary" />
                {formatDateTime(event.contentDeadline)}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-muted-foreground">Venue</span>
              <p className="flex items-center gap-1.5 font-medium">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {event.venue || 'TBD'}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Completion</span>
                <span className="font-mono font-semibold">{event.progressPercent}%</span>
              </div>
              <ProgressBar value={event.progressPercent} />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left 2 Columns: Tasks & Related Files */}
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Design Tasks ({tasks.length})</CardTitle>
                  <CardDescription>Deliverables assigned for this event.</CardDescription>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/tasks">Manage Tasks</Link>
                </Button>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {tasks.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No design tasks created for this event yet.</p>
                ) : (
                  tasks.map((task) => (
                    <div key={task.id} className="flex flex-col gap-2 rounded-md border p-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{task.title}</p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{task.assigneeName}</span>
                          <span>·</span>
                          <span className="font-mono">Due {formatShortDate(task.deadline)}</span>
                          <span>·</span>
                          <span>{task.requiredFormats.join(', ')}</span>
                        </div>
                      </div>
                      <StatusBadge status={task.status} compact className="self-start sm:self-center shrink-0" />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Related Submissions & Files ({designs.length})</CardTitle>
                <CardDescription>Latest creative uploads registered with the backend.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {designs.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No design files submitted for this event yet.</p>
                ) : (
                  designs.map((design) => (
                    <div key={design.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary-subtle text-primary shrink-0">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{design.title}</p>
                          <p className="text-xs text-muted-foreground">
                            v{design.currentVersion} · {design.format} · by {design.submittedByName}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={design.status} compact className="shrink-0" />
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Backend Readiness Checklist & Team */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Media Readiness Checklist</CardTitle>
                <CardDescription>Status tracked by the backend approval engine.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {event.readinessChecklist.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 rounded-md border bg-muted/25 px-3 py-2 text-xs">
                    <span className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                      {item.label}
                    </span>
                    <StatusBadge status={item.status} compact />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Design Requirements</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5">
                {event.designRequirements.map((req) => (
                  <Badge key={req} variant="secondary" className="font-normal">
                    {req}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Assigned Members</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {event.assignedMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-7 w-7">
                        <AvatarFallback seed={member.id}>{getInitials(member.name)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{member.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{ROLE_LABELS[member.role]}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        <EventFormModal open={editOpen} onOpenChange={setEditOpen} editingEvent={event} />
      </div>
    </PageTransition>
  );
}
