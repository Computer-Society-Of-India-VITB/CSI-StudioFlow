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
import { useCreateTask, useEvents, useUsers } from '@/hooks/useQueries';

const taskSchema = z.object({
  eventId: z.string().min(1, 'Select an event'),
  title: z.string().min(3, 'Task title is required'),
  description: z.string().min(10, 'Provide clear creative instructions'),
  requiredFormatsText: z.string().min(2, 'Specify at least one format'),
  priority: z.enum(['low', 'medium', 'high']),
  deadline: z.string().min(1, 'Deadline is required'),
  assigneeId: z.string().min(1, 'Select a designer'),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export function TaskFormModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { data: events = [] } = useEvents();
  const { data: users = [] } = useUsers();
  const createTask = useCreateTask();

  const designers = users.filter((u) => u.role === 'design_team' || u.role === 'admin');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      eventId: events[0]?.id ?? '',
      title: '',
      description: '',
      requiredFormatsText: '1080x1350 PNG',
      priority: 'medium',
      deadline: '2026-12-01T18:00',
      assigneeId: designers[0]?.id ?? '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        eventId: events[0]?.id ?? '',
        title: '',
        description: '',
        requiredFormatsText: '1080x1350 PNG',
        priority: 'medium',
        deadline: '2026-12-01T18:00',
        assigneeId: designers[0]?.id ?? '',
      });
    }
  }, [open, events, designers, reset]);

  const onSubmit = async (values: TaskFormValues) => {
    try {
      await createTask.mutateAsync({
        eventId: values.eventId,
        title: values.title,
        description: values.description,
        requiredFormats: values.requiredFormatsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        priority: values.priority,
        deadline: new Date(values.deadline).toISOString(),
        assigneeId: values.assigneeId,
      });
      toast.success('Design task assigned');
      onOpenChange(false);
    } catch {
      toast.error('Could not create design task');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Design Task</DialogTitle>
          <DialogDescription>Assign a visual deliverable tied to an event deadline.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Event</Label>
            <Select value={watch('eventId')} onValueChange={(v) => setValue('eventId', v)}>
              <SelectTrigger>
                <SelectValue placeholder="Choose event" />
              </SelectTrigger>
              <SelectContent>
                {events.map((evt) => (
                  <SelectItem key={evt.id} value={evt.id}>
                    {evt.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.eventId && <p className="text-xs text-destructive">{errors.eventId.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tsk-title">Deliverable Title</Label>
            <Input id="tsk-title" placeholder="e.g. Countdown Instagram Reel Cover" {...register('title')} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Assignee</Label>
              <Select value={watch('assigneeId')} onValueChange={(v) => setValue('assigneeId', v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Assign designer" />
                </SelectTrigger>
                <SelectContent>
                  {designers.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={watch('priority')} onValueChange={(v) => setValue('priority', v as 'low' | 'medium' | 'high')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tsk-formats">Required Formats</Label>
              <Input id="tsk-formats" placeholder="1080x1350 PNG, PDF" {...register('requiredFormatsText')} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tsk-deadline">Deadline</Label>
              <Input id="tsk-deadline" type="datetime-local" {...register('deadline')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tsk-desc">Creative Brief</Label>
            <Textarea id="tsk-desc" rows={3} placeholder="Key messaging, branding constraints, copy..." {...register('description')} />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
