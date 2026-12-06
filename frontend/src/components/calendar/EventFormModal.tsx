import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useCreateEvent, useUpdateEvent, useUsers } from '@/hooks/useQueries';
import { CATEGORY_LABELS, STATUS_CONFIG, WORKFLOW_STATUSES } from '@/lib/status';
import type { EventCategory, StudioEvent, WorkflowStatus } from '@/types';

const eventSchema = z.object({
  title: z.string().min(3, 'Event title must be at least 3 characters'),
  description: z.string().min(10, 'Provide a concise description (10+ characters)'),
  category: z.enum(['workshop', 'hackathon', 'seminar', 'announcement', 'campaign', 'entertainment', 'community']),
  status: z.enum(['draft', 'in_progress', 'ready_for_review', 'revision_required', 'approved', 'published']).optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  contentDeadline: z.string().min(1, 'Content deadline is required'),
  venue: z.string().optional(),
  designRequirementsText: z.string().min(2, 'Enter at least one design requirement'),
});

type EventFormValues = z.infer<typeof eventSchema>;

interface EventFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingEvent?: StudioEvent | null;
  defaultDate?: Date | null;
}

function toLocalDateTimeInput(iso?: string, fallbackDate?: Date | null): string {
  const d = iso ? new Date(iso) : fallbackDate ?? new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventFormModal({ open, onOpenChange, editingEvent, defaultDate }: EventFormModalProps) {
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const { data: users = [] } = useUsers();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'workshop',
      status: 'draft',
      startDate: toLocalDateTimeInput(undefined, defaultDate),
      endDate: toLocalDateTimeInput(undefined, defaultDate),
      contentDeadline: toLocalDateTimeInput(undefined, defaultDate),
      venue: '',
      designRequirementsText: 'Main Poster (4:5), Instagram Story',
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      reset({
        title: editingEvent.title,
        description: editingEvent.description,
        category: editingEvent.category,
        status: editingEvent.status,
        startDate: toLocalDateTimeInput(editingEvent.startDate),
        endDate: toLocalDateTimeInput(editingEvent.endDate),
        contentDeadline: toLocalDateTimeInput(editingEvent.contentDeadline),
        venue: editingEvent.venue ?? '',
        designRequirementsText: editingEvent.designRequirements.join(', '),
      });
    } else {
      reset({
        title: '',
        description: '',
        category: 'workshop',
        status: 'draft',
        startDate: toLocalDateTimeInput(undefined, defaultDate),
        endDate: toLocalDateTimeInput(undefined, defaultDate),
        contentDeadline: toLocalDateTimeInput(undefined, defaultDate),
        venue: '',
        designRequirementsText: 'Main Poster (4:5), Instagram Story',
      });
    }
  }, [open, editingEvent, defaultDate, reset]);

  const category = watch('category');
  const status = watch('status');

  const onSubmit = async (values: EventFormValues) => {
    const requirements = values.designRequirementsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({
          id: editingEvent.id,
          input: {
            title: values.title,
            description: values.description,
            category: values.category,
            status: values.status,
            startDate: new Date(values.startDate).toISOString(),
            endDate: new Date(values.endDate).toISOString(),
            contentDeadline: new Date(values.contentDeadline).toISOString(),
            venue: values.venue,
            designRequirements: requirements,
          },
        });
        toast.success('Event updated');
      } else {
        await createEvent.mutateAsync({
          title: values.title,
          description: values.description,
          category: values.category,
          startDate: new Date(values.startDate).toISOString(),
          endDate: new Date(values.endDate).toISOString(),
          contentDeadline: new Date(values.contentDeadline).toISOString(),
          venue: values.venue,
          designRequirements: requirements,
          assignedMemberIds: users.slice(0, 2).map((u) => u.id),
        });
        toast.success('Event scheduled on calendar');
      }
      onOpenChange(false);
    } catch {
      toast.error('Failed to save event');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingEvent ? 'Edit Event' : 'Schedule New Event'}</DialogTitle>
          <DialogDescription>
            Define event timeline, content deadline, and required design deliverables.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="evt-title">Event Title</Label>
            <Input id="evt-title" placeholder="e.g. Cloud Native Study Jam" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={(v) => setValue('category', v as EventCategory)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CATEGORY_LABELS) as EventCategory[]).map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {editingEvent ? (
              <div className="space-y-1.5">
                <Label>Workflow Status</Label>
                <Select value={status} onValueChange={(v) => setValue('status', v as WorkflowStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WORKFLOW_STATUSES.map((st) => (
                      <SelectItem key={st} value={st}>
                        {STATUS_CONFIG[st].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="evt-venue">Venue / Channel</Label>
                <Input id="evt-venue" placeholder="Seminar Hall / Discord" {...register('venue')} />
              </div>
            )}
          </div>

          {editingEvent && (
            <div className="space-y-1.5">
              <Label htmlFor="evt-venue-edit">Venue / Channel</Label>
              <Input id="evt-venue-edit" placeholder="Seminar Hall / Discord" {...register('venue')} />
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="evt-start">Start Date</Label>
              <Input id="evt-start" type="datetime-local" {...register('startDate')} />
              {errors.startDate && <p className="text-xs text-destructive">{errors.startDate.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="evt-end">End Date</Label>
              <Input id="evt-end" type="datetime-local" {...register('endDate')} />
              {errors.endDate && <p className="text-xs text-destructive">{errors.endDate.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="evt-deadline">Content Deadline</Label>
              <Input id="evt-deadline" type="datetime-local" {...register('contentDeadline')} />
              {errors.contentDeadline && <p className="text-xs text-destructive">{errors.contentDeadline.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-desc">Description</Label>
            <Textarea id="evt-desc" rows={3} placeholder="Brief overview for design and media teams..." {...register('description')} />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="evt-reqs">Design Requirements (comma-separated)</Label>
            <Input
              id="evt-reqs"
              placeholder="Main Poster, Instagram Story, LinkedIn Banner"
              {...register('designRequirementsText')}
            />
            {errors.designRequirementsText && (
              <p className="text-xs text-destructive">{errors.designRequirementsText.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingEvent ? 'Save Changes' : 'Create Event'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
