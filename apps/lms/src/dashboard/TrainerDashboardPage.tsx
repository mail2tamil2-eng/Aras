import { SparkleIcon } from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { CURRENT_USER } from '../training/store';
import { ProgressRing } from './charts';
import { DueSoonCard, LeaderboardCard, ProgressTiles, ResumeCard } from './learnerWidgets';
import { CardSkeletons, DashCard, EventList, HoursBreakdown, Tile } from './parts';
import { EVENTS, LEARNER, TRAINER } from './sampleData';
import { num, pct, useDashboardLoad } from './store';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** Trainer view: the classes they teach, plus their own learning. Follows the Figma trainer frame. */
export function TrainerDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const firstName = CURRENT_USER.name.split(' ')[0];
  const { teachingHours, sessions, recentCertificates } = TRAINER;
  const daysAgo = (d: number) => {
    const date = new Date();
    date.setDate(date.getDate() + d);
    return date;
  };

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Your classes and your own learning, in one place."
      breadcrumbs={[{ label: 'Teaching' }, { label: 'Trainer dashboard' }]}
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
        {/* Row 1: the classes this trainer runs */}
        <DashCard
          title="Classroom teaching hours"
          description="Delivered this year, against plan"
          contentClassName="justify-between gap-[var(--aras-space-md)]"
        >
          <div className="flex items-center gap-[var(--aras-space-lg)] rounded-control bg-surface-sunken p-[var(--aras-space-md)]">
            <ProgressRing percent={pct(teachingHours.delivered, teachingHours.planned)} caption="of plan" />
            <dl className="flex flex-col gap-[var(--aras-space-sm)]">
              <div className="flex flex-col">
                <dt className="text-caption text-fg-secondary">Delivered</dt>
                <dd className="text-h3 tabular-nums text-fg">{num(teachingHours.delivered)}h</dd>
              </div>
              <div className="flex flex-col">
                <dt className="text-caption text-fg-secondary">Planned</dt>
                <dd className="text-h3 tabular-nums text-fg">{num(teachingHours.planned)}h</dd>
              </div>
            </dl>
          </div>
          <p className="text-small text-fg-secondary">
            {num(teachingHours.planned - teachingHours.delivered)} hours left to reach this year’s plan.
          </p>
          <div className="flex flex-col gap-[var(--aras-space-xs)] border-t border-border pt-[var(--aras-space-md)]">
            <h3 className="text-body font-semibold text-fg">Classroom sessions</h3>
            <dl className="grid grid-cols-2 gap-[var(--aras-space-xs)]">
              <Tile value={sessions.completed} label="Completed" tint="green" />
              <Tile value={sessions.upcoming} label="Upcoming" tint="blue" />
            </dl>
          </div>
        </DashCard>

        <DashCard title="Upcoming events" description="Sessions you run or attend">
          <EventList events={EVENTS} />
        </DashCard>

        <DueSoonCard />

        {/* Row 2: the trainer's own learning */}
        <LeaderboardCard />

        <DashCard title="Learning hours" description="Your own learning, last 7 days">
          <HoursBreakdown hours={LEARNER.hours} />
        </DashCard>

        <div className="flex flex-col gap-[var(--aras-space-md)] md:col-span-2 xl:col-span-1">
          <ResumeCard />
          <DashCard title="Certificates" description={`${LEARNER.certificates} earned so far`} className="flex-1">
            <ul className="flex flex-1 flex-col justify-around gap-[var(--aras-space-xs)]">
              {recentCertificates.map((c) => (
                <li key={c.title} className="flex items-center gap-[var(--aras-space-sm)]">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-control bg-tint-amber text-warning-fg [&>svg]:size-4"
                  >
                    <SparkleIcon />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-small font-semibold text-fg">{c.title}</span>
                    <span className="text-caption text-fg-secondary">{c.category}</span>
                  </span>
                  <span className="shrink-0 text-caption text-fg-secondary">{dateFmt.format(daysAgo(c.earned))}</span>
                </li>
              ))}
            </ul>
          </DashCard>
        </div>
      </div>
    </>
  );
}
