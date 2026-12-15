import * as React from 'react';
import { AlertCircleIcon, Avatar, CalendarIcon, ClockIcon, FileIcon, Select, UserIcon, cn } from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader, StatsCard } from '@tamilarasan/aras-patterns';
import { useTrainingStore } from '../training/store';
import { BarList, LineChart, SegmentedBar } from './charts';
import { CardSkeletons, DashCard, EventList } from './parts';
import { ADMIN, EVENTS, PERIODS, activity, topLearners, learningHours, trendingCourses, type Period } from './sampleData';
import { formatHours, num, pct, useDashboardLoad } from './store';

const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

export function AdminDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const { requests } = useTrainingStore();
  const [period, setPeriod] = React.useState<Period>('7');
  const periodLabel = PERIODS.find((p) => p.value === period)!.label.toLowerCase();

  const points = React.useMemo(() => activity(period), [period]);
  const hours = learningHours(period);
  const totalHours = hours.reduce((a, h) => a + h.hours, 0);
  const pending = requests.filter((r) => r.status === 'pending').length;
  const { users, enrolments, catalogue, ilt, attention, gamification } = ADMIN;
  const enrolled = enrolments.completed + enrolments.inProgress + enrolments.notStarted;

  const header = (
    <PageHeader
      title="Dashboard"
      description="How learning is going across the organisation."
      breadcrumbs={[{ label: 'Admin' }, { label: 'Dashboard' }]}
    />
  );

  if (state === 'error')
    return (
      <>
        {header}
        <EmptyState
          size="lg"
          headingLevel="h2"
          title="The dashboard could not load"
          description="Check your connection and try again."
          secondaryAction={{ label: 'Try again', onClick: reload }}
        />
      </>
    );

  if (state === 'loading')
    return (
      <>
        {header}
        <div
          className="grid grid-cols-2 gap-[var(--aras-space-md)] lg:grid-cols-4"
          aria-busy="true"
          aria-label="Loading dashboard"
        >
          <CardSkeletons count={4} className="h-28" />
        </div>
        <div className="grid gap-[var(--aras-space-md)] lg:grid-cols-3">
          <CardSkeletons count={3} />
        </div>
      </>
    );

  const attentionRows = [
    {
      label: 'Training requests to review',
      note: 'Waiting for your decision',
      value: pending,
      icon: <FileIcon />,
      href: '#/admin/training-requests',
      tone: 'brand',
    },
    {
      label: 'Overdue learners',
      note: 'Past a course due date',
      value: attention.overdueUsers,
      icon: <AlertCircleIcon />,
      tone: 'danger',
    },
    {
      label: 'Courses expiring in 7 days',
      note: 'Learners still in progress',
      value: attention.expiringCourses,
      icon: <ClockIcon />,
      tone: 'warning',
    },
    { label: 'Idle learners', note: 'No sign-in in the last 7 days', value: attention.idleUsers, icon: <UserIcon /> },
    { label: 'Learners not enrolled', note: 'No course assigned yet', value: attention.notEnrolledUsers, icon: <UserIcon /> },
    {
      label: 'Courses with no learners',
      note: 'Published but not assigned',
      value: attention.emptyCourses,
      icon: <CalendarIcon />,
    },
  ] as const;

  return (
    <>
      {header}

      {/* Right now: totals that do not depend on the period filter. */}
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          label="Active learners"
          value={num(users.active)}
          layout="progress"
          percent={pct(users.active, users.total)}
          comparison={`${pct(users.active, users.total)}% of ${num(users.total)} users`}
        />
        <StatsCard
          label="Course completion"
          value={`${pct(enrolments.completed, enrolled)}%`}
          layout="ring"
          percent={pct(enrolments.completed, enrolled)}
          comparison={`${num(enrolments.completed)} of ${num(enrolled)} enrolments`}
        />
        <StatsCard label="Signed in now" value={num(users.live)} comparison="Learners using the platform" />
        <StatsCard
          label="Achievements"
          value={num(gamification.certificates)}
          comparison={`Certificates issued, plus ${num(gamification.badges)} badges`}
        />
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <DashCard title="Needs attention" description="Start here: these need an action." className="lg:col-span-2">
          <ul className="grid grid-cols-1 gap-x-[var(--aras-space-lg)] md:grid-cols-2 md:grid-flow-col md:grid-rows-3 [&>li]:border-b [&>li]:border-border [&>li:last-child]:border-b-0 md:[&>li:nth-child(3n)]:border-b-0">
            {attentionRows.map((r) => {
              const body = (
                <>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-control [&>svg]:size-4',
                      'tone' in r && r.tone === 'danger'
                        ? 'bg-danger-bg text-danger-fg'
                        : 'tone' in r && r.tone === 'warning'
                          ? 'bg-warning-bg text-warning-fg'
                          : 'tone' in r && r.tone === 'brand'
                            ? 'bg-brand-subtle text-brand'
                            : 'bg-surface-sunken text-fg-secondary',
                    )}
                  >
                    {r.icon}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className={cn('text-small font-medium', 'href' in r ? 'text-link group-hover:underline' : 'text-fg')}>
                      {r.label}
                    </span>
                    <span className="text-caption text-fg-secondary">{r.note}</span>
                  </span>
                  <span className="text-h4 font-semibold tabular-nums text-fg">{num(r.value)}</span>
                </>
              );
              return (
                <li key={r.label}>
                  {'href' in r ? (
                    <a
                      href={r.href}
                      className="group flex items-center gap-[var(--aras-space-sm)] rounded-control py-[var(--aras-space-sm)] focus-visible:outline-2 focus-visible:outline-focus"
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="flex items-center gap-[var(--aras-space-sm)] py-[var(--aras-space-sm)]">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </DashCard>

        <DashCard title="Enrolment status" description={`${num(enrolled)} course enrolments`}>
          <SegmentedBar
            label="Enrolments by status"
            parts={[
              { label: 'Completed', value: enrolments.completed, tone: 'strong' },
              { label: 'In progress', value: enrolments.inProgress, tone: 'subtle' },
              { label: 'Not started', value: enrolments.notStarted, tone: 'track' },
            ]}
          />
        </DashCard>
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <DashCard
          title="Course catalogue"
          description={`${num(catalogue.total)} courses, ${num(catalogue.mandatory)} of them mandatory`}
          className="lg:col-span-2"
        >
          <dl className="grid grid-cols-2 gap-[var(--aras-space-sm)] sm:grid-cols-3">
            {[
              ['Active courses', catalogue.active],
              ['Upcoming', catalogue.upcoming],
              ['Hidden', catalogue.hidden],
              ['Expired', catalogue.expired],
              ['Classroom done', ilt.completed],
              ['Classroom next', ilt.upcoming],
            ].map(([k, v]) => (
              <div
                key={k}
                className="flex flex-col gap-[var(--aras-space-2xs)] rounded-control bg-surface-sunken p-[var(--aras-space-sm)]"
              >
                <dt className="text-caption text-fg-secondary">{k}</dt>
                <dd className="text-h4 font-semibold tabular-nums text-fg">{num(v as number)}</dd>
              </div>
            ))}
          </dl>
        </DashCard>
        <DashCard title="Upcoming events" description="Next two weeks" className="lg:row-span-1">
          <EventList events={EVENTS.slice(0, 3)} />
        </DashCard>
      </div>

      {/* Over time: everything in this section follows the period filter. */}
      <section aria-labelledby="activity-heading" className="flex flex-col gap-[var(--aras-space-md)] pt-[var(--aras-space-sm)]">
        <h2 id="activity-heading" className="text-h4 text-fg">
          Activity
        </h2>
        <div className="flex flex-wrap items-end gap-[var(--aras-space-sm)]">
          <div className="w-full sm:w-48">
            <Select label="Period" value={period} onChange={(e) => setPeriod(e.target.value as Period)} options={PERIODS} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
          <DashCard title="Sign-ins and completions" description={`Per day, ${periodLabel}`} className="lg:col-span-2">
            <LineChart
              title={`Sign-ins and course completions per day, ${periodLabel}`}
              labels={points.map((p) => short.format(p.date))}
              longLabels={points.map((p) => long.format(p.date))}
              series={[
                { name: 'Sign-ins', color: 'chart-1', values: points.map((p) => p.logins) },
                { name: 'Completions', color: 'chart-2', values: points.map((p) => p.completions) },
              ]}
            />
          </DashCard>
          <DashCard title="Learning hours" description={`Per learner, ${periodLabel}`}>
            <p className="mb-[var(--aras-space-md)] text-h2 font-semibold tabular-nums text-fg">{formatHours(totalHours)}</p>
            <BarList
              label="Learning hours by format"
              items={hours.map((h) => ({ label: h.label, value: h.hours }))}
              format={formatHours}
            />
          </DashCard>
        </div>
        <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-2">
          <DashCard title="Trending courses" description={`New enrolments, ${periodLabel}`}>
            <BarList
              ordered
              label="Courses with the most new enrolments"
              items={trendingCourses(period).map((c) => ({ label: c.title, value: c.enrolments }))}
              format={num}
            />
          </DashCard>
          <DashCard title="Top learners" description={`Most points, ${periodLabel}`}>
            <ol className="flex flex-col divide-y divide-border">
              {topLearners(period).map((l, i) => (
                <li
                  key={l.name}
                  className="flex items-center gap-[var(--aras-space-sm)] py-[var(--aras-space-sm)] first:pt-0 last:pb-0"
                >
                  <span className="w-4 text-small font-semibold tabular-nums text-fg-secondary">{i + 1}</span>
                  <span aria-hidden="true" className="flex">
                    <Avatar name={l.name} size="sm" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-small font-medium text-fg">{l.name}</span>
                    <span className="text-caption text-fg-secondary">Level {l.level}</span>
                  </span>
                  <span className="text-small font-semibold tabular-nums text-fg">
                    {num(l.points)} <span className="font-normal text-fg-secondary">pts</span>
                  </span>
                </li>
              ))}
            </ol>
          </DashCard>
        </div>
      </section>
    </>
  );
}
