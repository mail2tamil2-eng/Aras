import {
  Avatar,
  Button,
  Card,
  CardContent,
  Chip,
  ClockIcon,
  FileIcon,
  PlayIcon,
  Progress,
  CheckCircleIcon,
} from '@tamilarasan/aras-ui';
import { EmptyState, PageHeader, StatsCard } from '@tamilarasan/aras-patterns';
import { useMySurveys } from '../survey/store';
import { CURRENT_USER, useTrainingStore } from '../training/store';
import { BarList } from './charts';
import { CardSkeletons, DashCard, EventList } from './parts';
import { EVENTS, LEARNER } from './sampleData';
import { formatHours, num, pct, useDashboardLoad } from './store';

export function LearnerHomePage() {
  const { state, reload } = useDashboardLoad();
  const surveys = useMySurveys().filter((m) => m.status === 'to-do' || m.status === 'in-progress');
  const { requests } = useTrainingStore();
  const needsReply = requests.filter((r) => r.status === 'needs-info').length;
  const firstName = CURRENT_USER.name.split(' ')[0];
  const { resume, progress, dueSoon, hours, skills, leaderboard, certificates } = LEARNER;
  const totalSkills = skills.achieved + skills.inProgress + skills.notStarted;

  const header = (
    <PageHeader
      title={`Welcome back, ${firstName}`}
      description="Pick up where you left off, and see what is due soon."
      breadcrumbs={[{ label: 'Learning' }, { label: 'Home' }]}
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
        <div className="grid gap-[var(--aras-space-md)] lg:grid-cols-3" aria-busy="true" aria-label="Loading your home page">
          <CardSkeletons count={3} className="h-48" />
        </div>
      </>
    );

  const todos = [
    surveys.length > 0 && {
      label: `${surveys.length} survey${surveys.length > 1 ? 's' : ''} to answer`,
      href: '#/surveys',
      icon: <CheckCircleIcon />,
    },
    needsReply > 0 && {
      label: `${needsReply} training request${needsReply > 1 ? 's need' : ' needs'} your reply`,
      href: '#/training-requests',
      icon: <FileIcon />,
    },
    { label: `${dueSoon.length} courses due this week`, href: '#due-soon', icon: <ClockIcon /> },
  ].filter(Boolean) as { label: string; href: string; icon: React.ReactNode }[];

  return (
    <>
      {header}

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        {/* The one primary action on the page: carry on learning. */}
        <Card className="lg:col-span-2">
          <CardContent className="flex h-full flex-col gap-[var(--aras-space-md)] pt-[var(--aras-space-lg)] sm:flex-row sm:items-center">
            <span
              aria-hidden="true"
              className="flex size-20 shrink-0 items-center justify-center rounded-card bg-brand-subtle text-brand [&>svg]:size-8"
            >
              <PlayIcon />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-xs)]">
              <p className="text-caption font-medium text-fg-secondary">Continue learning · {resume.category}</p>
              <h2 className="text-h3 text-fg">{resume.title}</h2>
              <Progress label={`${resume.lessonsLeft} lessons left`} value={resume.progress} size="sm" />
            </div>
            <Button className="sm:self-center" leftIcon={<PlayIcon />}>
              Resume course
            </Button>
          </CardContent>
        </Card>

        <DashCard title="Your to-dos">
          <ul className="flex flex-col gap-[var(--aras-space-2xs)]">
            {todos.map((t) => (
              <li key={t.label}>
                <a
                  href={t.href}
                  className="group flex items-center gap-[var(--aras-space-sm)] rounded-control p-[var(--aras-space-xs)] hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-brand [&>svg]:size-4"
                  >
                    {t.icon}
                  </span>
                  <span className="text-small font-medium text-link group-hover:underline">{t.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </DashCard>
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] sm:grid-cols-3">
        {progress.map((p) => (
          <StatsCard
            key={p.label}
            label={p.label}
            value={`${p.done} of ${p.assigned}`}
            layout="progress"
            percent={pct(p.done, p.assigned)}
            comparison={`${pct(p.done, p.assigned)}% completed`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <div id="due-soon" className="scroll-mt-20">
          <DashCard title="Due soon" description="Finish these in the next 7 days" className="h-full">
            <ul className="flex flex-col gap-[var(--aras-space-md)]">
              {dueSoon.map((c) => (
                <li key={c.title} className="flex flex-col gap-[var(--aras-space-xs)]">
                  <div className="flex items-start justify-between gap-[var(--aras-space-sm)]">
                    <p className="text-small font-semibold text-fg">{c.title}</p>
                    <Chip size="sm" intent="warning" icon={<ClockIcon />}>
                      {c.daysLeft} days left
                    </Chip>
                  </div>
                  <Progress value={c.progress} size="sm" aria-label={`${c.title}: ${c.progress}% complete`} />
                </li>
              ))}
            </ul>
          </DashCard>
        </div>

        <DashCard title="Learning hours" description="Last 7 days">
          <p className="mb-[var(--aras-space-md)] text-h2 font-semibold tabular-nums text-fg">
            {formatHours(hours.reduce((a, h) => a + h.hours, 0))}
          </p>
          <BarList
            label="Your learning hours by format"
            items={hours.map((h) => ({ label: h.label, value: h.hours }))}
            format={formatHours}
          />
        </DashCard>

        <DashCard title="My skills" description={`Mapped to your role: ${skills.role}`}>
          <Progress label="Role skills achieved" value={skills.achieved} max={totalSkills} showValue="fraction" />
          <dl className="mt-[var(--aras-space-md)] grid grid-cols-3 gap-[var(--aras-space-sm)]">
            {[
              ['Achieved', skills.achieved],
              ['In progress', skills.inProgress],
              ['Not started', skills.notStarted],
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
        </DashCard>
      </div>

      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] lg:grid-cols-3">
        <DashCard title="Leaderboard" description={`Your team this month · ${certificates} certificates earned`}>
          <ol className="flex flex-col gap-[var(--aras-space-2xs)]">
            {leaderboard.map((l, i) => (
              <li
                key={l.name}
                aria-current={l.me ? 'true' : undefined}
                className={
                  l.me
                    ? 'flex items-center gap-[var(--aras-space-sm)] rounded-control bg-brand-subtle p-[var(--aras-space-xs)] ring-1 ring-primary ring-inset'
                    : 'flex items-center gap-[var(--aras-space-sm)] p-[var(--aras-space-xs)]'
                }
              >
                <span className="w-4 text-small font-semibold tabular-nums text-fg-secondary">{i + 1}</span>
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
        </DashCard>
        <DashCard title="Upcoming events" description="Sessions you are registered for" className="lg:col-span-2">
          <EventList events={EVENTS} />
        </DashCard>
      </div>
    </>
  );
}
