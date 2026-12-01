import { useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Plus, Send } from 'lucide-react';
import { toast } from 'sonner';
import { AddMediaAssetDialog } from '@/components/media/AddMediaAssetDialog';
import { RecordPublicationDialog } from '@/components/media/RecordPublicationDialog';
import { DesignPreviewFrame } from '@/components/shared/DesignPreviewFrame';
import { PageTransition, StaggerItem } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRole } from '@/hooks/useAuth';
import { useMediaAssets } from '@/hooks/useQueries';
import { PLATFORM_LABELS } from '@/lib/status';
import { formatDateTime, formatShortDate } from '@/lib/utils';
import type { MediaAsset } from '@/types';

export function MediaHandoffPage() {
  const { canRecordPublication } = useRole();
  const { data: assets = [], isLoading, isError, refetch } = useMediaAssets();
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'ready' | 'published'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredAssets = useMemo(
    () => (statusFilter === 'all' ? assets : assets.filter((a) => a.publishStatus === statusFilter)),
    [assets, statusFilter]
  );

  const groupedByEvent = useMemo(() => {
    const map = new Map<string, { eventTitle: string; eventDate: string; items: MediaAsset[] }>();
    for (const asset of filteredAssets) {
      const existing = map.get(asset.eventId);
      if (existing) {
        existing.items.push(asset);
      } else {
        map.set(asset.eventId, {
          eventTitle: asset.eventTitle,
          eventDate: asset.eventDate,
          items: [asset],
        });
      }
    }
    return Array.from(map.entries());
  }, [filteredAssets]);

  const handleCopyCaption = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.caption);
      setCopiedId(asset.id);
      toast.success('Caption copied to clipboard');
      setTimeout(() => setCopiedId((prev) => (prev === asset.id ? null : prev)), 1500);
    } catch {
      toast.error('Unable to copy caption');
    }
  };

  if (isLoading) return <PageLoadingState cards={3} />;
  if (isError) return <ErrorState title="Could not load media handoff queue" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader
          title="Media Handoff"
          description="Approved assets ready to publish. Copy captions, grab the file, and log live post links."
          actions={
            canRecordPublication && (
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                Add Asset
              </Button>
            )
          }
        />

        <div className="flex flex-wrap gap-2">
          {([
            { value: 'all', label: `All (${assets.length})` },
            { value: 'ready', label: `Ready to Publish (${assets.filter((a) => a.publishStatus === 'ready').length})` },
            { value: 'published', label: `Published (${assets.filter((a) => a.publishStatus === 'published').length})` },
          ] as const).map((tab) => (
            <Button
              key={tab.value}
              size="sm"
              variant={statusFilter === tab.value ? 'default' : 'outline'}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {groupedByEvent.length === 0 ? (
          <EmptyState
            icon={<Send className="h-5 w-5" />}
            title="No approved assets ready yet"
            description="Assets appear here once approved — or add a ready asset directly."
            action={
              canRecordPublication ? (
                <Button size="sm" onClick={() => setAddOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Add Asset
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-6">
            {groupedByEvent.map(([eventId, group], idx) => (
              <StaggerItem key={eventId} index={idx}>
                <Card className="overflow-hidden shadow-sm">
                  <CardHeader className="border-b bg-muted/45 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <CardTitle>{group.eventTitle}</CardTitle>
                        <CardDescription>Event date: {formatShortDate(group.eventDate)}</CardDescription>
                      </div>
                      <Badge variant="subtle" className="font-mono">
                        {group.items.length} asset(s)
                      </Badge>
                    </div>
                  </CardHeader>

                  <CardContent className="grid gap-4 p-5 md:grid-cols-2">
                    {group.items.map((asset) => (
                      <div key={asset.id} className="flex flex-col justify-between rounded-lg border bg-card overflow-hidden shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                        <div>
                          <DesignPreviewFrame
                            src={asset.previewUrl}
                            alt={asset.title}
                            format={asset.format}
                            eventTitle={asset.eventTitle}
                            className="aspect-[16/9]"
                          />
                          <div className="p-4 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h3 className="font-display text-sm font-semibold">{asset.title}</h3>
                                <p className="font-mono text-[11px] text-muted-foreground">{asset.format}</p>
                              </div>
                              <StatusBadge
                                status={asset.publishStatus === 'published' ? 'published' : 'approved'}
                                compact
                              />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {asset.platformTags.map((tag) => (
                                <Badge key={tag} variant="outline" className="text-[11px]">
                                  {PLATFORM_LABELS[tag]}
                                </Badge>
                              ))}
                            </div>

                            <div className="rounded-md border bg-muted/35 p-3 text-xs space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                                  Caption
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCaption(asset)}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                                >
                                  {copiedId === asset.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                                  {copiedId === asset.id ? 'Copied' : 'Copy'}
                                </button>
                              </div>
                              <p className="text-foreground/90 leading-relaxed">{asset.caption}</p>
                            </div>

                            {asset.publications.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                                  Published Links
                                </span>
                                {asset.publications.map((pub) => (
                                  <div key={pub.id} className="flex items-center justify-between gap-2 rounded-sm border px-2.5 py-1.5 text-xs">
                                    <div className="min-w-0">
                                      <span className="font-medium">{PLATFORM_LABELS[pub.platform]}</span>
                                      <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                                        {formatDateTime(pub.publishedAt)}
                                      </span>
                                    </div>
                                    <a
                                      href={pub.postUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-primary hover:underline shrink-0"
                                    >
                                      View
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 border-t bg-muted/20 px-4 py-3">
                          <Button variant="outline" size="sm" asChild>
                            <a href={asset.downloadUrl} target="_blank" rel="noreferrer">
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </a>
                          </Button>
                          {canRecordPublication && (
                            <Button size="sm" onClick={() => setSelectedAsset(asset)}>
                              <Send className="h-3.5 w-3.5" />
                              Record Post
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </div>
        )}

        <RecordPublicationDialog
          asset={selectedAsset}
          open={Boolean(selectedAsset)}
          onOpenChange={(v) => !v && setSelectedAsset(null)}
        />
        <AddMediaAssetDialog open={addOpen} onOpenChange={setAddOpen} />
      </div>
    </PageTransition>
  );
}
