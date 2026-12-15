import * as React from 'react';
import {
  Avatar,
  Button,
  CalendarIcon,
  Card,
  CardContent,
  CheckCircleIcon,
  ClockIcon,
  FileIcon,
  PlayIcon,
  SparkleIcon,
  UserIcon,
  cn,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { useMySurveys } from '../survey/store';
import { CURRENT_USER, useTrainingStore } from '../training/store';
import { BG, ProgressRing, Swatch, type SeriesColor } from './charts';
import { CardSkeletons, DashCard, EventList, HoursBreakdown, TINT, type Tint } from './parts';
import { EVENTS, LEARNER } from './sampleData';
import { num, pct, useDashboardLoad } from './store';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const PROGRESS_STYLE: { tint: Tint; color: SeriesColor }[] = [
  { tint: 'blue', color: 'chart-1' },
  { tint: 'green', color: 'chart-2' },
  { tint: 'cyan', color: 'chart-3' },
];
const MEDAL: Tint[] = ['amber', 'blue', 'violet', 'green'];

/** Thin bar inside a tile or row. The number beside it carries the value. */
function Bar({ value, color }: { value: number; color: SeriesColor }) {
  return (
    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-pill bg-chart-track">
      <span className={cn('block h-full rounded-pill', BG[color])} style={{ width: `${Math.max(value, 2)}%` }} />
    </span>
  );
}

export function LearnerHomePage() {
  const { state, reload } = useDashboardLoad();
  const surveys = useMySurveys().filter((m) => m.status === 'to-do' || m.status === 'in-progress');
  const { requests } = useTrainingStore();
  const needsReply = requests.filter((r) => r.status === 'needs-info').length;
  const firstName = CURRENT_USER.name.split(' ')[0];
  const { resume, progress, dueSoon, hours, skills, leaderboard, certificates } = LEARNER;
  const totalSkills = skills.achieved + skills.inProgress + skills.notStarted;

  const progressTiles = (
    <dl aria-label="Course progress" className="grid w-full grid-cols-3 gap-[var(--aras-space-xs)] sm:w-auto">
      {progress.map((p, i) => (
        <div
          key={p.label}
          className={cn(
            'flex flex-col gap-[var(--aras-space-2xs)] rounded-card border sm:min-w-32 border-border p-[var(--aras-space-sm)] shadow-card',
            TINT[PROGRESS_STYLE[i]!.tint],
          )}
        >
          <dt className="text-caption text-fg-secondary">{p.label.replace(' courses', '').replace(' training', '')}</dt>
          <dd className="flex flex-col gap-[var(--aras-space-xs)]">
            <span className="text-h4 tabular-nums text-fg">
              {p.done}
              <span className="text-small font-normal text-fg-secondary">/{p.assigned}</span>
            </span>
            <Bar value={pct(p.done, p.assigned)} color={PROGRESS_STYLE[i]!.color} />
            <span className="sr-only">{pct(p.done, p.assigned)}% completed</span>
          </dd>
        </div>
      ))}
    </dl>
  );

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Pick up where you left off, and see what is due soon."
      breadcrumbs={[{ label: 'Learning' }, { label: 'Home' }]}
      actions={state === 'ready' ? progressTiles : undefined}
    />
  );

  if (state === 'error')
    return (
      <>
        {header}
        <EmptyState
          size="lg"
          headingLevel="h2"
          title="Your home page could not load"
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
          aria-label="Loading your home page"
        >
          <CardSkeletons count={6} className="h-72" />
        </div>
      </>
    );

  const todos = [
    surveys.length > 0 && {
      label: `${surveys.length} survey${surveys.length > 1 ? 's' : ''} to answer`,
      href: '#/surveys',
      icon: <CheckCircleIcon />,
      tint: 'green' as Tint,
    },
    needsReply > 0 && {
      label: `${needsReply} training request${needsReply > 1 ? 's need' : ' needs'} your reply`,
      href: '#/training-requests',
      icon: <FileIcon />,
      tint: 'amber' as Tint,
    },
    { label: `${dueSoon.length} courses due this week`, href: '#due-soon', icon: <ClockIcon />, tint: 'red' as Tint },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode; tint: Tint }[];

  return (
    <>
      {header}

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        {/* Column 1: the leaderboard */}
        <div className="flex flex-col gap-[var(--aras-space-md)]">
          <DashCard title="Leaderboard" description="Your team this month" className="flex-1">
            <ol className="flex flex-1 flex-col justify-around gap-[var(--aras-space-2xs)] rounded-control bg-surface-sunken p-[var(--aras-space-xs)]">
              {leaderboard.map((l, i) => (
                <li
                  key={l.name}
                  aria-current={l.me ? 'true' : undefined}
                  className={cn(
                    'flex items-center gap-[var(--aras-space-sm)] rounded-control p-[var(--aras-space-xs)]',
                    l.me && 'bg-surface ring-1 ring-primary ring-inset',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-pill text-caption text-fg',
                      TINT[MEDAL[i] ?? 'blue'],
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="sr-only">Rank {i + 1}: </span>
                  <span aria-hidden="true" className="flex">
                    <Avatar name={l.name} size="sm" />
                  </span>
                  <span className="flex-1 truncate text-small font-medium text-fg">
                    {l.name}
                    {l.me && <span className="font-normal text-fg-secondary"> (you)</span>}
                  </span>
                  <span className="text-small font-semibold tabular-nums text-fg">
                    {num(l.points)} <span className="font-normal text-fg-secondary">pts</span>
                  </span>
                </li>
              ))}
            </ol>
            {(() => {
              const me = leaderboard.findIndex((l) => l.me);
              const ahead = leaderboard[me - 1];
              if (me < 0) return null;
              return (
                <p className="mt-[var(--aras-space-md)] flex items-center gap-[var(--aras-space-xs)] rounded-control bg-tint-blue px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-small text-fg">
                  <SparkleIcon aria-hidden="true" className="size-4 shrink-0 text-brand" />
                  {ahead
                    ? `${num(ahead.points - leaderboard[me]!.points)} points to pass ${ahead.name.split(' ')[0]}`
                    : 'You are top of your team'}
                </p>
              );
            })()}
          </DashCard>
        </div>

        {/* Column 2: learning hours */}
        <DashCard title="Learning hours" description="Last 7 days">
          <HoursBreakdown hours={hours} />
        </DashCard>

        {/* Column 3: the one primary action, then to-dos */}
        <div className="flex flex-col gap-[var(--aras-space-md)] md:col-span-2 xl:col-span-1">
          <Card>
            <CardContent className="flex gap-[var(--aras-space-md)] pt-[var(--aras-space-lg)]">
              <span
                aria-hidden="true"
                className="flex size-24 shrink-0 items-center justify-center rounded-card bg-tint-violet text-fg [&>svg]:size-8"
              >
                <PlayIcon />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-xs)]">
                <p className="text-caption text-fg-secondary">Continue learning · {resume.category}</p>
                <h2 className="text-h4 text-fg">{resume.title}</h2>
                <div className="flex items-center gap-[var(--aras-space-xs)]">
                  <span className="flex-1">
                    <Bar value={resume.progress} color="chart-2" />
                  </span>
                  <span className="text-caption tabular-nums text-fg">{resume.progress}%</span>
                </div>
                <p className="text-caption text-fg-secondary">{resume.lessonsLeft} lessons left</p>
                <Button size="sm" leftIcon={<PlayIcon />} className="self-start">
                  Resume course
                </Button>
              </div>
            </CardContent>
          </Card>

          <DashCard title="Your to-dos" className="flex-1" contentClassName="gap-[var(--aras-space-md)]">
            <ul className="flex flex-col gap-[var(--aras-space-xs)]">
              {todos.map((t) => (
                <li key={t.label}>
                  <a
                    href={t.href}
                    className="group flex items-center gap-[var(--aras-space-sm)] rounded-control border border-border p-[var(--aras-space-xs)] hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-8 shrink-0 items-center justify-center rounded-control text-fg [&>svg]:size-4',
                        TINT[t.tint],
                      )}
                    >
                      {t.icon}
                    </span>
                    <span className="text-small font-medium text-link group-hover:underline">{t.label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-auto flex items-center gap-[var(--aras-space-xs)] rounded-control bg-tint-amber px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-small text-fg">
              <SparkleIcon aria-hidden="true" className="size-4 shrink-0 text-warning-fg" />
              {certificates} certificates earned so far
            </p>
          </DashCard>
        </div>

        {/* Row 2 */}
        <DashCard
          title="My skills"
          description="Your progress on the skills for your role"
          contentClassName="justify-between gap-[var(--aras-space-md)]"
        >
          <div className="flex items-start gap-[var(--aras-space-sm)] rounded-control border border-border bg-surface-sunken p-[var(--aras-space-sm)]">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-control bg-tint-blue text-fg [&>svg]:size-4"
            >
              <UserIcon />
            </span>
            <span className="flex flex-col">
              <span className="text-caption text-fg-secondary">Current role</span>
              <span className="text-small font-semibold text-fg">{skills.role}</span>
            </span>
          </div>
          <div className="flex items-center gap-[var(--aras-space-md)]">
            <ProgressRing percent={pct(skills.achieved, totalSkills)} caption="achieved" />
            <p className="flex flex-col">
              <span className="text-small font-semibold text-fg">Role skills</span>
              <span className="text-small text-fg-secondary">
                {skills.achieved} of {totalSkills} skills achieved
              </span>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-[var(--aras-space-xs)]">
            {(
              [
                ['Achieved', skills.achieved, 'chart-2'],
                ['In progress', skills.inProgress, 'chart-1'],
                ['Not started', skills.notStarted, 'chart-neutral'],
              ] as const
            ).map(([k, v, color]) => (
              <div key={k} className="flex flex-col gap-0.5 rounded-control border border-border p-[var(--aras-space-sm)]">
                <dt className="order-2 flex items-center gap-[var(--aras-space-2xs)] text-caption text-fg-secondary">
                  <Swatch color={color} />
                  {k}
                </dt>
                <dd className="order-1 text-h4 tabular-nums text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </DashCard>

        <div id="due-soon" className="scroll-mt-20">
          <DashCard title="Courses due soon" description="Finish these in the next 7 days" className="h-full">
            <ul className="flex flex-1 flex-col gap-[var(--aras-space-xs)]">
              {dueSoon.map((c) => {
                const due = new Date();
                due.setDate(due.getDate() + c.daysLeft);
                return (
                  <li
                    key={c.title}
                    className="flex flex-1 flex-col justify-center gap-[var(--aras-space-xs)] rounded-control bg-surface-sunken p-[var(--aras-space-sm)]"
                  >
                    <div className="flex items-start justify-between gap-[var(--aras-space-sm)]">
                      <p className="text-small font-semibold text-fg">{c.title}</p>
                      <span className="shrink-0 rounded-pill bg-tint-red px-[var(--aras-space-xs)] text-caption text-danger-fg">
                        {c.daysLeft} days left
                      </span>
                    </div>
                    <Bar value={c.progress} color="chart-1" />
                    <div className="flex items-center justify-between text-caption text-fg-secondary">
                      <span className="flex items-center gap-[var(--aras-space-2xs)]">
                        <CalendarIcon aria-hidden="true" className="size-3.5" />
                        Due {dateFmt.format(due)}
                      </span>
                      <span className="tabular-nums text-fg">{c.progress}% done</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </DashCard>
        </div>

        <DashCard title="Upcoming events" description="Sessions you are registered for">
          <EventList events={EVENTS} />
        </DashCard>
      </div>
    </>
  );
}
