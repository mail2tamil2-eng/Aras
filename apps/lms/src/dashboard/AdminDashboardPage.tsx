import * as React from 'react';
import {
  AlertCircleIcon,
  Avatar,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  FileIcon,
  PlayIcon,
  Select,
  SparkleIcon,
  UserIcon,
  XCircleIcon,
  cn,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { BG, BarList, ColumnChart, Donut, LineChart, type SeriesColor } from './charts';
import { CardSkeletons, DashCard, EventList } from './parts';
import { ADMIN, EVENTS, PERIODS, activity, learningHours, topLearners, trendingCourses, type Period } from './sampleData';
import { formatHours, num, useDashboardLoad } from './store';

const short = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

type Tint = 'blue' | 'green' | 'cyan' | 'violet' | 'amber' | 'red';
// Full class names so Tailwind can find them.
const TINT: Record<Tint, string> = {
  blue: 'bg-tint-blue',
  green: 'bg-tint-green',
  cyan: 'bg-tint-cyan',
  violet: 'bg-tint-violet',
  amber: 'bg-tint-amber',
  red: 'bg-tint-red',
};

/** A number on a soft tinted tile. The tint groups tiles; the label says what the number is. */
function Tile({ value, label, tint }: { value: number | string; label: string; tint: Tint }) {
  return (
    <div className={cn('flex flex-col gap-0.5 rounded-control px-[var(--aras-space-sm)] py-[var(--aras-space-sm)]', TINT[tint])}>
      <dt className="order-2 text-small text-fg-secondary">{label}</dt>
      <dd className="order-1 text-h4 tabular-nums text-fg">{typeof value === 'number' ? num(value) : value}</dd>
    </div>
  );
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="text-body font-semibold text-fg">{children}</h3>;
}

/** A row with an icon, a label and a big number, for the "at risk" lists. */
function RiskRow({
  icon,
  label,
  note,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  note?: string;
  value: number;
  tone: 'danger' | 'warning' | 'neutral';
}) {
  return (
    <li className="flex items-center gap-[var(--aras-space-sm)] rounded-control bg-surface-sunken px-[var(--aras-space-md)] py-[var(--aras-space-sm)]">
      <span
        aria-hidden="true"
        className={cn(
          'flex shrink-0 [&>svg]:size-5',
          tone === 'danger' ? 'text-danger-fg' : tone === 'warning' ? 'text-warning-fg' : 'text-fg-secondary',
        )}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-small font-medium text-fg">{label}</span>
        {note && <span className="text-caption text-fg-secondary">{note}</span>}
      </span>
      <span
        className={cn(
          'text-h4 tabular-nums',
          tone === 'danger' ? 'text-danger-fg' : tone === 'warning' ? 'text-warning-fg' : 'text-fg',
        )}
      >
        {num(value)}
      </span>
    </li>
  );
}

function PeriodSelect({ id, value, onChange }: { id: string; value: Period; onChange: (p: Period) => void }) {
  return (
    <div className="w-36 shrink-0">
      <Select
        id={id}
        label="Period"
        hideLabel
        size="sm"
        value={value}
        onChange={(e) => onChange(e.target.value as Period)}
        options={PERIODS}
      />
    </div>
  );
}

const HOUR_COLORS: SeriesColor[] = ['chart-1', 'chart-2', 'chart-3'];
const HOUR_ICONS = [<PlayIcon key="e" />, <UserIcon key="c" />, <CalendarIcon key="v" />];
const TREND_COLORS: SeriesColor[] = ['chart-2', 'chart-1', 'chart-3', 'chart-4', 'chart-neutral'];

export function AdminDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const [activityPeriod, setActivityPeriod] = React.useState<Period>('7');
  const [riskPeriod, setRiskPeriod] = React.useState<Period>('7');
  const activityLabel = PERIODS.find((p) => p.value === activityPeriod)!.label.toLowerCase();

  const points = React.useMemo(() => activity(activityPeriod), [activityPeriod]);
  const hours = learningHours('7');
  const totalHours = hours.reduce((a, h) => a + h.hours, 0);
  const { users, enrolments, catalogue, ilt, attention, gamification, distribution } = ADMIN;
  const enrolled = enrolments.completed + enrolments.inProgress + enrolments.notStarted;
  const riskScale = { '7': 1, '14': 1.6, '28': 2.4 }[riskPeriod];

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
          className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3"
          role="status"
          aria-busy="true"
          aria-label="Loading dashboard"
        >
          <CardSkeletons count={6} className="h-80" />
        </div>
      </>
    );

  return (
    <>
      {header}

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        {/* Row 1: catalogue and completion */}
        <DashCard title="Course overview" contentClassName="flex flex-col gap-[var(--aras-space-md)]">
          <dl className="grid grid-cols-3 gap-[var(--aras-space-xs)]">
            <Tile value={catalogue.total} label="Total" tint="blue" />
            <Tile value={catalogue.active} label="Active" tint="green" />
            <Tile value={catalogue.hidden} label="Hidden" tint="violet" />
          </dl>
          <dl className="grid grid-cols-2 gap-[var(--aras-space-xs)]">
            <Tile value={catalogue.upcoming} label="Upcoming" tint="amber" />
            <Tile value={catalogue.expired} label="Expired" tint="red" />
          </dl>
          <p className="flex items-center gap-[var(--aras-space-2xs)] self-start rounded-pill bg-danger-bg px-[var(--aras-space-xs)] py-0.5 text-caption text-danger-fg">
            <AlertCircleIcon aria-hidden="true" className="size-3.5" />
            {num(catalogue.mandatory)} mandatory courses
          </p>
          <div className="flex flex-col gap-[var(--aras-space-xs)] border-t border-border pt-[var(--aras-space-md)]">
            <SubHeading>Classroom sessions</SubHeading>
            <dl className="grid grid-cols-2 gap-[var(--aras-space-xs)]">
              <Tile value={ilt.completed} label="Completed" tint="green" />
              <Tile value={ilt.upcoming} label="Upcoming" tint="blue" />
            </dl>
          </div>
        </DashCard>

        <DashCard title="Course completion">
          <Donut
            label="Course enrolments by status"
            total={enrolled}
            parts={[
              { label: 'Completed', value: enrolments.completed, color: 'chart-2' },
              { label: 'In progress', value: enrolments.inProgress, color: 'chart-1' },
              { label: 'Not started', value: enrolments.notStarted, color: 'chart-neutral' },
            ]}
          />
        </DashCard>

        <DashCard title="Enrolments" description={`${num(enrolled)} course enrolments`}>
          <ColumnChart
            label="Enrolments by status"
            height={260}
            items={[
              { label: 'Enrolled', value: enrolled, color: 'chart-1' },
              { label: 'Completed', value: enrolments.completed, color: 'chart-2' },
              { label: 'In progress', value: enrolments.inProgress, color: 'chart-3' },
              { label: 'Not started', value: enrolments.notStarted, color: 'chart-neutral' },
            ]}
          />
        </DashCard>

        {/* Row 2: people and courses at risk, learning time */}
        <DashCard
          title="Learners at risk"
          action={<PeriodSelect id="risk-period" value={riskPeriod} onChange={setRiskPeriod} />}
          contentClassName="flex flex-col gap-[var(--aras-space-md)]"
        >
          <ul className="flex flex-col gap-[var(--aras-space-xs)]">
            <RiskRow
              icon={<UserIcon />}
              label="Idle learners"
              value={Math.round(attention.idleUsers * riskScale)}
              tone="warning"
            />
            <RiskRow
              icon={<AlertCircleIcon />}
              label="Overdue learners"
              value={Math.round(attention.overdueUsers * riskScale)}
              tone="danger"
            />
          </ul>
          <p className="flex items-center gap-[var(--aras-space-2xs)] self-start rounded-pill bg-danger-bg px-[var(--aras-space-xs)] py-0.5 text-caption text-danger-fg">
            <XCircleIcon aria-hidden="true" className="size-3.5" />
            {num(attention.notEnrolledUsers)} learners not enrolled
          </p>
          <div className="flex flex-col gap-[var(--aras-space-xs)] border-t border-border pt-[var(--aras-space-md)]">
            <SubHeading>Users</SubHeading>
            <dl className="grid grid-cols-3 gap-[var(--aras-space-xs)]">
              <Tile value={users.total} label="Total" tint="blue" />
              <Tile value={users.active} label="Active" tint="green" />
              <Tile value={users.live} label="Online now" tint="violet" />
            </dl>
          </div>
        </DashCard>

        <DashCard title="Courses at risk">
          <ul className="flex flex-col gap-[var(--aras-space-xs)]">
            <RiskRow
              icon={<ClockIcon />}
              label="Closing in 7 days"
              note="Learners still in progress"
              value={attention.expiringCourses}
              tone="warning"
            />
            <RiskRow
              icon={<AlertCircleIcon />}
              label="Overdue courses"
              note="Past the completion date"
              value={attention.overdueCourses}
              tone="danger"
            />
            <RiskRow
              icon={<FileIcon />}
              label="Courses with no learners"
              note="Published but not assigned"
              value={attention.emptyCourses}
              tone="neutral"
            />
          </ul>
        </DashCard>

        <DashCard
          title="Learning hours"
          description="Per learner, last 7 days"
          contentClassName="flex flex-col gap-[var(--aras-space-md)]"
        >
          <p className="text-h2 tabular-nums text-fg">{formatHours(totalHours)}</p>
          <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-pill">
            {hours.map((h, i) => (
              <span key={h.label} className={BG[HOUR_COLORS[i]!]} style={{ width: `${(h.hours / totalHours) * 100}%` }} />
            ))}
          </div>
          <dl className="flex flex-col gap-[var(--aras-space-xs)]">
            {hours.map((h, i) => (
              <div
                key={h.label}
                className="flex items-center gap-[var(--aras-space-sm)] rounded-control border border-border px-[var(--aras-space-sm)] py-[var(--aras-space-xs)]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-control text-fg [&>svg]:size-4',
                    TINT[(['blue', 'green', 'cyan'] as const)[i]!],
                  )}
                >
                  {HOUR_ICONS[i]}
                </span>
                <dt className="flex flex-1 items-center gap-[var(--aras-space-xs)] text-small text-fg">{h.label}</dt>
                <dd className="text-small font-semibold tabular-nums text-fg">{formatHours(h.hours)}</dd>
              </div>
            ))}
          </dl>
        </DashCard>
      </div>

      {/* Row 3: activity over time and trending courses */}
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] xl:grid-cols-2">
        <DashCard
          title="Platform activity"
          action={<PeriodSelect id="activity-period" value={activityPeriod} onChange={setActivityPeriod} />}
        >
          <LineChart
            title={`Sign-ins and course completions per day, ${activityLabel}`}
            labels={points.map((p) => short.format(p.date))}
            longLabels={points.map((p) => long.format(p.date))}
            series={[
              { name: 'Sign-ins', color: 'chart-1', values: points.map((p) => p.logins) },
              { name: 'Completions', color: 'chart-2', values: points.map((p) => p.completions) },
            ]}
          />
        </DashCard>
        <DashCard title="Trending courses" description="Most new enrolments, last 7 days">
          <BarList
            ordered
            label="Courses with the most new enrolments"
            items={trendingCourses('7').map((c, i) => ({ label: c.title, value: c.enrolments, color: TREND_COLORS[i] }))}
            format={num}
          />
        </DashCard>
      </div>

      {/* Row 4: activity mix, events, gamification */}
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        <DashCard title="Activity by type" description="Last 7 days">
          <Donut
            label="Learning activity by type"
            showShare={false}
            parts={[
              { label: 'Sessions', value: distribution.sessions, color: 'chart-1' },
              { label: 'SCORM modules', value: distribution.scorm, color: 'chart-2' },
              { label: 'Assignments', value: distribution.assignments, color: 'chart-4' },
            ]}
          />
        </DashCard>

        <DashCard title="Upcoming events">
          <EventList events={EVENTS} />
        </DashCard>

        <DashCard title="Gamification" contentClassName="flex flex-col gap-[var(--aras-space-md)]">
          <dl className="grid grid-cols-2 gap-[var(--aras-space-xs)]">
            <div className="flex flex-col gap-0.5 rounded-control bg-tint-green p-[var(--aras-space-sm)]">
              <dt className="order-2 text-caption text-fg-secondary">Certificates</dt>
              <dd className="order-1 flex items-center gap-[var(--aras-space-xs)] text-h4 tabular-nums text-fg">
                <CheckCircleIcon aria-hidden="true" className="size-5 shrink-0 text-success-fg" />
                {num(gamification.certificates)}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 rounded-control bg-tint-blue p-[var(--aras-space-sm)]">
              <dt className="order-2 text-caption text-fg-secondary">Badges</dt>
              <dd className="order-1 flex items-center gap-[var(--aras-space-xs)] text-h4 tabular-nums text-fg">
                <SparkleIcon aria-hidden="true" className="size-5 shrink-0 text-link" />
                {num(gamification.badges)}
              </dd>
            </div>
          </dl>
          <div className="flex flex-col gap-[var(--aras-space-xs)]">
            <SubHeading>Top learners</SubHeading>
            <ol className="flex flex-col gap-[var(--aras-space-xs)]">
              {topLearners('28').map((l, i) => (
                <li
                  key={l.name}
                  className="flex items-center gap-[var(--aras-space-sm)] rounded-control bg-surface-sunken px-[var(--aras-space-sm)] py-[var(--aras-space-xs)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-primary text-caption text-on-primary"
                  >
                    {i + 1}
                  </span>
                  <span className="sr-only">Rank {i + 1}: </span>
                  <span aria-hidden="true" className="flex">
                    <Avatar name={l.name} size="sm" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-small font-medium text-fg">{l.name}</span>
                    <span className="text-caption text-fg-secondary">Level {l.level}</span>
                  </span>
                  <span className="flex flex-col items-end">
                    <span className="text-body font-semibold tabular-nums text-warning-fg">{num(l.points)}</span>
                    <span className="text-caption text-fg-secondary">points</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </DashCard>
      </div>
    </>
  );
}
