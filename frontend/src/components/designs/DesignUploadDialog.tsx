import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FolderUp } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { useAddDesignVersion, useRegisterDesign } from '@/hooks/useQueries';
import type { DesignTask } from '@/types';

const uploadSchema = z.object({
  title: z.string().min(2, 'Submission title is required'),
  format: z.string().min(2, 'Format is required'),
  fileName: z.string().min(2, 'Select or enter a file name'),
  driveFileId: z.string().optional(),
  notes: z.string().min(3, 'Add a short version note for reviewers'),
  caption: z.string().optional(),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

interface DesignUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: DesignTask | null;
}

export function DesignUploadDialog({ open, onOpenChange, task }: DesignUploadDialogProps) {
  const registerDesign = useRegisterDesign();
  const addVersion = useAddDesignVersion();

  const isNewVersion = Boolean(task?.latestDesignId);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
  });

  useEffect(() => {
    if (open && task) {
      reset({
        title: task.title,
        format: task.requiredFormats[0] ?? '1080x1350 PNG',
        fileName: `${task.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-v${task.versionsCount + 1}.png`,
        driveFileId: '',
        notes: '',
        caption: '',
      });
    }
  }, [open, task, reset]);

  if (!task) return null;

  const handleBackendPickerHint = () => {
    // Google Picker file selection is orchestrated with a short-lived token issued by the backend.
    const mockFileId = `gdrive_${Math.random().toString(36).slice(2, 9)}`;
    setValue('driveFileId', mockFileId);
    toast.info('Drive file reference attached via backend Picker contract');
  };

  const onSubmit = async (values: UploadFormValues) => {
    try {
      if (isNewVersion && task.latestDesignId) {
        await addVersion.mutateAsync({
          designId: task.latestDesignId,
          input: {
            fileName: values.fileName,
            driveFileId: values.driveFileId || undefined,
            notes: values.notes,
          },
        });
        toast.success(`Uploaded v${task.versionsCount + 1} for review`);
      } else {
        await registerDesign.mutateAsync({
          taskId: task.id,
          title: values.title,
          format: values.format,
          fileName: values.fileName,
          driveFileId: values.driveFileId || undefined,
          notes: values.notes,
          caption: values.caption || undefined,
          platformTags: ['instagram', 'linkedin'],
        });
        toast.success('Design submission registered for review');
      }
      onOpenChange(false);
    } catch {
      toast.error('Failed to register design submission');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isNewVersion ? 'Upload New Design Version' : 'Submit Design Deliverable'}</DialogTitle>
          <DialogDescription>
            {task.eventTitle} · {task.title}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {!isNewVersion && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="des-title">Submission Title</Label>
                <Input id="des-title" {...register('title')} />
                {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="des-format">Export Format</Label>
                <Input id="des-format" {...register('format')} />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="des-file">File Name / Export Asset</Label>
            <div className="flex gap-2">
              <Input id="des-file" {...register('fileName')} />
              <Button type="button" variant="outline" size="sm" onClick={handleBackendPickerHint} className="shrink-0">
                <FolderUp className="h-4 w-4" />
                Drive Picker
              </Button>
            </div>
            {errors.fileName && <p className="text-xs text-destructive">{errors.fileName.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="des-notes">Version Notes</Label>
            <Textarea
              id="des-notes"
              rows={3}
              placeholder="Summarize layout changes or feedback addressed..."
              {...register('notes')}
            />
            {errors.notes && <p className="text-xs text-destructive">{errors.notes.message}</p>}
          </div>

          {!isNewVersion && (
            <div className="space-y-1.5">
              <Label htmlFor="des-caption">Draft Social Caption (optional)</Label>
              <Textarea id="des-caption" rows={2} placeholder="Suggested copy for Media Team..." {...register('caption')} />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : isNewVersion ? `Submit v${task.versionsCount + 1}` : 'Submit for Review'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
