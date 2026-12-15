import { Avatar, Button, CalendarIcon, Card, CardContent, PlayIcon, SparkleIcon, cn } from '@tamilarasan/aras-ui';
import { BG, type SeriesColor } from './charts';
import { DashCard, TINT, type Tint } from './parts';
import { LEARNER } from './sampleData';
import { num, pct } from './store';

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const PROGRESS_STYLE: { tint: Tint; color: SeriesColor }[] = [
  { tint: 'blue', color: 'chart-1' },
  { tint: 'green', color: 'chart-2' },
  { tint: 'cyan', color: 'chart-3' },
];
const MEDAL: Tint[] = ['amber', 'blue', 'violet', 'green'];

/** Thin bar inside a tile or row. The number beside it carries the value. */
export function Bar({ value, color }: { value: number; color: SeriesColor }) {
  return (
    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-pill bg-chart-track">
      <span className={cn('block h-full rounded-pill', BG[color])} style={{ width: `${Math.max(value, 2)}%` }} />
    </span>
  );
}

/** Done / assigned for each format, as three tinted tiles. */
export function ProgressTiles() {
  const { progress } = LEARNER;
  return (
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
}

/** Team leaderboard with the current user highlighted. */
export function LeaderboardCard() {
  const { leaderboard } = LEARNER;
  return (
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
  );
}

/** The course to continue, with the page's one primary button. */
export function ResumeCard() {
  const { resume } = LEARNER;
  return (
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
  );
}

/** Courses with a due date in the next 7 days. */
export function DueSoonCard() {
  const { dueSoon } = LEARNER;
  return (
    <div id="due-soon" className="h-full scroll-mt-20">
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
  );
}

const daysAgo = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date;
};

/** The three most recent certificates and the total earned. */
export function CertificatesCard({ className = 'flex-1' }: { className?: string }) {
  const { recentCertificates, certificates } = LEARNER;
  return (
    <DashCard title="Certificates" description={`${certificates} earned so far`} className={className}>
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
  );
}
