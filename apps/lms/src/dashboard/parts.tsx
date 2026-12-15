import * as React from 'react';
import {
  ArrowRightIcon,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Chip,
  Skeleton,
  cn,
} from '@tamilarasan/aras-ui';
import type { LearningEvent } from './sampleData';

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
            className="flex w-12 shrink-0 flex-col items-center justify-center rounded-control bg-brand-subtle py-[var(--aras-space-2xs)] text-brand"
          >
            <span className="text-h4 font-semibold leading-none tabular-nums">{day.format(e.start)}</span>
            <span className="text-caption">{month.format(e.start)}</span>
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-2xs)]">
            <div className="flex flex-wrap items-center justify-between gap-[var(--aras-space-xs)]">
              <p className="text-small font-semibold text-fg">{e.title}</p>
              <Chip size="sm">{e.type}</Chip>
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
