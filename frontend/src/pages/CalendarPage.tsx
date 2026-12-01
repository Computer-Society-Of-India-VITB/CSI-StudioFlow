import { useMemo, useState } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer, type View } from 'react-big-calendar';
import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  endOfYear,
  format,
  getDay,
  isSameDay,
  isSameMonth,
  parse,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { CalendarDays, CalendarX2, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import '@/styles/calendar.css';
import { EventFormModal } from '@/components/calendar/EventFormModal';
import { EventSidePanel } from '@/components/calendar/EventSidePanel';
import { CategoryBadge } from '@/components/shared/CategoryBadge';
import { PageTransition } from '@/components/shared/MotionPrimitives';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState, ErrorState, PageLoadingState } from '@/components/shared/StateViews';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRole } from '@/hooks/useAuth';
import { useEvents } from '@/hooks/useQueries';
import { STATUS_CONFIG, WORKFLOW_STATUSES } from '@/lib/status';
import { cn, formatShortDate, formatTimeShort } from '@/lib/utils';
import type { StudioEvent } from '@/types';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales: { 'en-US': enUS },
});

type CalendarViewMode = 'month' | 'week' | 'day' | 'year';

interface CalendarEventItem {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource: StudioEvent;
}

export function CalendarPage() {
  const { canManageEvents } = useRole();
  const { data: events = [], isLoading, isError, refetch } = useEvents();

  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date('2026-12-01T09:00:00Z'));
  const [selectedEvent, setSelectedEvent] = useState<StudioEvent | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<StudioEvent | null>(null);
  const [slotDate, setSlotDate] = useState<Date | null>(null);

  const calendarItems = useMemo<CalendarEventItem[]>(
    () =>
      events.map((evt) => ({
        id: evt.id,
        title: evt.title,
        start: parseISO(evt.startDate),
        end: parseISO(evt.endDate),
        resource: evt,
      })),
    [events]
  );

  const monthEvents = useMemo(
    () =>
      events
        .filter((e) => isSameMonth(parseISO(e.startDate), currentDate))
        .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    [events, currentDate]
  );

  const handleNavigate = (direction: 'prev' | 'next' | 'today') => {
    if (direction === 'today') {
      setCurrentDate(new Date('2026-11-26T09:00:00Z'));
      return;
    }
    const delta = direction === 'next' ? 1 : -1;
    if (viewMode === 'month') setCurrentDate((d) => (delta > 0 ? addMonths(d, 1) : subMonths(d, 1)));
    else if (viewMode === 'week') setCurrentDate((d) => (delta > 0 ? addWeeks(d, 1) : subWeeks(d, 1)));
    else if (viewMode === 'day') setCurrentDate((d) => (delta > 0 ? addDays(d, 1) : subDays(d, 1)));
    else setCurrentDate((d) => (delta > 0 ? addYears(d, 1) : subYears(d, 1)));
  };

  const openNewModal = (date?: Date) => {
    setEditingEvent(null);
    setSlotDate(date ?? currentDate);
    setModalOpen(true);
  };

  const openEventPanel = (evt: StudioEvent) => {
    setSelectedEvent(evt);
    setPanelOpen(true);
  };

  if (isLoading) return <PageLoadingState cards={4} />;
  if (isError) return <ErrorState title="Unable to load calendar" onRetry={() => refetch()} />;

  const headerLabel =
    viewMode === 'year'
      ? format(currentDate, 'yyyy')
      : viewMode === 'day'
        ? format(currentDate, 'EEEE, MMM d, yyyy')
        : format(currentDate, 'MMMM yyyy');

  return (
    <PageTransition>
      <div className="space-y-5">
        <PageHeader
          title="Content Calendar"
          description="Track scheduled chapter events, content deadlines, and production status."
          actions={
            canManageEvents && (
              <Button onClick={() => openNewModal()}>
                <Plus className="h-4 w-4" />
                Schedule Event
              </Button>
            )
          }
        />

        {/* Calendar Controls & Status Legend */}
        <Card className="p-3.5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => handleNavigate('prev')} aria-label="Previous period">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleNavigate('today')}>
                Today
              </Button>
              <Button variant="outline" size="icon" onClick={() => handleNavigate('next')} aria-label="Next period">
                <ChevronRight className="h-4 w-4" />
              </Button>
              <h2 className="ml-2 font-display text-lg font-semibold">{headerLabel}</h2>
            </div>

            <div className="inline-flex rounded-md border bg-muted p-1 self-start">
              {(['month', 'week', 'day', 'year'] as CalendarViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'rounded-sm px-3 py-1 text-xs font-medium capitalize transition-all',
                    viewMode === mode ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t pt-3 text-xs text-muted-foreground">
            {WORKFLOW_STATUSES.map((st) => {
              const cfg = STATUS_CONFIG[st];
              const Icon = cfg.icon;
              return (
                <span key={st} className="inline-flex items-center gap-1.5">
                  <span className={cn('h-2 w-2 rounded-full', cfg.dotClass)} />
                  <Icon className="h-3 w-3 opacity-80" />
                  <span>{cfg.label}</span>
                </span>
              );
            })}
          </div>
        </Card>

        {/* Calendar + Month Agenda Split for Density */}
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="xl:col-span-9 min-w-0">
            {viewMode === 'year' ? (
              <YearViewGrid
                yearDate={currentDate}
                events={events}
                onSelectMonth={(m) => {
                  setCurrentDate(m);
                  setViewMode('month');
                }}
                onSelectEvent={openEventPanel}
              />
            ) : (
              <Card className="csi-calendar p-3 overflow-x-auto">
                <div className="min-w-[640px] h-[640px]">
                  <BigCalendar
                    localizer={localizer}
                    events={calendarItems}
                    view={viewMode as View}
                    date={currentDate}
                    onNavigate={setCurrentDate}
                    onView={(next) => setViewMode(next as CalendarViewMode)}
                    toolbar={false}
                    popup
                    selectable={canManageEvents}
                    onSelectEvent={(item) => openEventPanel(item.resource)}
                    onSelectSlot={(slot) => {
                      if (canManageEvents) openNewModal(slot.start);
                    }}
                    components={{
                      event: ({ event }) => {
                        const cfg = STATUS_CONFIG[event.resource.status];
                        return (
                          <div
                            className={cn(
                              'flex items-center gap-1.5 truncate rounded-sm px-1.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-90',
                              cfg.calendarClass
                            )}
                          >
                            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', cfg.dotClass)} />
                            <span className="font-mono text-[10px] opacity-75 shrink-0">
                              {formatTimeShort(event.start)}
                            </span>
                            <span className="truncate">{event.title}</span>
                          </div>
                        );
                      },
                    }}
                  />
                </div>
              </Card>
            )}
          </div>

          {/* Month Schedule Rail — eliminates sparse whitespace and surfaces upcoming items */}
          <Card className="xl:col-span-3 flex flex-col">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="h-4 w-4 text-sky-500" />
                {format(currentDate, 'MMMM')} Schedule
              </CardTitle>
              <CardDescription>{monthEvents.length} scheduled event(s)</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 p-3.5 space-y-2.5 overflow-y-auto max-h-[600px]">
              {monthEvents.length === 0 ? (
                <EmptyState
                  icon={<CalendarX2 className="h-5 w-5" />}
                  title="No events this month"
                  description="Pick another month or schedule a new CSI event on the calendar."
                  action={
                    canManageEvents ? (
                      <Button size="sm" onClick={() => openNewModal()}>
                        <Plus className="h-3.5 w-3.5" />
                        Schedule Event
                      </Button>
                    ) : undefined
                  }
                  className="border-0 shadow-none p-4"
                />
              ) : (
                monthEvents.map((evt) => (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => openEventPanel(evt)}
                    className="w-full rounded-md border bg-muted/35 p-3 text-left space-y-2 transition-all hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-muted/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatShortDate(evt.startDate)}
                      </span>
                      <StatusBadge status={evt.status} compact />
                    </div>
                    <p className="font-display text-sm font-semibold leading-snug">{evt.title}</p>
                    <div className="flex items-center justify-between gap-2">
                      <CategoryBadge category={evt.category} />
                      <span className="font-mono text-[11px] text-muted-foreground">{evt.progressPercent}%</span>
                    </div>
                  </button>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <EventSidePanel
          event={selectedEvent}
          open={panelOpen}
          onOpenChange={setPanelOpen}
          onEdit={(evt) => {
            setPanelOpen(false);
            setEditingEvent(evt);
            setModalOpen(true);
          }}
        />

        <EventFormModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          editingEvent={editingEvent}
          defaultDate={slotDate}
        />
      </div>
    </PageTransition>
  );
}

function YearViewGrid({
  yearDate,
  events,
  onSelectMonth,
  onSelectEvent,
}: {
  yearDate: Date;
  events: StudioEvent[];
  onSelectMonth: (monthDate: Date) => void;
  onSelectEvent: (evt: StudioEvent) => void;
}) {
  const months = eachMonthOfInterval({
    start: startOfYear(yearDate),
    end: endOfYear(yearDate),
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {months.map((monthDate) => {
        const days = eachDayOfInterval({
          start: startOfMonth(monthDate),
          end: endOfMonth(monthDate),
        });
        const leadingOffset = getDay(startOfMonth(monthDate));
        const monthEvents = events.filter((e) => isSameMonth(parseISO(e.startDate), monthDate));

        return (
          <Card key={monthDate.toISOString()} className="p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectMonth(monthDate)}
                className="font-display text-sm font-semibold hover:text-primary transition-colors"
              >
                {format(monthDate, 'MMMM')}
              </button>
              <span className="font-mono text-[11px] text-muted-foreground">{monthEvents.length} events</span>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-muted-foreground">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
              {Array.from({ length: leadingOffset }).map((_, i) => (
                <span key={`pad-${i}`} />
              ))}
              {days.map((day) => {
                const dayEvents = monthEvents.filter((e) => isSameDay(parseISO(e.startDate), day));
                const firstEvent = dayEvents[0];
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => (firstEvent ? onSelectEvent(firstEvent) : onSelectMonth(monthDate))}
                    className={cn(
                      'relative flex h-6 w-full items-center justify-center rounded-sm text-[11px] transition-colors hover:bg-muted',
                      firstEvent && 'font-semibold text-foreground bg-accent'
                    )}
                    title={dayEvents.map((e) => e.title).join(', ') || undefined}
                  >
                    {format(day, 'd')}
                    {dayEvents.length > 0 && (
                      <span className="absolute bottom-0.5 flex gap-0.5">
                        {dayEvents.slice(0, 3).map((e) => (
                          <span
                            key={e.id}
                            className={cn('h-1 w-1 rounded-full', STATUS_CONFIG[e.status].dotClass)}
                          />
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
