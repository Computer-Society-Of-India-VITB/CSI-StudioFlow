import { Link } from 'react-router-dom';
import { Calendar, Clock, ExternalLink, MapPin, Pencil } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ProgressBar } from '@/components/shared/ProgressBar';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useRole } from '@/hooks/useAuth';
import { useTasks } from '@/hooks/useQueries';
import { formatDateTime, formatShortDate, getInitials } from '@/lib/utils';
import type { StudioEvent } from '@/types';

interface EventSidePanelProps {
  event: StudioEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (event: StudioEvent) => void;
}

export function EventSidePanel({ event, open, onOpenChange, onEdit }: EventSidePanelProps) {
  const { canManageEvents } = useRole();
  const { data: tasks = [] } = useTasks(event ? { eventId: event.id } : undefined);

  if (!event) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto sm:max-w-lg">
        <SheetHeader className="pr-6">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={event.category} />
            <StatusBadge status={event.status} />
          </div>
          <SheetTitle className="pt-1 text-xl">{event.title}</SheetTitle>
          <SheetDescription>{event.description}</SheetDescription>
        </SheetHeader>

        <div className="mt-5 space-y-5">
          <div className="grid gap-2.5 rounded-md border bg-muted/30 p-3.5 text-xs">
            <div className="flex items-center gap-2 text-foreground">
              <Calendar className="h-4 w-4 text-primary shrink-0" />
              <span>
                {formatDateTime(event.startDate)} — {formatShortDate(event.endDate)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-foreground">
              <Clock className="h-4 w-4 text-primary shrink-0" />
              <span>
                Content deadline: <span className="font-mono">{formatDateTime(event.contentDeadline)}</span>
              </span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                <span>{event.venue}</span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Deliverable Progress</span>
              <span className="font-mono font-semibold">{event.progressPercent}%</span>
            </div>
            <ProgressBar value={event.progressPercent} />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Design Requirements
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {event.designRequirements.map((req) => (
                <Badge key={req} variant="secondary" className="font-normal">
                  {req}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Assigned Team
            </h4>
            <div className="flex flex-wrap gap-2">
              {event.assignedMembers.map((member) => (
                <div key={member.id} className="flex items-center gap-2 rounded-full border bg-card px-2.5 py-1 text-xs">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback seed={member.id} className="text-[10px]">{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <span>{member.name}</span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Assigned Tasks ({tasks.length})
              </h4>
              <Link to="/tasks" className="text-xs font-medium text-primary hover:underline">
                Open Task Board
              </Link>
            </div>
            {tasks.length === 0 ? (
              <p className="text-xs text-muted-foreground">No tasks linked to this event yet.</p>
            ) : (
              <div className="space-y-2">
                {tasks.map((task) => (
                  <div key={task.id} className="rounded-md border p-3 text-xs space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-foreground">{task.title}</span>
                      <StatusBadge status={task.status} compact className="shrink-0" />
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span>{task.assigneeName}</span>
                      <span className="font-mono">Due {formatShortDate(task.deadline)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Button asChild className="flex-1">
              <Link to={`/events/${event.id}`}>
                <ExternalLink className="h-4 w-4" />
                Full Event View
              </Link>
            </Button>
            {canManageEvents && (
              <Button variant="outline" onClick={() => onEdit(event)}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
