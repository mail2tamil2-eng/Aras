import * as React from 'react';
import {
  ArrowRightIcon,
  Avatar,
  AwardIcon,
  BookIcon,
  Button,
  CalendarIcon,
  Card,
  CardContent,
  CheckCircleIcon,
  ClockIcon,
  FileIcon,
  PlayIcon,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SparkleIcon,
  cn,
  useToast,
} from '@tamilarasan/aras-ui';
import { useMySurveys } from '../survey/store';
import { useTrainingStore } from '../training/store';
import { ProgressRing, Swatch, type SeriesColor } from './charts';
import { Bar, DashCard, EventList, HoursBreakdown, TINT, type Tint } from './parts';
import { EVENTS, LEARNER, type LearningEvent } from './sampleData';
import { num, pct } from './store';

/*
 * The learner's own dashboard. Learner home, trainer and manager dashboards all render
 * <ContinueLearning /> and <MyLearningGrid /> unchanged, so every card sits in the same place
 * whichever view a person opens. Each fact appears once: to-dos hold actions, "Courses due soon"
 * holds course details, "Upcoming events" holds sessions.
 */

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const dayMonth = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const dateTime = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
});
const inDays = (d: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + d);
  return date;
};

type Course = { title: string; category: string; lessons: number; done: number; daysLeft: number };

// ---- Summary -----------------------------------------------------------------

/** One sentence for the page header, from the same numbers as the tiles. */
export function learningSummary() {
  const done = LEARNER.progress.reduce((a, p) => a + p.done, 0);
  const assigned = LEARNER.progress.reduce((a, p) => a + p.assigned, 0);
  return `You have finished ${done} of ${assigned} assigned courses and earned ${LEARNER.certificates} certificates.`;
}

const PROGRESS_STYLE: { tint: Tint; color: SeriesColor }[] = [
  { tint: 'blue', color: 'chart-1' },
  { tint: 'green', color: 'chart-2' },
  { tint: 'cyan', color: 'chart-3' },
];

/** Done of assigned for each format, written out in words and as a percentage. */
export function ProgressTiles() {
  return (
    <dl aria-label="Courses finished by format" className="grid w-full grid-cols-3 gap-[var(--aras-space-xs)] sm:w-auto">
      {LEARNER.progress.map((p, i) => {
        const share = pct(p.done, p.assigned);
        return (
          <div
            key={p.label}
            className={cn(
              'flex flex-col gap-[var(--aras-space-2xs)] rounded-card border border-border p-[var(--aras-space-sm)] shadow-card sm:min-w-36',
              TINT[PROGRESS_STYLE[i]!.tint],
            )}
          >
            <dt className="text-caption font-medium text-fg-secondary">{p.label.split(' ')[0]}</dt>
            <dd className="flex flex-col gap-[var(--aras-space-xs)]">
              <span className="text-small text-fg-secondary">
                <span className="text-h4 tabular-nums text-fg">{p.done}</span> of {p.assigned}
              </span>
              <Bar value={share} color={PROGRESS_STYLE[i]!.color} />
              <span className="text-caption tabular-nums text-fg">{share}% done</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

// ---- Course cover and details ---------------------------------------------------

const COVER_TINT: Tint[] = ['violet', 'blue', 'cyan', 'green', 'amber'];
const coverTint = (category: string) => COVER_TINT[[...category].reduce((a, c) => a + c.charCodeAt(0), 0) % COVER_TINT.length]!;
const initials = (title: string) =>
  title
    .split(' ')
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

/** A designed cover made from the course's category and title, for courses without an image. */
export function CourseCover({ title, category, className }: { title: string; category: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex flex-col justify-between overflow-hidden rounded-card p-[var(--aras-space-md)] text-fg',
        TINT[coverTint(category)],
        className,
      )}
    >
      <span className="absolute -top-10 -right-10 size-40 rounded-pill bg-chart-1 opacity-15" />
      <span className="absolute right-8 -bottom-14 size-32 rounded-pill border-[length:var(--aras-space-md)] border-chart-2 opacity-25" />
      <span className="absolute bottom-6 left-1/2 size-10 rounded-control bg-chart-3 opacity-20" />
      <span className="relative flex items-center gap-[var(--aras-space-2xs)] self-start rounded-pill bg-surface px-[var(--aras-space-xs)] py-0.5 text-caption font-medium">
        <BookIcon className="size-3.5" />
        {category}
      </span>
      <span className="relative text-h1 font-bold tracking-tight text-brand">{initials(title)}</span>
    </div>
  );
}

/** Side panel with one course's progress. Opens from the hero and from "Courses due soon". */
function CourseSheet({ course, onClose }: { course: Course | null; onClose: () => void }) {
  const toast = useToast();
  return (
    <Sheet open={!!course} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        {course && (
          <>
            <SheetHeader>
              <SheetTitle>{course.title}</SheetTitle>
              <SheetDescription>
                {course.category} · {course.lessons} lessons
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="flex flex-col gap-[var(--aras-space-lg)]">
              <CourseCover title={course.title} category={course.category} className="aspect-video w-full" />
              <dl className="grid grid-cols-2 gap-[var(--aras-space-sm)]">
                <div className="flex flex-col gap-0.5 rounded-control bg-surface-sunken p-[var(--aras-space-sm)]">
                  <dt className="text-caption text-fg-secondary">Progress</dt>
                  <dd className="text-h4 tabular-nums text-fg">{pct(course.done, course.lessons)}%</dd>
                </div>
                <div className="flex flex-col gap-0.5 rounded-control bg-surface-sunken p-[var(--aras-space-sm)]">
                  <dt className="text-caption text-fg-secondary">Due</dt>
                  <dd className="text-h4 text-fg">{dayMonth.format(inDays(course.daysLeft))}</dd>
                </div>
              </dl>
              <div className="flex flex-col gap-[var(--aras-space-xs)]">
                <Bar value={pct(course.done, course.lessons)} color="chart-1" />
                <p className="text-small text-fg-secondary">
                  {course.done} of {course.lessons} lessons done · {course.lessons - course.done} to go · {course.daysLeft} days
                  left
                </p>
              </div>
            </SheetBody>
            <SheetFooter>
              <Button
                leftIcon={<PlayIcon />}
                onClick={() =>
                  toast({ title: 'The course player is not part of this demo', description: course.title, intent: 'info' })
                }
              >
                Continue course
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// ---- Hero ---------------------------------------------------------------------

/** The page's main action: carry on with the current course. The only primary button on the page. */
export function ContinueLearning() {
  const toast = useToast();
  const [open, setOpen] = React.useState(false);
  const c = LEARNER.resume;
  const share = pct(c.done, c.lessons);
  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col gap-[var(--aras-space-lg)] pt-[var(--aras-space-lg)] sm:flex-row sm:items-stretch">
        <CourseCover title={c.title} category={c.category} className="aspect-video w-full sm:aspect-auto sm:w-64 sm:shrink-0" />
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-sm)]">
          <p className="text-caption font-semibold tracking-wide text-brand uppercase">Continue learning</p>
          <h2 className="text-h2 text-fg">{c.title}</h2>
          <p className="text-small text-fg-secondary">
            {c.category} · {c.lessons} lessons · due in {c.daysLeft} days
          </p>
          <div className="flex items-center gap-[var(--aras-space-sm)]">
            <span className="flex-1">
              <Bar value={share} color="chart-2" />
            </span>
            <span className="text-small font-semibold tabular-nums text-fg">{share}%</span>
          </div>
          <p className="flex items-center gap-[var(--aras-space-sm)] rounded-control bg-surface-sunken p-[var(--aras-space-sm)] text-small text-fg">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-tint-green text-fg [&>svg]:size-4"
            >
              <PlayIcon />
            </span>
            <span>
              Next:{' '}
              <strong className="font-semibold">
                Lesson {c.done + 1}, {c.nextLesson}
              </strong>
              <span className="text-fg-secondary"> · {c.nextLessonMinutes} min</span>
            </span>
          </p>
          <div className="mt-auto flex flex-wrap gap-[var(--aras-space-xs)] pt-[var(--aras-space-xs)]">
            <Button
              leftIcon={<PlayIcon />}
              onClick={() => toast({ title: 'The course player is not part of this demo', description: c.title, intent: 'info' })}
            >
              Resume course
            </Button>
            <Button variant="secondary" onClick={() => setOpen(true)}>
              Course details
            </Button>
          </div>
        </div>
      </CardContent>
      <CourseSheet course={open ? c : null} onClose={() => setOpen(false)} />
    </Card>
  );
}

// ---- To-dos ---------------------------------------------------------------------

/** Things only this person can do, each with its own name and date. No course details here. */
export function TodosCard() {
  const surveys = useMySurveys().filter((m) => m.status === 'to-do' || m.status === 'in-progress');
  const { requests } = useTrainingStore();
  const replies = requests.filter((r) => r.status === 'needs-info');
  const items = [
    ...surveys.map((m) => ({
      key: m.survey.id,
      href: `#/surveys/${m.survey.id}/take`,
      action: m.status === 'in-progress' ? 'Finish survey' : 'Answer survey',
      title: m.survey.title,
      note: `Closes ${dayMonth.format(new Date(m.survey.end))}`,
      icon: <CheckCircleIcon />,
      tint: 'green' as Tint,
    })),
    ...replies.map((r) => ({
      key: r.id,
      href: `#/training-requests/${r.id}`,
      action: 'Reply to training request',
      title: r.title,
      note: 'More information asked',
      icon: <FileIcon />,
      tint: 'amber' as Tint,
    })),
  ];
  return (
    <DashCard title="Your to-dos" description={items.length ? `${items.length} things need you` : undefined} className="h-full">
      {items.length === 0 ? (
        <p className="flex flex-1 items-center justify-center rounded-control bg-surface-sunken p-[var(--aras-space-md)] text-small text-fg-secondary">
          You are all caught up.
        </p>
      ) : (
        <ul className="flex flex-1 flex-col gap-[var(--aras-space-xs)]">
          {items.map((t) => (
            <li key={t.key}>
              <a
                href={t.href}
                className="group flex items-center gap-[var(--aras-space-sm)] rounded-control border border-border p-[var(--aras-space-sm)] hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-control text-fg [&>svg]:size-4',
                    TINT[t.tint],
                  )}
                >
                  {t.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-small font-semibold text-link group-hover:underline">{t.title}</span>
                  <span className="text-caption text-fg-secondary">
                    {t.action} · {t.note}
                  </span>
                </span>
                <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-fg-secondary" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </DashCard>
  );
}

// ---- Courses due soon -------------------------------------------------------------

export function DueSoonCard() {
  const [course, setCourse] = React.useState<Course | null>(null);
  return (
    <DashCard title="Courses due soon" description="Next 7 days" className="flex-1">
      <ul id="due-soon" className="flex flex-1 flex-col gap-[var(--aras-space-xs)]">
        {LEARNER.dueSoon.map((c) => {
          const share = pct(c.done, c.lessons);
          return (
            <li key={c.title} className="flex flex-1">
              <button
                type="button"
                onClick={() => setCourse(c)}
                className="group flex w-full flex-col justify-center gap-[var(--aras-space-xs)] rounded-control bg-surface-sunken p-[var(--aras-space-sm)] text-left hover:bg-tint-blue focus-visible:outline-2 focus-visible:outline-focus"
              >
                <span className="flex items-start justify-between gap-[var(--aras-space-sm)]">
                  <span className="text-small font-semibold text-fg group-hover:underline">{c.title}</span>
                  <span className="shrink-0 rounded-pill bg-tint-red px-[var(--aras-space-xs)] text-caption text-danger-fg">
                    {c.daysLeft} days left
                  </span>
                </span>
                <Bar value={share} color="chart-1" />
                <span className="flex items-center justify-between text-caption text-fg-secondary">
                  <span className="flex items-center gap-[var(--aras-space-2xs)]">
                    <CalendarIcon aria-hidden="true" className="size-3.5" />
                    Due {dateFmt.format(inDays(c.daysLeft))}
                  </span>
                  <span className="tabular-nums text-fg">
                    {c.done} of {c.lessons} lessons · {share}%
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <CourseSheet course={course} onClose={() => setCourse(null)} />
    </DashCard>
  );
}

// ---- Leaderboard (compact) --------------------------------------------------------

const MEDAL: Tint[] = ['amber', 'blue', 'violet', 'green'];

function LeaderRow({ name, points, rank, me }: { name: string; points: number; rank: number; me?: boolean }) {
  return (
    <li
      aria-current={me ? 'true' : undefined}
      className={cn(
        'flex items-center gap-[var(--aras-space-sm)] rounded-control p-[var(--aras-space-xs)]',
        me && 'bg-surface ring-1 ring-primary ring-inset',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-pill text-caption text-fg',
          TINT[MEDAL[rank - 1] ?? 'blue'],
        )}
      >
        {rank}
      </span>
      <span className="sr-only">Rank {rank}: </span>
      <span aria-hidden="true" className="flex">
        <Avatar name={name} size="sm" />
      </span>
      <span className="min-w-0 flex-1 truncate text-small font-medium text-fg">
        {name}
        {me && <span className="font-normal text-fg-secondary"> (you)</span>}
      </span>
      <span className="text-small font-semibold tabular-nums text-fg">
        {num(points)} <span className="font-normal text-fg-secondary">pts</span>
      </span>
    </li>
  );
}

/** Your rank with the people just above and below you. The full list opens in a panel. */
export function LeaderboardCard() {
  const [open, setOpen] = React.useState(false);
  const all = LEARNER.leaderboard;
  const me = Math.max(
    0,
    all.findIndex((l) => l.me),
  );
  const from = Math.max(0, Math.min(me - 1, all.length - 3));
  const near = all.slice(from, from + 3);
  const ahead = all[me - 1];
  return (
    <DashCard
      title="Leaderboard"
      description={`You are #${me + 1} of ${all.length} in your team this month`}
      className="flex-1"
      action={
        <Button variant="tertiary" size="sm" onClick={() => setOpen(true)}>
          View all
        </Button>
      }
    >
      <ol className="flex flex-1 flex-col justify-center gap-[var(--aras-space-2xs)] rounded-control bg-surface-sunken p-[var(--aras-space-xs)]">
        {near.map((l, i) => (
          <LeaderRow key={l.name} name={l.name} points={l.points} rank={from + i + 1} me={l.me} />
        ))}
      </ol>
      <p className="mt-[var(--aras-space-sm)] flex items-center gap-[var(--aras-space-xs)] text-small text-fg-secondary">
        <SparkleIcon aria-hidden="true" className="size-4 shrink-0 text-brand" />
        {ahead ? `${num(ahead.points - all[me]!.points)} points to pass ${ahead.name.split(' ')[0]}` : 'You are top of your team'}
      </p>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Leaderboard</SheetTitle>
            <SheetDescription>Your team this month</SheetDescription>
          </SheetHeader>
          <SheetBody>
            <ol className="flex flex-col gap-[var(--aras-space-2xs)] rounded-control bg-surface-sunken p-[var(--aras-space-xs)]">
              {all.map((l, i) => (
                <LeaderRow key={l.name} name={l.name} points={l.points} rank={i + 1} me={l.me} />
              ))}
            </ol>
          </SheetBody>
        </SheetContent>
      </Sheet>
    </DashCard>
  );
}

// ---- Learning hours, skills, certificates, events ------------------------------------

export function HoursCard() {
  return (
    <DashCard title="Learning hours" description="Last 7 days" className="flex-1">
      <HoursBreakdown hours={LEARNER.hours} />
    </DashCard>
  );
}

export function SkillsCard() {
  const { skills } = LEARNER;
  const total = skills.achieved + skills.inProgress + skills.notStarted;
  return (
    <DashCard
      title="My skills"
      description={`For your role: ${skills.role}`}
      className="flex-1"
      contentClassName="justify-center gap-[var(--aras-space-md)]"
    >
      <div className="flex items-center gap-[var(--aras-space-md)]">
        <ProgressRing percent={pct(skills.achieved, total)} caption="achieved" />
        <dl className="flex flex-1 flex-col gap-[var(--aras-space-xs)]">
          {(
            [
              ['Achieved', skills.achieved, 'chart-2'],
              ['In progress', skills.inProgress, 'chart-1'],
              ['Not started', skills.notStarted, 'chart-neutral'],
            ] as const
          ).map(([k, v, color]) => (
            <div key={k} className="flex items-center gap-[var(--aras-space-xs)] text-small">
              <Swatch color={color} />
              <dt className="flex-1 text-fg-secondary">{k}</dt>
              <dd className="font-semibold tabular-nums text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="text-small text-fg-secondary">
        {skills.achieved} of {total} skills achieved. Finish the courses due soon to move {Math.min(3, skills.inProgress)} more to
        achieved.
      </p>
    </DashCard>
  );
}

export function CertificatesCard() {
  return (
    <DashCard title="Certificates" description={`${LEARNER.certificates} earned so far`} className="flex-1">
      <ul className="flex flex-1 flex-col justify-around gap-[var(--aras-space-xs)]">
        {LEARNER.recentCertificates.map((c) => (
          <li key={c.title} className="flex items-center gap-[var(--aras-space-sm)]">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-control bg-tint-amber text-warning-fg [&>svg]:size-5"
            >
              <AwardIcon />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-small font-semibold text-fg">{c.title}</span>
              <span className="text-caption text-fg-secondary">{c.category}</span>
            </span>
            <span className="shrink-0 text-caption text-fg-secondary">{dayMonth.format(inDays(c.earned))}</span>
          </li>
        ))}
      </ul>
    </DashCard>
  );
}

/** Events, each opening a panel with its date, time and place in the calendar. */
export function EventsCard({ events = EVENTS, title = 'Upcoming events' }: { events?: LearningEvent[]; title?: string }) {
  const [event, setEvent] = React.useState<LearningEvent | null>(null);
  const toast = useToast();
  return (
    <DashCard title={title} className="flex-1">
      <EventList events={events} onSelect={setEvent} />
      <Sheet open={!!event} onOpenChange={(o) => !o && setEvent(null)}>
        <SheetContent>
          {event && (
            <>
              <SheetHeader>
                <SheetTitle>{event.title}</SheetTitle>
                <SheetDescription>{event.type}</SheetDescription>
              </SheetHeader>
              <SheetBody className="flex flex-col gap-[var(--aras-space-md)]">
                <p className="flex items-center gap-[var(--aras-space-sm)] text-small text-fg">
                  <CalendarIcon aria-hidden="true" className="size-4 text-fg-secondary" />
                  {dateTime.format(event.start)}
                </p>
                <p className="flex items-center gap-[var(--aras-space-sm)] text-small text-fg">
                  <ClockIcon aria-hidden="true" className="size-4 text-fg-secondary" />
                  {Math.round((event.end.getTime() - event.start.getTime()) / 60_000)} minutes
                </p>
                {event.seats !== undefined && <p className="text-small text-fg-secondary">{event.seats} people registered</p>}
              </SheetBody>
              <SheetFooter>
                <Button
                  variant="secondary"
                  leftIcon={<CalendarIcon />}
                  onClick={() => toast({ title: 'Added to your calendar', description: event.title, intent: 'success' })}
                >
                  Add to calendar
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </DashCard>
  );
}

// ---- Layout -------------------------------------------------------------------------

/**
 * Same on every role dashboard. Top row: the main action and the to-dos.
 * Below: three columns whose last card grows, so the bottom edge is straight.
 */
export function MyLearningGrid() {
  return (
    <div data-my-learning="" className="flex flex-col gap-[var(--aras-space-md)]">
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ContinueLearning />
        </div>
        <TodosCard />
      </div>
      <div className="grid grid-cols-1 gap-[var(--aras-space-md)] md:grid-cols-2 xl:grid-cols-3">
        <div className="flex flex-col gap-[var(--aras-space-md)]">
          <DueSoonCard />
          <LeaderboardCard />
        </div>
        <div className="flex flex-col gap-[var(--aras-space-md)]">
          <HoursCard />
          <CertificatesCard />
        </div>
        <div className="flex flex-col gap-[var(--aras-space-md)] md:col-span-2 md:flex-row xl:col-span-1 xl:flex-col [&>*]:md:flex-1">
          <EventsCard />
          <SkillsCard />
        </div>
      </div>
    </div>
  );
}

// ---- Role strip -----------------------------------------------------------------------

/** One line at the top of a role dashboard that sums up the role section and jumps to it. */
export function RoleStrip({
  icon,
  label,
  items,
  href,
  linkLabel,
}: {
  icon: React.ReactNode;
  label: string;
  items: { value: React.ReactNode; label: string; tone?: 'danger' | 'default' }[];
  href: string;
  linkLabel: string;
}) {
  return (
    <section
      aria-label={label}
      className="flex flex-col gap-[var(--aras-space-sm)] rounded-card border border-border bg-surface p-[var(--aras-space-md)] shadow-card md:flex-row md:items-center"
    >
      <span className="flex items-center gap-[var(--aras-space-sm)]">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-control bg-brand-subtle text-brand [&>svg]:size-5"
        >
          {icon}
        </span>
        <span className="text-body font-semibold text-fg">{label}</span>
      </span>
      <dl className="flex flex-1 flex-wrap gap-x-[var(--aras-space-xl)] gap-y-[var(--aras-space-xs)] md:justify-center">
        {items.map((it) => (
          <div key={it.label} className="flex items-baseline gap-[var(--aras-space-2xs)]">
            <dd className={cn('order-1 text-h4 tabular-nums', it.tone === 'danger' ? 'text-danger-fg' : 'text-fg')}>
              {it.value}
            </dd>
            <dt className="order-2 text-small text-fg-secondary">{it.label}</dt>
          </div>
        ))}
      </dl>
      <a
        href={href}
        className="flex shrink-0 items-center gap-1 rounded-control text-small font-medium text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {linkLabel}
        <ArrowRightIcon aria-hidden="true" className="size-4 rotate-90" />
      </a>
    </section>
  );
}
