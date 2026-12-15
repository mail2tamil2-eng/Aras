import * as React from 'react';
import { Avatar, Button, PopoverClose, PopoverTitle, QuoteIcon, cn } from '@tamilarasan/aras-ui';
import { timeAgo } from '../shared/format';
import { LEARNERS } from '../survey/sampleData';
import { useSurveyStore } from '../survey/store';
import { CURRENT_USER, useTrainingStore } from '../training/store';

const CURRENT_LEARNER_ID = LEARNERS.find((l) => l.name === CURRENT_USER.name)?.id;

export interface Notification {
  id: string;
  who: string;
  /** Text after the person's name, e.g. "asked for a training". */
  text: string;
  subject: string;
  at: Date;
  href: string;
  kind?: 'survey';
}

const KEY = 'lms-notifications-read';

/**
 * Notifications built from what is in the stores: new training requests, replies and survey answers.
 * Read state is kept in localStorage so the badge stays cleared after a reload.
 */
export function useNotifications() {
  const { requests } = useTrainingStore();
  const { surveys } = useSurveyStore();

  const items = React.useMemo(() => {
    const now = Date.now();
    const list: Notification[] = [];
    for (const r of requests) {
      for (const a of r.activity) {
        if (a.by === CURRENT_USER.name) continue;
        if (a.action === 'submitted' && r.status === 'pending')
          list.push({
            id: `${r.id}-s`,
            who: a.by,
            text: 'asked for a training',
            subject: r.title,
            at: new Date(a.at),
            href: `#/admin/training-requests/${r.id}`,
          });
        if (a.action === 'replied')
          list.push({
            id: `${r.id}-${a.at}`,
            who: a.by,
            text: 'replied to your question on',
            subject: r.title,
            at: new Date(a.at),
            href: `#/admin/training-requests/${r.id}`,
          });
      }
    }
    const week = now - 7 * 86_400_000;
    for (const s of surveys) {
      const recent = s.responses
        .map((r) => ({ ...r, time: new Date(r.submittedAt).getTime() }))
        .filter((r) => r.time <= now && r.time > week && r.learnerId !== CURRENT_LEARNER_ID)
        .sort((a, b) => b.time - a.time);
      if (!recent.length) continue;
      const named = recent[0]!.learnerId ? LEARNERS.find((l) => l.id === recent[0]!.learnerId)?.name : undefined;
      list.push({
        id: `${s.id}-${recent[0]!.id}`,
        who: named ?? `${recent.length} new ${recent.length === 1 ? 'response' : 'responses'}`,
        text: named ? (recent.length > 1 ? `and ${recent.length - 1} others answered` : 'answered') : 'to',
        subject: s.title,
        at: new Date(recent[0]!.time),
        href: `#/admin/surveys/${s.id}`,
        kind: 'survey',
      });
    }
    return list.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 8);
  }, [requests, surveys]);

  const [read, setRead] = React.useState<{ before: number; ids: string[] } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch {
      return null;
    }
  });
  // First visit: the three newest are unread.
  const before = read?.before ?? items[3]?.at.getTime() ?? 0;
  const ids = read?.ids ?? [];
  const isUnread = (n: Notification) => n.at.getTime() > before && !ids.includes(n.id);
  const unread = items.filter(isUnread).length;

  const save = (next: { before: number; ids: string[] }) => {
    setRead(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  const markAllRead = () => save({ before: Date.now(), ids: [] });
  const markRead = (id: string) => save({ before, ids: [...ids, id] });

  return { items, unread, isUnread, markAllRead, markRead };
}

export function NotificationsPanel({ items, unread, isUnread, markAllRead, markRead }: ReturnType<typeof useNotifications>) {
  return (
    <div className="flex max-h-[70vh] flex-col">
      <div className="flex items-center justify-between gap-[var(--aras-space-sm)] border-b border-border px-[var(--aras-space-md)] py-[var(--aras-space-sm)]">
        <PopoverTitle className="flex items-center gap-[var(--aras-space-xs)]">
          Notifications
          {unread > 0 && <span className="text-small font-normal text-fg-secondary">{unread} new</span>}
        </PopoverTitle>
        {unread > 0 && (
          <Button variant="tertiary" size="sm" onClick={markAllRead}>
            Mark all as read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="px-[var(--aras-space-md)] py-[var(--aras-space-xl)] text-center text-small text-fg-secondary">
          You are all caught up.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 overflow-y-auto py-[var(--aras-space-2xs)]" aria-label="Recent notifications">
          {items.map((n) => {
            const isNew = isUnread(n);
            return (
              <li key={n.id}>
                <PopoverClose asChild>
                  <a
                    href={n.href}
                    onClick={() => markRead(n.id)}
                    className={cn(
                      'flex gap-[var(--aras-space-sm)] px-[var(--aras-space-md)] py-[var(--aras-space-sm)] hover:bg-surface-sunken',
                      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    )}
                  >
                    <span aria-hidden="true" className="flex">
                      {n.kind === 'survey' ? (
                        <span className="flex size-8 items-center justify-center rounded-pill bg-brand-subtle text-brand">
                          <QuoteIcon className="size-4" />
                        </span>
                      ) : (
                        <Avatar name={n.who} size="sm" />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-[var(--aras-space-2xs)]">
                      <span className="text-small text-fg">
                        <span className="font-semibold">{n.who}</span> {n.text} <span className="font-medium">“{n.subject}”</span>
                      </span>
                      <time dateTime={n.at.toISOString()} className="text-caption text-fg-secondary">
                        {timeAgo(n.at)}
                      </time>
                    </span>
                    {isNew && (
                      <span className="mt-1.5 flex size-2 shrink-0 rounded-pill bg-brand">
                        <span className="sr-only">Unread</span>
                      </span>
                    )}
                  </a>
                </PopoverClose>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
