import { EmptyState, PageHeader } from '@tamilarasan/aras-patterns';
import { UserIcon } from '@tamilarasan/aras-ui';
import { CURRENT_USER } from '../training/store';
import { ProgressRing } from './charts';
import { EventsCard, MyLearningGrid, ProgressTiles, RoleStrip, learningSummary } from './myLearning';
import { CardSkeletons, DashCard, SectionHeading, Tile } from './parts';
import { EVENTS, TRAINER } from './sampleData';
import { num, pct, useDashboardLoad } from './store';

/** Trainer view: the classes they teach, plus their own learning. Follows the Figma trainer frame. */
export function TrainerDashboardPage() {
  const { state, reload } = useDashboardLoad();
  const firstName = CURRENT_USER.name.split(' ')[0];
  const { teachingHours, sessions } = TRAINER;

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description={learningSummary()}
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
      <RoleStrip
        icon={<UserIcon />}
        label="Your teaching"
        items={[
          { value: `${pct(teachingHours.delivered, teachingHours.planned)}%`, label: 'of planned hours delivered' },
          { value: sessions.upcoming, label: 'sessions coming up' },
          { value: sessions.completed, label: 'sessions taught this year' },
        ]}
        href="#my-classes"
        linkLabel="See my classes"
      />
      <SectionHeading title="My learning" />
      <MyLearningGrid />

      <span id="my-classes" className="block scroll-mt-20" />
      <SectionHeading title="My classes" />
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        <DashCard title="Classroom teaching hours" description="This year" contentClassName="gap-[var(--aras-space-md)]">
          <div className="flex flex-1 items-center justify-center gap-[var(--aras-space-lg)] rounded-control bg-surface-sunken p-[var(--aras-space-md)]">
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
        </DashCard>

        <DashCard title="Classroom sessions" description="This year" contentClassName="justify-center">
          <dl className="grid grid-cols-2 gap-[var(--aras-space-xs)]">
            <Tile value={sessions.completed} label="Completed" tint="green" />
            <Tile value={sessions.upcoming} label="Upcoming" tint="blue" />
          </dl>
        </DashCard>
        <EventsCard
          title="Next sessions you teach"
          events={EVENTS.filter((e) => e.type === 'Classroom' || e.type === 'Virtual')}
        />
      </div>
    </>
  );
}
