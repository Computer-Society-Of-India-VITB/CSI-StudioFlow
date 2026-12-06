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
import { useRecordPublication } from '@/hooks/useQueries';
import { PLATFORM_LABELS } from '@/lib/status';
import type { MediaAsset, PlatformTag } from '@/types';

const publicationSchema = z.object({
  platform: z.enum(['instagram', 'linkedin', 'x', 'youtube', 'discord', 'website']),
  postUrl: z.string().url('Enter a valid live post URL (https://...)'),
  publishedAt: z.string().min(1, 'Publication date is required'),
  notes: z.string().optional(),
});

type PublicationFormValues = z.infer<typeof publicationSchema>;

export function RecordPublicationDialog({
  asset,
  open,
  onOpenChange,
}: {
  asset: MediaAsset | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const recordPublication = useRecordPublication();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PublicationFormValues>({
    resolver: zodResolver(publicationSchema),
    defaultValues: {
      platform: 'instagram',
      postUrl: '',
      publishedAt: '2026-11-26T15:00',
      notes: '',
    },
  });

  useEffect(() => {
    if (open && asset) {
      reset({
        platform: asset.platformTags[0] ?? 'instagram',
        postUrl: '',
        publishedAt: '2026-11-26T15:00',
        notes: '',
      });
    }
  }, [open, asset, reset]);

  if (!asset) return null;

  const onSubmit = async (values: PublicationFormValues) => {
    try {
      await recordPublication.mutateAsync({
        assetId: asset.id,
        eventId: asset.eventId,
        platform: values.platform,
        postUrl: values.postUrl,
        publishedAt: new Date(values.publishedAt).toISOString(),
        notes: values.notes || undefined,
      });
      toast.success(`Publication recorded for ${PLATFORM_LABELS[values.platform]}`);
      onOpenChange(false);
    } catch {
      toast.error('Failed to record publication');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Record Publication</DialogTitle>
          <DialogDescription>
            Log the live channel URL for <span className="font-medium text-foreground">{asset.title}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Platform</Label>
            <Select value={watch('platform')} onValueChange={(v) => setValue('platform', v as PlatformTag)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(PLATFORM_LABELS) as PlatformTag[]).map((p) => (
                  <SelectItem key={p} value={p}>
                    {PLATFORM_LABELS[p]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pub-url">Live Post URL</Label>
            <Input id="pub-url" placeholder="https://instagram.com/p/..." {...register('postUrl')} />
            {errors.postUrl && <p className="text-xs text-destructive">{errors.postUrl.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pub-date">Published Date & Time</Label>
            <Input id="pub-date" type="datetime-local" {...register('publishedAt')} />
            {errors.publishedAt && <p className="text-xs text-destructive">{errors.publishedAt.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pub-notes">Distribution Notes (optional)</Label>
            <Textarea id="pub-notes" rows={2} placeholder="Cross-posted to stories, pinned..." {...register('notes')} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Publication'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
