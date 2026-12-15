import { ArrowRightIcon, Avatar, FileIcon, cn } from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { CURRENT_USER, useTrainingStore } from '../training/store';
import { Donut } from './charts';
import { Bar, CertificatesCard, DueSoonCard, LeaderboardCard, ProgressTiles, ResumeCard } from './learnerWidgets';
import { CardSkeletons, DashCard, EventList, HoursBreakdown } from './parts';
import { EVENTS, LEARNER, TEAM } from './sampleData';
import { pct, useDashboardLoad } from './store';

/** Reporting-manager view: the team first, then the manager's own learning. Follows the Figma Rep. Manager frame. */
export function ManagerDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const { requests } = useTrainingStore();
  const toReview = requests.filter((r) => r.status === 'pending').length;
  const firstName = CURRENT_USER.name.split(' ')[0];

  const assigned = TEAM.reduce((a, m) => a + m.assigned, 0);
  const done = TEAM.reduce((a, m) => a + m.done, 0);
  const overdue = TEAM.reduce((a, m) => a + m.overdue, 0);
  const behind = TEAM.filter((m) => m.overdue > 0).length;

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="How your team is doing, and your own learning."
      breadcrumbs={[{ label: 'My team' }, { label: 'Manager dashboard' }]}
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
          title="Your dashboard could not load"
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
          aria-label="Loading your dashboard"
        >
          <CardSkeletons count={6} className="h-72" />
        </div>
      </>
    );

  return (
    <>
      {header}

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        {/* Row 1: the team */}
        <DashCard title="Team progress" description={`${TEAM.length} people · ${assigned} assigned courses`}>
          <Donut
            label="Team courses by status"
            total={assigned}
            centerLabel="Courses"
            parts={[
              { label: 'Completed', value: done, color: 'chart-2' },
              { label: 'In progress', value: assigned - done - overdue, color: 'chart-1' },
              { label: 'Overdue', value: overdue, color: 'chart-4' },
            ]}
          />
          {toReview > 0 && (
            <a
              href="#/admin/training-requests"
              className="group mt-[var(--aras-space-md)] flex items-center gap-[var(--aras-space-sm)] rounded-control bg-tint-amber p-[var(--aras-space-xs)] focus-visible:outline-2 focus-visible:outline-focus"
            >
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-control bg-surface text-fg [&>svg]:size-4"
              >
                <FileIcon />
              </span>
              <span className="flex-1 text-small font-medium text-link group-hover:underline">
                {toReview} training request{toReview > 1 ? 's' : ''} to review
              </span>
              <ArrowRightIcon aria-hidden="true" className="size-4 text-link" />
            </a>
          )}
        </DashCard>

        <DashCard
          title="Team members"
          description={behind > 0 ? `${behind} people have overdue courses` : 'Everyone is on track'}
          className="md:col-span-1 xl:col-span-2"
        >
          <ul className="flex flex-1 flex-col justify-between divide-y divide-border">
            {TEAM.map((m) => {
              const p = pct(m.done, m.assigned);
              return (
                <li
                  key={m.name}
                  className="flex items-center gap-[var(--aras-space-md)] py-[var(--aras-space-sm)] first:pt-0 last:pb-0"
                >
                  <span aria-hidden="true" className="flex">
                    <Avatar name={m.name} size="sm" />
                  </span>
                  <span className="flex w-40 min-w-0 flex-col">
                    <span className="truncate text-small font-semibold text-fg">{m.name}</span>
                    <span className="text-caption text-fg-secondary">
                      {m.done} of {m.assigned} courses done
                    </span>
                  </span>
                  <span className="hidden flex-1 sm:block">
                    <Bar value={p} color={p >= 75 ? 'chart-2' : 'chart-1'} />
                  </span>
                  <span className="hidden w-10 text-right text-small tabular-nums text-fg sm:block">{p}%</span>
                  <span
                    className={cn(
                      'ml-auto shrink-0 rounded-pill px-[var(--aras-space-xs)] text-caption sm:ml-0 sm:w-24 sm:text-center',
                      m.overdue > 0 ? 'bg-tint-red text-danger-fg' : 'bg-tint-green text-fg',
                    )}
                  >
                    {m.overdue > 0 ? `${m.overdue} overdue` : 'On track'}
                  </span>
                </li>
              );
            })}
          </ul>
        </DashCard>

        {/* Row 2: the manager's own learning */}
        <LeaderboardCard />

        <DashCard title="Learning hours" description="Your own learning, last 7 days">
          <HoursBreakdown hours={LEARNER.hours} />
        </DashCard>

        <div className="flex flex-col gap-[var(--aras-space-md)] md:col-span-2 xl:col-span-1">
          <ResumeCard />
          <CertificatesCard />
        </div>

        {/* Row 3 */}
        <div className="md:col-span-1 xl:col-span-2">
          <DueSoonCard />
        </div>

        <DashCard title="Upcoming events" description="Sessions you are registered for">
          <EventList events={EVENTS} />
        </DashCard>
      </div>
    </>
  );
}
