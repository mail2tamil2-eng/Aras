import * as React from 'react';
import { CheckCircleIcon, ClockIcon, FileIcon, SparkleIcon, UserIcon, cn } from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { useMySurveys } from '../survey/store';
import { CURRENT_USER, useTrainingStore } from '../training/store';
import { ProgressRing, Swatch } from './charts';
import { CardSkeletons, DashCard, EventList, HoursBreakdown, TINT, type Tint } from './parts';
import { EVENTS, LEARNER } from './sampleData';
import { DueSoonCard, LeaderboardCard, ProgressTiles, ResumeCard } from './learnerWidgets';
import { pct, useDashboardLoad } from './store';

export function LearnerHomePage() {
  const { state, reload } = useDashboardLoad();
  const surveys = useMySurveys().filter((m) => m.status === 'to-do' || m.status === 'in-progress');
  const { requests } = useTrainingStore();
  const needsReply = requests.filter((r) => r.status === 'needs-info').length;
  const firstName = CURRENT_USER.name.split(' ')[0];
  const { dueSoon, hours, skills, certificates } = LEARNER;
  const totalSkills = skills.achieved + skills.inProgress + skills.notStarted;

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Pick up where you left off, and see what is due soon."
      breadcrumbs={[{ label: 'Learning' }, { label: 'Home' }]}
      actions={state === 'ready' ? <ProgressTiles /> : undefined}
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
          <LeaderboardCard />
        </div>

        {/* Column 2: learning hours */}
        <DashCard title="Learning hours" description="Last 7 days">
          <HoursBreakdown hours={hours} />
        </DashCard>

        {/* Column 3: the one primary action, then to-dos */}
        <div className="flex flex-col gap-[var(--aras-space-md)] md:col-span-2 xl:col-span-1">
          <ResumeCard />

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

        <DueSoonCard />

        <DashCard title="Upcoming events" description="Sessions you are registered for">
          <EventList events={EVENTS} />
        </DashCard>
      </div>
    </>
  );
}
