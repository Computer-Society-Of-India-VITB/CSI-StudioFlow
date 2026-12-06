import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  History,
  MessageSquarePlus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { DesignPreviewFrame } from '@/components/shared/DesignPreviewFrame';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useRole } from '@/hooks/useAuth';
import { useAddComment, useApprovalDecision, useDesigns, useEvents } from '@/hooks/useQueries';
import { PLATFORM_LABELS, ROLE_LABELS } from '@/lib/status';
import { cn, formatDateTime, formatRelativeTime } from '@/lib/utils';
import type { WorkflowStatus } from '@/types';

export function ApprovalsPage() {
  const { canReviewApprovals } = useRole();
  const { data: designs = [], isLoading, isError, refetch } = useDesigns();
  const { data: events = [] } = useEvents();

  const addComment = useAddComment();
  const submitDecision = useApprovalDecision();

  const [filterStatus, setFilterStatus] = useState<WorkflowStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [decisionNote, setDecisionNote] = useState('');

  const filteredDesigns = useMemo(
    () => (filterStatus === 'all' ? designs : designs.filter((d) => d.status === filterStatus)),
    [designs, filterStatus]
  );

  const selectedDesign = useMemo(
    () => filteredDesigns.find((d) => d.id === selectedId) ?? filteredDesigns[0] ?? null,
    [filteredDesigns, selectedId]
  );

  const parentEvent = useMemo(
    () => (selectedDesign ? events.find((e) => e.id === selectedDesign.eventId) : undefined),
    [events, selectedDesign]
  );

  const handlePostComment = async () => {
    if (!selectedDesign || !commentText.trim()) return;
    try {
      await addComment.mutateAsync({ designId: selectedDesign.id, body: commentText.trim() });
      setCommentText('');
      toast.success('Feedback comment posted');
    } catch {
      toast.error('Failed to post comment');
    }
  };

  const handleDecision = async (decision: 'approve' | 'request_changes') => {
    if (!selectedDesign) return;
    if (decision === 'request_changes' && !decisionNote.trim()) {
      toast.error('Please enter revision notes before requesting changes');
      return;
    }
    try {
      await submitDecision.mutateAsync({
        designId: selectedDesign.id,
        input: {
          decision,
          comment: decisionNote.trim() || undefined,
        },
      });
      setDecisionNote('');
      toast.success(decision === 'approve' ? 'Submission approved' : 'Revision requested');
    } catch {
      toast.error('Could not record approval decision');
    }
  };

  if (isLoading) return <PageLoadingState cards={4} />;
  if (isError) return <ErrorState title="Unable to load content library" onRetry={() => refetch()} />;

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Content Library & Approvals"
          description="Inspect uploaded creative versions, verify event readiness checklists, and sign off for Media Handoff."
        />

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'ready_for_review', 'revision_required', 'approved', 'published'] as const).map((st) => (
            <Button
              key={st}
              size="sm"
              variant={filterStatus === st ? 'default' : 'outline'}
              onClick={() => setFilterStatus(st)}
            >
              {st === 'all'
                ? `All (${designs.length})`
                : st === 'ready_for_review'
                  ? 'Ready for Review'
                  : st === 'revision_required'
                    ? 'Revision Required'
                    : st === 'approved'
                      ? 'Approved'
                      : 'Published'}
            </Button>
          ))}
        </div>

        {filteredDesigns.length === 0 ? (
          <EmptyState
            title="No submissions match this filter"
            description="When designers upload deliverables for review, they appear here."
            action={
              filterStatus !== 'all' ? (
                <Button variant="outline" size="sm" onClick={() => setFilterStatus('all')}>
                  Show All Submissions
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Submissions Queue */}
            <div className="space-y-2.5 lg:col-span-4">
              {filteredDesigns.map((item) => {
                const isSelected = selectedDesign?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      'w-full rounded-lg border bg-card p-3.5 text-left transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-sm',
                      isSelected && 'border-primary ring-1 ring-primary/30 bg-primary-subtle/20'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground truncate">{item.eventTitle}</span>
                      <StatusBadge status={item.status} compact className="shrink-0" />
                    </div>
                    <h3 className="mt-1 font-display text-sm font-semibold">{item.title}</h3>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        v{item.currentVersion} · {item.submittedByName}
                      </span>
                      <span className="font-mono">{item.comments.length} notes</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Review Workspace */}
            {selectedDesign && (
              <div className="space-y-5 lg:col-span-8">
                <Card className="overflow-hidden">
                  <DesignPreviewFrame
                    src={selectedDesign.previewUrl}
                    alt={selectedDesign.title}
                    format={selectedDesign.format}
                    eventTitle={selectedDesign.eventTitle}
                    className="aspect-[16/9] w-full"
                  />
                  <CardHeader className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={selectedDesign.status} />
                        <Badge variant="outline" className="font-mono">
                          v{selectedDesign.currentVersion}
                        </Badge>
                        <Badge variant="secondary">{selectedDesign.format}</Badge>
                      </div>
                      {selectedDesign.driveFileUrl && (
                        <Button variant="outline" size="sm" asChild>
                          <a href={selectedDesign.driveFileUrl} target="_blank" rel="noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                            Open in Drive
                          </a>
                        </Button>
                      )}
                    </div>

                    <div>
                      <CardTitle className="text-xl">{selectedDesign.title}</CardTitle>
                      <CardDescription className="mt-1">
                        Event:{' '}
                        <Link
                          to={`/events/${selectedDesign.eventId}`}
                          className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary hover:decoration-primary"
                        >
                          {selectedDesign.eventTitle}
                        </Link>{' '}
                        · Submitted by {selectedDesign.submittedByName}
                      </CardDescription>
                    </div>

                    {selectedDesign.platformTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedDesign.platformTags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            {PLATFORM_LABELS[tag]}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardHeader>

                  {/* Reviewer Actions */}
                  {canReviewApprovals && (
                    <CardContent className="border-t pt-5 space-y-3 bg-muted/20">
                      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                        Review Decision
                      </label>
                      <Textarea
                        rows={2}
                        value={decisionNote}
                        onChange={(e) => setDecisionNote(e.target.value)}
                        placeholder="Optional approval note, or required revision instructions..."
                      />
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() => handleDecision('approve')}
                          disabled={submitDecision.isPending}
                          className="gap-1.5"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve Submission
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleDecision('request_changes')}
                          disabled={submitDecision.isPending}
                          className="gap-1.5 border-status-revision/40 text-status-revision hover:bg-status-revision-bg"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Request Changes
                        </Button>
                      </div>
                    </CardContent>
                  )}
                </Card>

                {/* Backend-driven Per-Event Readiness Checklist */}
                {parentEvent && (
                  <Card>
                    <CardHeader className="flex flex-row items-start justify-between gap-3">
                      <div>
                        <CardTitle>Event Readiness Checklist — {parentEvent.title}</CardTitle>
                        <CardDescription>
                          Readiness state is provided by the backend approval gate.
                        </CardDescription>
                      </div>
                      {parentEvent.isReadyForMedia ? (
                        <Badge className="gap-1 shrink-0 border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/18 dark:text-emerald-300">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Ready for Media
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="gap-1 shrink-0 border-status-revision/30 bg-status-revision-bg text-status-revision"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          NOT Ready for Media
                        </Badge>
                      )}
                    </CardHeader>
                    <CardContent className="grid gap-2 sm:grid-cols-2">
                      {parentEvent.readinessChecklist.map((chk) => (
                        <div
                          key={chk.id}
                          className="flex items-center justify-between gap-2 rounded-md border bg-muted/25 px-3 py-2 text-xs"
                        >
                          <span className="font-medium truncate">{chk.label}</span>
                          <StatusBadge status={chk.status} compact className="shrink-0" />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* Version History & Feedback Thread */}
                <div className="grid gap-5 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <History className="h-4 w-4 text-primary" />
                        Version History ({selectedDesign.versions.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {selectedDesign.versions
                        .slice()
                        .reverse()
                        .map((ver) => (
                          <div key={ver.id} className="rounded-md border p-3 text-xs space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold text-primary">v{ver.versionNumber}</span>
                              <span className="font-mono text-muted-foreground">{formatDateTime(ver.createdAt)}</span>
                            </div>
                            <p className="font-medium text-foreground truncate">{ver.fileName}</p>
                            <p className="text-muted-foreground">{ver.notes}</p>
                          </div>
                        ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-base">
                        <MessageSquarePlus className="h-4 w-4 text-primary" />
                        Feedback Thread ({selectedDesign.comments.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {selectedDesign.comments.length === 0 ? (
                          <p className="text-xs text-muted-foreground">No comments on this submission yet.</p>
                        ) : (
                          selectedDesign.comments.map((cmt) => (
                            <div key={cmt.id} className="rounded-md border bg-muted/25 p-2.5 text-xs space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold">{cmt.authorName}</span>
                                <span className="text-[10px] text-muted-foreground">
                                  {ROLE_LABELS[cmt.authorRole]} · {formatRelativeTime(cmt.createdAt)}
                                </span>
                              </div>
                              <p className="text-foreground/90">{cmt.body}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="space-y-2 border-t pt-3">
                        <Textarea
                          rows={2}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Add feedback or reply to reviewer..."
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handlePostComment}
                          disabled={!commentText.trim() || addComment.isPending}
                        >
                          Post Comment
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
