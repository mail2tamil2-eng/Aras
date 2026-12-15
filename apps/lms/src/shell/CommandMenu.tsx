import * as React from 'react';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  FileIcon,
  HomeIcon,
  Input,
  Kbd,
  LayoutGridIcon,
  Modal,
  ModalContent,
  ModalDescription,
  ModalTitle,
  PlusIcon,
  QuoteIcon,
  SearchIcon,
  cn,
} from '@tamilarasan/aras-ui';
import { go } from '../router';
import { useTrainingStore } from '../training/store';
import { STATUS_LABEL as REQUEST_STATUS } from '../training/types';
import { useSurveyStore } from '../survey/store';
import { STATUS_LABEL as SURVEY_STATUS, surveyStatus } from '../survey/types';

/*
 * TODO(aras): candidate component. A command menu (⌘K): one search field over pages, records and
 * actions. Built from Modal + Input with the ARIA combobox and listbox pattern.
 */

interface Command {
  id: string;
  group: 'Actions' | 'Pages' | 'Training requests' | 'Surveys';
  label: string;
  hint?: string;
  keywords?: string;
  icon: React.ReactNode;
  href: string;
}

const GROUPS: Command['group'][] = ['Actions', 'Pages', 'Training requests', 'Surveys'];

const PAGES: Command[] = [
  { id: 'p-dash', group: 'Pages', label: 'Dashboard', hint: 'Admin', icon: <LayoutGridIcon />, href: '/admin' },
  {
    id: 'p-tr',
    group: 'Pages',
    label: 'Training requests',
    hint: 'Admin',
    icon: <CalendarIcon />,
    href: '/admin/training-requests',
  },
  { id: 'p-sv', group: 'Pages', label: 'Surveys', hint: 'Admin', icon: <QuoteIcon />, href: '/admin/surveys' },
  { id: 'p-home', group: 'Pages', label: 'Home', hint: 'Learning', icon: <HomeIcon />, href: '/home' },
  { id: 'p-mine', group: 'Pages', label: 'My requests', hint: 'Learning', icon: <FileIcon />, href: '/training-requests' },
  { id: 'p-mysv', group: 'Pages', label: 'My surveys', hint: 'Learning', icon: <CheckCircleIcon />, href: '/surveys' },
];

const ACTIONS: Command[] = [
  { id: 'a-sv', group: 'Actions', label: 'Create a survey', keywords: 'new', icon: <PlusIcon />, href: '/admin/surveys/new' },
  {
    id: 'a-tr',
    group: 'Actions',
    label: 'Request a training',
    keywords: 'new create',
    icon: <PlusIcon />,
    href: '/training-requests/new',
  },
];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

function useCommands(): Command[] {
  const { requests } = useTrainingStore();
  const { surveys } = useSurveyStore();
  return React.useMemo(
    () => [
      ...ACTIONS,
      ...PAGES,
      ...requests.map<Command>((r) => ({
        id: r.id,
        group: 'Training requests',
        label: r.title,
        hint: `${r.id} · ${REQUEST_STATUS[r.status]}`,
        keywords: `${r.id} ${r.submittedBy.name}`,
        icon: <CalendarIcon />,
        href: `/admin/training-requests/${r.id}`,
      })),
      ...surveys.map<Command>((s) => ({
        id: s.id,
        group: 'Surveys',
        label: s.title,
        hint: `${s.id} · ${SURVEY_STATUS[surveyStatus(s)]}`,
        keywords: s.id,
        icon: <QuoteIcon />,
        href: surveyStatus(s) === 'draft' ? `/admin/surveys/${s.id}/edit` : `/admin/surveys/${s.id}`,
      })),
    ],
    [requests, surveys],
  );
}

/** Search box in the top bar. Opens the command menu; ⌘K or Ctrl+K opens it from anywhere. */
export function CommandMenu() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <Modal open={open} onOpenChange={setOpen}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Meta+K Control+K"
        className={cn(
          'flex h-9 w-full max-w-sm items-center gap-[var(--aras-space-xs)] rounded-control border border-border bg-surface-sunken px-[var(--aras-space-sm)]',
          'text-small text-fg-secondary transition-colors duration-[var(--aras-motion-duration-fast)] motion-reduce:transition-none',
          'hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
        )}
      >
        <SearchIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="flex-1 text-left">Search or jump to…</span>
        <span aria-hidden="true" className="flex gap-0.5">
          <Kbd size="sm">{isMac ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd size="sm">K</Kbd>
        </span>
      </button>
      {open && <CommandDialog onClose={() => setOpen(false)} />}
    </Modal>
  );
}

function CommandDialog({ onClose }: { onClose: () => void }) {
  const commands = useCommands();
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const listRef = React.useRef<HTMLDivElement>(null);

  const q = query.trim().toLowerCase();
  const results = React.useMemo(() => {
    if (!q) return [...ACTIONS, ...PAGES];
    const words = q.split(/\s+/);
    return commands
      .filter((c) => {
        const text = `${c.label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`.toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .slice(0, 30);
  }, [q, commands]);
  // Keep group order stable so the active index matches what is on screen.
  const ordered = GROUPS.flatMap((g) => results.filter((r) => r.group === g));
  const current = ordered[Math.min(active, ordered.length - 1)];

  React.useEffect(() => setActive(0), [q]);
  React.useEffect(() => {
    if (!current) return;
    document.getElementById(`${listId}-${current.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [current, listId]);

  const run = (c: Command | undefined) => {
    if (!c) return;
    onClose();
    go(c.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = ordered.length;
    if (!n) return;
    if (e.key === 'ArrowDown') setActive((a) => (a + 1) % n);
    else if (e.key === 'ArrowUp') setActive((a) => (a - 1 + n) % n);
    else if (e.key === 'Home' && e.ctrlKey) setActive(0);
    else if (e.key === 'End' && e.ctrlKey) setActive(n - 1);
    else if (e.key === 'Enter') run(current);
    else return;
    e.preventDefault();
  };

  return (
    <ModalContent size="lg" showCloseButton={false} className="self-start sm:mt-[var(--aras-space-3xl)]">
      <ModalTitle className="sr-only">Search</ModalTitle>
      <ModalDescription className="sr-only">
        Type to find pages, training requests and surveys. Use the arrow keys to move and Enter to open.
      </ModalDescription>
      <div className="relative border-b border-border">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-[var(--aras-space-md)] top-1/2 size-5 -translate-y-1/2 text-fg-secondary"
        />
        <Input
          label="Search pages, requests and surveys"
          hideLabel
          autoFocus
          placeholder="Search pages, requests and surveys"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={current ? `${listId}-${current.id}` : undefined}
          autoComplete="off"
          size="lg"
          className="rounded-none border-0 bg-transparent pl-12 focus-visible:outline-0"
        />
      </div>

      <div
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label="Results"
        className="h-80 overflow-y-auto p-[var(--aras-space-xs)]"
      >
        {ordered.length === 0 && (
          <p className="px-[var(--aras-space-sm)] py-[var(--aras-space-xl)] text-center text-small text-fg-secondary">
            Nothing matches “{query.trim()}”. Try a request ID such as TR-103.
          </p>
        )}
        {GROUPS.map((g) => {
          const items = ordered.filter((c) => c.group === g);
          if (!items.length) return null;
          return (
            <div key={g} role="group" aria-labelledby={`${listId}-${g}`} className="pb-[var(--aras-space-xs)]">
              <div
                id={`${listId}-${g}`}
                className="px-[var(--aras-space-sm)] pb-[var(--aras-space-2xs)] pt-[var(--aras-space-xs)] text-caption font-medium text-fg-secondary"
              >
                {g}
              </div>
              {items.map((c) => {
                const selected = c === current;
                return (
                  <div
                    key={c.id}
                    id={`${listId}-${c.id}`}
                    role="option"
                    aria-selected={selected}
                    onMouseMove={() => setActive(ordered.indexOf(c))}
                    onClick={() => run(c)}
                    className={cn(
                      'flex cursor-pointer items-center gap-[var(--aras-space-sm)] rounded-control px-[var(--aras-space-sm)] py-[var(--aras-space-xs)] text-small',
                      selected ? 'bg-brand-subtle text-fg' : 'text-fg',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn('flex shrink-0 [&>svg]:size-4', selected ? 'text-brand' : 'text-fg-secondary')}
                    >
                      {c.icon}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{c.label}</span>
                    {c.hint && <span className="shrink-0 text-caption text-fg-secondary">{c.hint}</span>}
                    {selected && <ArrowRightIcon aria-hidden="true" className="size-4 shrink-0 text-brand" />}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="hidden items-center gap-[var(--aras-space-md)] border-t border-border bg-surface-sunken px-[var(--aras-space-md)] py-[var(--aras-space-xs)] text-caption text-fg-secondary sm:flex"
      >
        <span className="flex items-center gap-1">
          <Kbd size="sm">↑</Kbd>
          <Kbd size="sm">↓</Kbd> to move
        </span>
        <span className="flex items-center gap-1">
          <Kbd size="sm">↵</Kbd> to open
        </span>
        <span className="flex items-center gap-1">
          <Kbd size="sm">Esc</Kbd> to close
        </span>
      </div>
    </ModalContent>
  );
}
