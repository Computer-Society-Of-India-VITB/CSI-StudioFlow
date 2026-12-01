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
import { useCreateMediaAsset, useEvents } from '@/hooks/useQueries';
import { PLATFORM_LABELS } from '@/lib/status';
import { cn } from '@/lib/utils';
import type { PlatformTag } from '@/types';

const mediaAssetSchema = z.object({
  eventId: z.string().min(1, 'Select an event'),
  title: z.string().min(3, 'Asset title is required'),
  format: z.string().min(2, 'Specify asset format (e.g. 1080x1350 PNG)'),
  downloadUrl: z.string().url('Provide a valid Drive or asset URL (https://...)'),
  caption: z.string().min(5, 'Add a ready-to-publish caption'),
  platformTags: z.array(z.enum(['instagram', 'linkedin', 'x', 'youtube', 'discord', 'website'])).min(1, 'Select at least one platform'),
});

type MediaAssetFormValues = z.infer<typeof mediaAssetSchema>;

const ALL_PLATFORMS = Object.keys(PLATFORM_LABELS) as PlatformTag[];

export function AddMediaAssetDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: events = [] } = useEvents();
  const createAsset = useCreateMediaAsset();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MediaAssetFormValues>({
    resolver: zodResolver(mediaAssetSchema),
    defaultValues: {
      eventId: events[0]?.id ?? '',
      title: '',
      format: '1080x1350 PNG',
      downloadUrl: 'https://drive.google.com/drive/folders/csi-media-asset',
      caption: '',
      platformTags: ['instagram', 'linkedin'],
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        eventId: events[0]?.id ?? '',
        title: '',
        format: '1080x1350 PNG',
        downloadUrl: 'https://drive.google.com/drive/folders/csi-media-asset',
        caption: '',
        platformTags: ['instagram', 'linkedin'],
      });
    }
  }, [open, events, reset]);

  const selectedPlatforms = watch('platformTags') ?? [];

  const togglePlatform = (tag: PlatformTag) => {
    const next = selectedPlatforms.includes(tag)
      ? selectedPlatforms.filter((p) => p !== tag)
      : [...selectedPlatforms, tag];
    setValue('platformTags', next, { shouldValidate: true });
  };

  const onSubmit = async (values: MediaAssetFormValues) => {
    try {
      await createAsset.mutateAsync(values);
      toast.success('Ready asset added to Media Handoff');
      onOpenChange(false);
    } catch {
      toast.error('Failed to add media asset');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Media Asset</DialogTitle>
          <DialogDescription>
            Register an approved visual asset so Media Team can copy captions and record live links.
          </DialogDescription>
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="med-title">Asset Title</Label>
              <Input id="med-title" placeholder="e.g. Reminder Story Card" {...register('title')} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="med-format">Format</Label>
              <Input id="med-format" placeholder="1080x1920 PNG" {...register('format')} />
              {errors.format && <p className="text-xs text-destructive">{errors.format.message}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="med-url">Google Drive / Asset Link</Label>
            <Input id="med-url" placeholder="https://drive.google.com/..." {...register('downloadUrl')} />
            {errors.downloadUrl && <p className="text-xs text-destructive">{errors.downloadUrl.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Target Platforms</Label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_PLATFORMS.map((tag) => {
                const active = selectedPlatforms.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => togglePlatform(tag)}
                    className={cn(
                      'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:bg-muted'
                    )}
                  >
                    {PLATFORM_LABELS[tag]}
                  </button>
                );
              })}
            </div>
            {errors.platformTags && <p className="text-xs text-destructive">{errors.platformTags.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="med-caption">Social Caption</Label>
            <Textarea
              id="med-caption"
              rows={3}
              placeholder="Write the approved post copy for social channels..."
              {...register('caption')}
            />
            {errors.caption && <p className="text-xs text-destructive">{errors.caption.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add to Handoff'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
