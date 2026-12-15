import * as React from 'react';
import {
  ArrowRightIcon,
  CalendarIcon,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PlayIcon,
  Skeleton,
  UserIcon,
  cn,
} from '@tamilarasan/aras-ui';
import { BG, type SeriesColor } from './charts';
import { formatHours, num } from './store';
import type { EventType, LearningEvent } from './sampleData';

/** Soft tint per event type, so the list is easy to scan. Text stays in text colours. */
export const EVENT_TINT: Record<EventType, string> = {
  'E-learning': 'bg-tint-blue',
  Virtual: 'bg-tint-amber',
  Classroom: 'bg-tint-green',
  Event: 'bg-tint-violet',
};

/** Dashboard card: title, optional description and a "View all" link in the corner. */
export function DashCard({
  title,
  description,
  link,
  action,
  className,
  contentClassName,
  children,
}: {
  title: string;
  description?: React.ReactNode;
  link?: { label: string; href: string };
  action?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  children: React.ReactNode;
}) {
  const id = React.useId();
  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader className="flex-row items-start justify-between gap-[var(--aras-space-sm)]">
        <div className="flex min-w-0 flex-col gap-[var(--aras-space-2xs)]">
          <CardTitle as="h2" id={id} className="text-h4">
            {title}
          </CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </div>
        {action}
        {link && (
          <a
            href={link.href}
            className="flex shrink-0 items-center gap-1 rounded-control text-small font-medium text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {link.label}
            <span className="sr-only">: {title}</span>
            <ArrowRightIcon aria-hidden="true" className="size-4" />
          </a>
        )}
      </CardHeader>
      <CardContent className={cn('flex-1', contentClassName)}>{children}</CardContent>
    </Card>
  );
}

export function CardSkeletons({ count, className }: { count: number; className?: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={cn('h-64 rounded-card', className)} />
      ))}
    </>
  );
}

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric' });
const month = new Intl.DateTimeFormat('en-GB', { month: 'short' });
const dateLong = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });

export function EventList({ events }: { events: LearningEvent[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {events.map((e) => (
        <li key={e.title} className="flex gap-[var(--aras-space-md)] py-[var(--aras-space-sm)] first:pt-0 last:pb-0">
          <span
            aria-hidden="true"
            className={cn(
              'flex w-12 shrink-0 flex-col items-center justify-center rounded-control py-[var(--aras-space-2xs)] text-fg',
              EVENT_TINT[e.type],
            )}
          >
            <span className="text-h4 font-semibold leading-none tabular-nums">{day.format(e.start)}</span>
            <span className="text-caption">{month.format(e.start)}</span>
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-2xs)]">
            <div className="flex flex-wrap items-center justify-between gap-[var(--aras-space-xs)]">
              <p className="text-small font-semibold text-fg">{e.title}</p>
              <span className={cn('rounded-pill px-[var(--aras-space-xs)] text-caption text-fg', EVENT_TINT[e.type])}>
                {e.type}
              </span>
            </div>
            <p className="text-caption text-fg-secondary">
              <span className="sr-only">{dateLong.format(e.start)}, </span>
              {time.format(e.start)} – {time.format(e.end)}
              {e.seats !== undefined && ` · ${e.seats} registered`}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export type Tint = 'blue' | 'green' | 'cyan' | 'violet' | 'amber' | 'red';
// Full class names so Tailwind can find them.
export const TINT: Record<Tint, string> = {
  blue: 'bg-tint-blue',
  green: 'bg-tint-green',
  cyan: 'bg-tint-cyan',
  violet: 'bg-tint-violet',
  amber: 'bg-tint-amber',
  red: 'bg-tint-red',
};

/** A number on a soft tinted tile. The tint groups tiles; the label says what the number is. */
export function Tile({ value, label, tint }: { value: number | string; label: string; tint: Tint }) {
  return (
    <div className={cn('flex flex-col gap-0.5 rounded-control px-[var(--aras-space-sm)] py-[var(--aras-space-sm)]', TINT[tint])}>
      <dt className="order-2 text-small text-fg-secondary">{label}</dt>
      <dd className="order-1 text-h4 tabular-nums text-fg">{typeof value === 'number' ? num(value) : value}</dd>
    </div>
  );
}

const HOUR_COLORS: SeriesColor[] = ['chart-1', 'chart-2', 'chart-3'];
const HOUR_TINTS: Tint[] = ['blue', 'green', 'cyan'];
const HOUR_ICONS = [<PlayIcon key="e" />, <UserIcon key="c" />, <CalendarIcon key="v" />];

/** Total learning time, a stacked bar by format, and one row per format. */
export function HoursBreakdown({ hours }: { hours: { label: string; hours: number }[] }) {
  const total = hours.reduce((a, h) => a + h.hours, 0) || 1;
  return (
    <div className="flex flex-col gap-[var(--aras-space-md)]">
      <p className="text-h2 tabular-nums text-fg">{formatHours(total)}</p>
      <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-pill">
        {hours.map((h, i) => (
          <span key={h.label} className={BG[HOUR_COLORS[i % 3]!]} style={{ width: `${(h.hours / total) * 100}%` }} />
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
                TINT[HOUR_TINTS[i % 3]!],
              )}
            >
              {HOUR_ICONS[i % 3]}
            </span>
            <dt className="flex-1 text-small text-fg">{h.label}</dt>
            <dd className="text-small font-semibold tabular-nums text-fg">{formatHours(h.hours)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
