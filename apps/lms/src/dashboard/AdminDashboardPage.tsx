import * as React from 'react';
import {
  AlertCircleIcon,
  ArrowRightIcon,
  Avatar,
  Button,
  CheckIcon,
  ClockIcon,
  FileIcon,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  UserIcon,
  cn,
  useToast,
} from '@tamilarasan/aras-ui';
import { EmptyState } from '@tamilarasan/aras-patterns';
import { timeAgo } from '../shared/format';
import { CURRENT_USER, useTrainingStore } from '../training/store';
import { BarList, Delta, LineChart, SegmentedBar, Sparkline } from './charts';
import { CardSkeletons, DashCard, EventList } from './parts';
import {
  ADMIN,
  COURSES,
  DEPARTMENT_COMPLETION,
  EVENTS,
  PERIODS,
  compare,
  feedItem,
  initialFeed,
  learningHours,
  newEnrolments,
  topLearners,
  type Course,
  type FeedItem,
  type Period,
} from './sampleData';
import { formatHours, num, pct, useDashboardLoad } from './store';

const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const SHORT_PERIOD: Record<Period, string> = { '7': '7 days', '14': '14 days', '28': '28 days' };

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

/** Re-render every 30 s so "5 min ago" stays true. */
function useNow(ms = 30_000) {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), ms);
    return () => window.clearInterval(t);
  }, [ms]);
  return now;
}

export function AdminDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const [period, setPeriod] = React.useState<Period>('7');
  const firstName = CURRENT_USER.name.split(' ')[0];

  const header = (
    <div className="flex flex-col gap-[var(--aras-space-md)] sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-[var(--aras-space-2xs)]">
        <p className="text-small text-fg-secondary">{today.format(new Date())}</p>
        <h1 className="text-h2 text-fg">
          {greeting()}, {firstName}
        </h1>
      </div>
      <TabsList aria-label="Period">
        {PERIODS.map((p) => (
          <TabsTrigger key={p.value} value={p.value}>
            <span aria-hidden="true">{SHORT_PERIOD[p.value]}</span>
            <span className="sr-only">{p.label}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  );

  return (
    <Tabs
      kind="pill"
      value={period}
      onValueChange={(v) => setPeriod(v as Period)}
      className="flex flex-col gap-[var(--aras-space-lg)]"
    >
      {header}
      {PERIODS.map((p) => (
        <TabsContent
          key={p.value}
          value={p.value}
          className="mt-0 flex flex-col gap-[var(--aras-space-lg)] focus-visible:outline-0"
        >
          {state === 'error' ? (
            <EmptyState
              size="lg"
              headingLevel="h2"
              title="The dashboard could not load"
              description="Check your connection and try again."
              secondaryAction={{ label: 'Try again', onClick: reload }}
            />
          ) : state === 'loading' ? (
            <div aria-busy="true" aria-label="Loading dashboard" className="flex flex-col gap-[var(--aras-space-md)]">
              <CardSkeletons count={1} className="h-32" />
              <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
                <CardSkeletons count={1} className="h-80 lg:col-span-2" />
                <CardSkeletons count={1} className="h-80" />
              </div>
            </div>
          ) : (
            period === p.value && <Dashboard period={period} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Dashboard({ period }: { period: Period }) {
  const versus = `the previous ${SHORT_PERIOD[period]}`;
  const { current, previous } = React.useMemo(() => compare(period), [period]);
  const sum = (pts: typeof current, k: 'logins' | 'completions') => pts.reduce((a, p) => a + p[k], 0);
  const hours = learningHours(period);
  const totalHours = hours.reduce((a, h) => a + h.hours, 0);
  const enrolled = COURSES.reduce((a, c) => a + c.completed + c.inProgress + c.notStarted, 0);
  const completed = COURSES.reduce((a, c) => a + c.completed, 0);

  return (
    <>
      {/* One strip, four numbers. Each says what changed against the period before. */}
      <section
        aria-label="Key numbers"
        className="grid grid-cols-2 overflow-hidden rounded-card border border-border bg-surface lg:grid-cols-4"
      >
        <Kpi
          label="Sign-ins"
          value={num(sum(current, 'logins'))}
          delta={<Delta now={sum(current, 'logins')} before={sum(previous, 'logins')} versus={versus} />}
          chart={<Sparkline values={current.map((d) => d.logins)} />}
        />
        <Kpi
          label="Course completions"
          value={num(sum(current, 'completions'))}
          delta={<Delta now={sum(current, 'completions')} before={sum(previous, 'completions')} versus={versus} />}
          chart={<Sparkline values={current.map((d) => d.completions)} />}
        />
        <Kpi
          label="Completion rate"
          value={`${pct(completed, enrolled)}%`}
          note={`${num(completed)} of ${num(enrolled)} enrolments`}
          chart={
            <div aria-hidden="true" className="h-1.5 w-24 overflow-hidden rounded-pill bg-chart-track">
              <div className="h-full rounded-pill bg-chart-1" style={{ width: `${pct(completed, enrolled)}%` }} />
            </div>
          }
        />
        <Kpi
          label="Learning time per learner"
          value={formatHours(totalHours)}
          note={`${pct(hours[0]!.hours, totalHours)}% of it e-learning`}
        />
      </section>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <NeedsAttention className="lg:col-span-2" />
        <LiveActivity />
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <DashCard title="Engagement" className="lg:col-span-2">
          <LineChart
            title={`Sign-ins and course completions per day, ${PERIODS.find((p) => p.value === period)!.label.toLowerCase()}`}
            labels={current.map((p) => short.format(p.date))}
            longLabels={current.map((p) => long.format(p.date))}
            series={[
              { name: 'Sign-ins', color: 'chart-1', values: current.map((p) => p.logins) },
              { name: 'Completions', color: 'chart-2', values: current.map((p) => p.completions) },
            ]}
          />
        </DashCard>
        <div className="flex flex-col gap-[var(--aras-space-md)]">
          <DashCard title="Learning time by format" description="Hours per learner" className="flex-1">
            <BarList
              label="Learning hours per learner, by format"
              items={hours.map((h) => ({ label: h.label, value: h.hours }))}
              format={formatHours}
            />
          </DashCard>
          <DashCard title="Top learners" description="Most points this period" className="flex-1">
            <ol className="flex flex-col divide-y divide-border">
              {topLearners(period).map((l, i) => (
                <li
                  key={l.name}
                  className="flex items-center gap-[var(--aras-space-sm)] py-[var(--aras-space-xs)] first:pt-0 last:pb-0"
                >
                  <span className="w-4 text-small font-semibold tabular-nums text-fg-secondary">{i + 1}</span>
                  <span aria-hidden="true" className="flex">
                    <Avatar name={l.name} size="sm" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-small font-medium text-fg">{l.name}</span>
                  <span className="text-small font-semibold tabular-nums text-fg">
                    {num(l.points)} <span className="font-normal text-fg-secondary">pts</span>
                  </span>
                </li>
              ))}
            </ol>
          </DashCard>
        </div>
      </div>

      <CoursesTable period={period} />

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-2">
        <DashCard title="Completion by department" description="Share of assigned courses completed">
          <BarList
            label="Completion by department"
            items={DEPARTMENT_COMPLETION.map((d) => ({ key: d.department, label: d.department, value: d.percent }))}
            format={(v) => `${v}%`}
          />
        </DashCard>
        <DashCard title="Coming up">
          <EventList events={EVENTS} />
        </DashCard>
      </div>
    </>
  );
}

function Kpi({
  label,
  value,
  delta,
  note,
  chart,
}: {
  label: string;
  value: string;
  delta?: React.ReactNode;
  note?: string;
  chart?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--aras-space-xs)] border-border p-[var(--aras-space-md)] [&:nth-child(-n+2)]:border-b odd:border-r lg:border-r lg:[&:nth-child(-n+2)]:border-b-0 lg:last:border-r-0 sm:p-[var(--aras-space-lg)]">
      <h2 className="text-small font-medium text-fg-secondary">{label}</h2>
      <div className="flex flex-wrap items-end justify-between gap-[var(--aras-space-xs)]">
        <div className="flex flex-col gap-[var(--aras-space-2xs)]">
          <p className="text-h2 font-semibold tabular-nums leading-none text-fg">{value}</p>
          {delta ?? <p className="text-caption text-fg-secondary">{note}</p>}
        </div>
        {chart && <div className="hidden sm:block">{chart}</div>}
      </div>
    </div>
  );
}

// ---- Needs attention ----------------------------------------------------------

type ActionId = 'overdue' | 'expiring' | 'idle';

function NeedsAttention({ className }: { className?: string }) {
  const toast = useToast();
  const { requests } = useTrainingStore();
  const now = useNow();
  const [busy, setBusy] = React.useState<ActionId | null>(null);
  const [done, setDone] = React.useState<Partial<Record<ActionId, Date>>>({});
  const { attention } = ADMIN;

  const pending = requests.filter((r) => r.status === 'pending').sort((a, b) => a.submittedOn.localeCompare(b.submittedOn));
  const oldest = pending[0];

  const act = (id: ActionId, title: string) => {
    setBusy(id);
    window.setTimeout(() => {
      setBusy(null);
      setDone((d) => ({ ...d, [id]: new Date() }));
      toast({ title, intent: 'success' });
    }, 700);
  };

  const rows: {
    id: string;
    icon: React.ReactNode;
    tone: 'brand' | 'danger' | 'warning' | 'neutral';
    title: string;
    note: string;
    action: React.ReactNode;
  }[] = [
    {
      id: 'requests',
      icon: <FileIcon />,
      tone: 'brand',
      title: pending.length
        ? `${pending.length} training ${pending.length === 1 ? 'request is' : 'requests are'} waiting for you`
        : 'All training requests are reviewed',
      note: oldest ? `Oldest: ${oldest.title}, sent ${timeAgo(`${oldest.submittedOn}T09:30:00`, now)}` : 'Nothing to do',
      action: pending.length ? (
        <Button asChild variant="secondary" size="sm">
          <a href="#/admin/training-requests">Review</a>
        </Button>
      ) : null,
    },
    {
      id: 'overdue',
      icon: <AlertCircleIcon />,
      tone: 'danger',
      title: `${num(attention.overdueUsers)} learners are past a due date`,
      note: 'Most are in Compliance and ethics',
      action: (
        <RowAction
          id="overdue"
          label="Send reminder"
          busy={busy}
          done={done.overdue}
          now={now}
          onClick={() => act('overdue', `Reminder sent to ${attention.overdueUsers} learners`)}
        />
      ),
    },
    {
      id: 'expiring',
      icon: <ClockIcon />,
      tone: 'warning',
      title: `${attention.expiringCourses} courses close in the next 7 days`,
      note: 'Some learners have not finished them yet',
      action: (
        <RowAction
          id="expiring"
          label="Notify learners"
          busy={busy}
          done={done.expiring}
          now={now}
          onClick={() => act('expiring', 'Learners in closing courses notified')}
        />
      ),
    },
    {
      id: 'idle',
      icon: <UserIcon />,
      tone: 'neutral',
      title: `${num(attention.idleUsers)} learners have not signed in for 7 days`,
      note: `${num(attention.notEnrolledUsers)} more have no course assigned`,
      action: (
        <RowAction
          id="idle"
          label="Send a nudge"
          busy={busy}
          done={done.idle}
          now={now}
          onClick={() => act('idle', `Nudge sent to ${attention.idleUsers} learners`)}
        />
      ),
    },
  ];

  const open = rows.filter((r) => (r.id === 'requests' ? pending.length > 0 : !done[r.id as ActionId])).length;

  return (
    <DashCard
      title="Needs your attention"
      className={className}
      action={
        <span className="rounded-pill bg-surface-sunken px-[var(--aras-space-xs)] text-caption font-semibold tabular-nums text-fg-secondary">
          {open} open
        </span>
      }
    >
      <ul className="flex flex-col divide-y divide-border">
        {rows.map((r) => (
          <li
            key={r.id}
            className="grid grid-cols-[auto_1fr] items-center gap-x-[var(--aras-space-sm)] gap-y-[var(--aras-space-xs)] py-[var(--aras-space-md)] first:pt-0 last:pb-0 sm:flex"
          >
            <span
              aria-hidden="true"
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-control [&>svg]:size-4',
                r.tone === 'danger' && 'bg-danger-bg text-danger-fg',
                r.tone === 'warning' && 'bg-warning-bg text-warning-fg',
                r.tone === 'brand' && 'bg-brand-subtle text-brand',
                r.tone === 'neutral' && 'bg-surface-sunken text-fg-secondary',
              )}
            >
              {r.icon}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-small font-medium text-fg">{r.title}</span>
              <span className="text-caption text-fg-secondary">{r.note}</span>
            </span>
            <span className="col-start-2 flex shrink-0 sm:ml-auto">{r.action}</span>
          </li>
        ))}
      </ul>
    </DashCard>
  );
}

function RowAction({
  id,
  label,
  busy,
  done,
  now,
  onClick,
}: {
  id: ActionId;
  label: string;
  busy: ActionId | null;
  done?: Date;
  now: Date;
  onClick: () => void;
}) {
  if (done)
    return (
      <span className="flex items-center gap-1 text-caption text-success-fg">
        <CheckIcon aria-hidden="true" className="size-4" />
        Sent {timeAgo(done, now)}
      </span>
    );
  return (
    <Button
      variant="tertiary"
      size="sm"
      loading={busy === id}
      disabled={busy !== null && busy !== id}
      onClick={onClick}
      className="max-sm:-ml-3"
    >
      {label}
    </Button>
  );
}

// ---- Live activity ----------------------------------------------------------------

function LiveActivity() {
  const now = useNow();
  const [items, setItems] = React.useState<FeedItem[]>(() => initialFeed());
  const step = React.useRef(200);

  // A new event about every 20 seconds, so the feed feels alive. No animation: the list just updates.
  React.useEffect(() => {
    const t = window.setInterval(() => {
      step.current += 1;
      setItems((list) => [feedItem(step.current, new Date()), ...list].slice(0, 5));
    }, 20_000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <DashCard
      title="Live activity"
      action={
        <span className="flex items-center gap-1.5 text-caption font-medium text-success-fg">
          <span aria-hidden="true" className="size-2 rounded-pill bg-success-fg motion-safe:animate-pulse" />
          Live
        </span>
      }
    >
      <ol aria-label="Latest learner activity" className="flex flex-col">
        {items.map((f, i) => (
          <li key={f.id} className="relative flex gap-[var(--aras-space-sm)] pb-[var(--aras-space-sm)] last:pb-0">
            {i < items.length - 1 && (
              <span aria-hidden="true" className="absolute bottom-0 left-4 top-9 w-px -translate-x-1/2 bg-border" />
            )}
            <span aria-hidden="true" className="flex">
              <Avatar name={f.who} size="sm" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col pt-0.5">
              <span className="text-small text-fg">
                <span className="font-semibold">{f.who}</span> {f.verb} <span className="font-medium">{f.what}</span>
              </span>
              <time dateTime={f.at.toISOString()} className="text-caption text-fg-secondary">
                {timeAgo(f.at, now)}
              </time>
            </span>
          </li>
        ))}
      </ol>
    </DashCard>
  );
}

// ---- Courses ---------------------------------------------------------------------

const FORMAT_TONE: Record<Course['format'], string> = {
  'E-learning': 'bg-brand-subtle text-brand',
  Virtual: 'bg-success-bg text-success-fg',
  Classroom: 'bg-warning-bg text-warning-fg',
};

function CoursesTable({ period }: { period: Period }) {
  const toast = useToast();
  const [open, setOpen] = React.useState<Course | null>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const versus = `the previous ${SHORT_PERIOD[period]}`;
  const rows = [...COURSES].sort((a, b) => newEnrolments(b, period).now - newEnrolments(a, period).now);

  return (
    <section aria-labelledby="courses-heading" className="flex flex-col gap-[var(--aras-space-sm)]">
      <div className="flex items-baseline justify-between gap-[var(--aras-space-sm)]">
        <h2 id="courses-heading" className="text-h4 text-fg">
          Most active courses
        </h2>
        <p className="text-caption text-fg-secondary">Sorted by new enrolments</p>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead className="hidden md:table-cell">Owner</TableHead>
            <TableHead className="text-right">Learners</TableHead>
            <TableHead className="w-40">Completion</TableHead>
            <TableHead className="text-right">New, {SHORT_PERIOD[period]}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((c) => {
            const total = c.completed + c.inProgress + c.notStarted;
            const e = newEnrolments(c, period);
            return (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-[var(--aras-space-sm)]">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-control text-caption font-bold',
                        FORMAT_TONE[c.format],
                      )}
                    >
                      {c.title
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0]!.toUpperCase())
                        .join('')}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <button
                        type="button"
                        onClick={(ev) => {
                          opener.current = ev.currentTarget;
                          setOpen(c);
                        }}
                        className="truncate rounded-control text-left font-medium text-fg hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      >
                        {c.title}
                      </button>
                      <span className="text-caption text-fg-secondary">
                        {c.category} · {c.format}
                        {c.mandatory && ' · Mandatory'}
                      </span>
                    </span>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <span className="flex items-center gap-[var(--aras-space-xs)]">
                    <span aria-hidden="true" className="flex">
                      <Avatar name={c.owner} size="xs" />
                    </span>
                    {c.owner}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">{num(total)}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-[var(--aras-space-xs)]">
                    <span aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-pill bg-chart-track">
                      <span className="block h-full rounded-pill bg-chart-1" style={{ width: `${pct(c.completed, total)}%` }} />
                    </span>
                    <span className="w-10 text-right tabular-nums">{pct(c.completed, total)}%</span>
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <span className="flex items-center justify-end gap-[var(--aras-space-xs)] tabular-nums">
                    {num(e.now)}
                    <Delta now={e.now} before={e.before} versus={versus} />
                  </span>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        {open && (
          <SheetContent
            onCloseAutoFocus={(ev) => {
              ev.preventDefault();
              opener.current?.focus();
            }}
          >
            <SheetHeader>
              <SheetTitle>{open.title}</SheetTitle>
              <SheetDescription>
                {open.id} · {open.category} · {open.format}
                {open.mandatory && ' · Mandatory'}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="flex flex-col gap-[var(--aras-space-lg)]">
              <dl className="grid grid-cols-3 gap-[var(--aras-space-sm)]">
                {[
                  ['Learners', num(open.completed + open.inProgress + open.notStarted)],
                  ['Completed', `${pct(open.completed, open.completed + open.inProgress + open.notStarted)}%`],
                  [`New, ${SHORT_PERIOD[period]}`, num(newEnrolments(open, period).now)],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex flex-col gap-[var(--aras-space-2xs)] rounded-control bg-surface-sunken p-[var(--aras-space-sm)]"
                  >
                    <dt className="text-caption text-fg-secondary">{k}</dt>
                    <dd className="text-h4 font-semibold tabular-nums text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-col gap-[var(--aras-space-sm)]">
                <h3 className="text-small font-semibold text-fg">Where learners are</h3>
                <SegmentedBar
                  label={`${open.title}: learners by status`}
                  parts={[
                    { label: 'Completed', value: open.completed, tone: 'strong' },
                    { label: 'In progress', value: open.inProgress, tone: 'subtle' },
                    { label: 'Not started', value: open.notStarted, tone: 'track' },
                  ]}
                />
              </div>
              <div className="flex items-center gap-[var(--aras-space-sm)]">
                <Avatar name={open.owner} size="md" />
                <span className="flex flex-col">
                  <span className="text-small font-medium text-fg">{open.owner}</span>
                  <span className="text-caption text-fg-secondary">Course owner</span>
                </span>
              </div>
            </SheetBody>
            <SheetFooter>
              <Button variant="secondary" onClick={() => setOpen(null)}>
                Close
              </Button>
              <Button
                rightIcon={<ArrowRightIcon />}
                onClick={() => {
                  toast({ title: `Reminder sent to ${open.notStarted} learners`, intent: 'success' });
                  setOpen(null);
                }}
              >
                Remind {open.notStarted} not started
              </Button>
            </SheetFooter>
          </SheetContent>
        )}
      </Sheet>
    </section>
  );
}
